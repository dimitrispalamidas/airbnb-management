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

  // API V2 Bookings Payload
  // A status of "1" is confirmed. "0" is cancelled. "2" is new/unconfirmed.
  const beds24Status = params.status === "cancelled" ? "0" : "1";
  
  // Splitting full name into first/last for Beds24
  const nameParts = params.guestName.trim().split(" ");
  const firstName = nameParts[0] || "Guest";
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "-";

  const payload = [
    {
      roomId,
      arrival: params.checkIn,
      departure: params.checkOut,
      status: beds24Status,
      firstName,
      lastName,
      email: params.guestEmail || undefined,
      phone: params.guestPhone || undefined,
      price: params.totalEur,
      apiReference: params.bookingId, // Store our Supabase UUID as reference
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

  console.info(`[beds24] Pushed booking ${params.bookingId} to Room ${roomId}`, responseText);
}
