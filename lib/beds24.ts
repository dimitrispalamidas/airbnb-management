import { serverEnv } from "@/lib/env";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";

// In-memory cache for the access token (expires in 24 hours, we refresh it proactively)
let tokenCache: { token: string; expiresAt: number } | null = null;

export async function getBeds24Token(): Promise<string> {
  const refreshToken = serverEnv.BEDS24_REFRESH_TOKEN;
  if (!refreshToken) {
    throw new Error("BEDS24_REFRESH_TOKEN is not configured");
  }

  // Refresh proactively if expiring within 5 minutes
  if (tokenCache && Date.now() < tokenCache.expiresAt - 300000) {
    return tokenCache.token;
  }

  const res = await fetch("https://api.beds24.com/v2/authentication/token", {
    method: "GET",
    headers: {
      "accept": "application/json",
      "refreshToken": refreshToken,
    },
    // Prevent Next.js from caching this call aggressively
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("[beds24] Failed to get access token", errText);
    throw new Error(`Beds24 token exchange failed: ${res.status}`);
  }

  const data = await res.json();
  
  tokenCache = {
    token: data.token,
    // data.expiresIn is usually 86400 (24h). Convert to absolute ms.
    expiresAt: Date.now() + data.expiresIn * 1000,
  };

  return data.token;
}

type PushBookingParams = {
  bookingId: string;
  propertyId: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guestName: string;
  guestEmail?: string | null;
  guestPhone?: string | null;
  totalEur: number;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  beds24BookId?: string | null; // If set, updates existing Beds24 booking instead of creating new
};

/**
 * Pushes a local booking to Beds24, blocking out the dates on external channels.
 */
export async function pushBookingToBeds24(params: PushBookingParams) {
  if (!serverEnv.BEDS24_REFRESH_TOKEN) return; // Silent skip if not configured

  const supabase = createSupabaseServiceRoleClient();

  // Look up the Beds24 Room ID mapping for this property
  const { data: property } = await supabase
    .from("properties")
    .select("beds24_room_id")
    .eq("id", params.propertyId)
    .single();

  if (!property || !property.beds24_room_id) {
    console.warn(`[beds24] Skipped sync for booking ${params.bookingId}, no beds24_room_id on property.`);
    return;
  }

  const roomId = Number(property.beds24_room_id);
  const token = await getBeds24Token();

  // Beds24 V2 status mapping:
  //   0 = cancelled, 1 = confirmed, 2 = new (pending), 3 = request
  // Both Airbnb and Booking.com accept these via Beds24 channel sync.
  const beds24StatusMap: Record<typeof params.status, string> = {
    pending: "2",
    confirmed: "1",
    completed: "1",
    cancelled: "0",
  };
  const beds24Status = beds24StatusMap[params.status] ?? "1";
  
  // Splitting full name into first/last for Beds24
  const nameParts = params.guestName.trim().split(" ");
  const firstName = nameParts[0] || "Guest";
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "-";

  // Beds24 V2 POST /bookings: include `id` to UPDATE; omit to CREATE.
  // (The webhook payload uses `bookId`, but the request body uses `id` — confusing but per V2 docs.)
  const payload = [
    {
      ...(params.beds24BookId ? { id: Number(params.beds24BookId) } : {}),
      ...(params.beds24BookId ? {} : { roomId }),
      arrival: params.checkIn,
      departure: params.checkOut,
      status: beds24Status,
      firstName,
      lastName,
      email: params.guestEmail || undefined,
      phone: params.guestPhone || undefined,
      price: params.totalEur,
      apiReference: params.bookingId,
    }
  ];

  const res = await fetch("https://api.beds24.com/v2/bookings", {
    method: "POST",
    headers: {
      "accept": "application/json",
      "content-type": "application/json",
      "token": token,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const responseText = await res.text();
  if (!res.ok) {
    console.error("[beds24] Failed to push booking", responseText);
    return;
  }

  // If this was a CREATE (no beds24BookId), store the returned Beds24 booking ID.
  // Beds24 V2 response shape: [{ success: true, new: { bookId: 123, ... } }]
  // For updates: [{ success: true, modified: { bookId: 123, ... } }]
  if (!params.beds24BookId) {
    try {
      const resData = JSON.parse(responseText);
      const first = Array.isArray(resData) ? resData[0] : resData;
      const newBeds24Id =
        first?.new?.bookId ??
        first?.new?.id ??
        first?.modified?.bookId ??
        first?.bookId ??
        first?.id;
      if (newBeds24Id) {
        await supabase
          .from("bookings")
          .update({ beds24_book_id: String(newBeds24Id) })
          .eq("id", params.bookingId);
        console.info(`[beds24] Stored beds24_book_id ${newBeds24Id} for booking ${params.bookingId}`);
      } else {
        console.warn("[beds24] Created booking but couldn't extract bookId from response", responseText);
      }
    } catch (err) {
      console.warn("[beds24] Could not parse response to extract bookId", err);
    }
  }

  console.info(`[beds24] Pushed booking ${params.bookingId} to Room ${roomId}`, responseText);
}

type PushBlockParams = {
  blockId: string; // Our Supabase availability_block UUID
  propertyId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason?: string | null;
  beds24BookId?: string | null; // Set when updating an existing block
};

/**
 * Pushes an availability block to Beds24 as a "black" booking, which propagates
 * to Airbnb / Booking.com as a date block (no guest, no price).
 * Returns the Beds24 bookId if a new block was created.
 */
export async function pushBlockToBeds24(
  params: PushBlockParams,
): Promise<string | null> {
  if (!serverEnv.BEDS24_REFRESH_TOKEN) return null;

  const supabase = createSupabaseServiceRoleClient();

  const { data: property } = await supabase
    .from("properties")
    .select("beds24_room_id")
    .eq("id", params.propertyId)
    .single();

  if (!property?.beds24_room_id) {
    console.warn(`[beds24] No room id for property ${params.propertyId}, skipping block sync.`);
    return null;
  }

  const roomId = Number(property.beds24_room_id);
  const token = await getBeds24Token();

  const payload = [
    {
      ...(params.beds24BookId ? { id: Number(params.beds24BookId) } : {}),
      ...(params.beds24BookId ? {} : { roomId }),
      arrival: params.startDate,
      departure: params.endDate,
      status: "black", // Beds24 special status: blocks dates without a real guest
      apiReference: params.blockId,
      notes: params.reason || "Blocked from Messinian Stays dashboard",
    },
  ];

  const res = await fetch("https://api.beds24.com/v2/bookings", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      token,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const responseText = await res.text();
  if (!res.ok) {
    console.error("[beds24] Failed to push block", responseText);
    return null;
  }

  if (!params.beds24BookId) {
    try {
      const resData = JSON.parse(responseText);
      const first = Array.isArray(resData) ? resData[0] : resData;
      const newId =
        first?.new?.bookId ??
        first?.new?.id ??
        first?.bookId ??
        first?.id;
      if (newId) {
        console.info(`[beds24] Created block ${newId} for property ${params.propertyId}`);
        return String(newId);
      }
    } catch {
      console.warn("[beds24] Could not parse block response");
    }
  }
  return null;
}

/**
 * Cancels an existing Beds24 block by setting its status to cancelled.
 */
export async function removeBeds24Block(beds24BookId: string): Promise<void> {
  if (!serverEnv.BEDS24_REFRESH_TOKEN) return;
  const token = await getBeds24Token();

  const res = await fetch("https://api.beds24.com/v2/bookings", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      token,
    },
    body: JSON.stringify([{ id: Number(beds24BookId), status: "0" }]),
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("[beds24] Failed to remove block", await res.text());
  }
}

export type Beds24Message = {
  id: number;
  bookingId: number;
  read: boolean;
  message: string;
  attachment?: string;
  attachmentName?: string;
  attachmentMimeType?: string;
  source: "host" | "guest" | "internalNote" | "system";
  roomId: number;
  propertyId: number;
  time: string;
};

type GetMessagesParams = {
  bookingId?: number;
  filter?: "read" | "unread";
  maxAge?: number;
  page?: number;
};

export async function getBeds24Messages(
  params: GetMessagesParams = {},
): Promise<Beds24Message[]> {
  if (!serverEnv.BEDS24_REFRESH_TOKEN) return [];
  const token = await getBeds24Token();

  const qs = new URLSearchParams();
  if (params.bookingId) qs.set("bookingId", String(params.bookingId));
  if (params.filter) qs.set("filter", params.filter);
  if (params.maxAge) qs.set("maxAge", String(params.maxAge));
  if (params.page) qs.set("page", String(params.page));

  const url = `https://api.beds24.com/v2/bookings/messages${qs.toString() ? `?${qs}` : ""}`;
  const res = await fetch(url, {
    headers: { accept: "application/json", token },
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("[beds24] Failed to fetch messages", await res.text());
    return [];
  }

  const data = await res.json();
  return (data.data ?? []) as Beds24Message[];
}

export async function sendBeds24Message(
  beds24BookingId: number,
  message: string,
): Promise<boolean> {
  if (!serverEnv.BEDS24_REFRESH_TOKEN) return false;
  const token = await getBeds24Token();

  const res = await fetch("https://api.beds24.com/v2/bookings/messages", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      token,
    },
    body: JSON.stringify([{ bookingId: beds24BookingId, message }]),
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("[beds24] Failed to send message", await res.text());
    return false;
  }
  return true;
}

export async function markBeds24MessageRead(
  messageId: number,
): Promise<void> {
  if (!serverEnv.BEDS24_REFRESH_TOKEN) return;
  const token = await getBeds24Token();

  await fetch("https://api.beds24.com/v2/bookings/messages", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      token,
    },
    body: JSON.stringify([{ id: messageId, read: true }]),
    cache: "no-store",
  });
}
