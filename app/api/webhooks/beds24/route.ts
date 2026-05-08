import { NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { serverEnv } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Handles incoming webhooks from Beds24 when a booking is created or updated
 * on an OTA (Airbnb, Booking.com, etc.) or manually in Beds24.
 *
 * Setup in Beds24: Settings > Properties > Access > Booking Webhook
 * Set URL to: https://book.yourdomain.com/api/webhooks/beds24?secret=YOUR_SECRET
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("secret");

  // Basic security check
  if (
    serverEnv.BEDS24_WEBHOOK_SECRET &&
    secret !== serverEnv.BEDS24_WEBHOOK_SECRET
  ) {
    console.warn("[beds24-webhook] Invalid secret provided");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = await req.json();
    console.info("[beds24-webhook] Received payload:", payload);

    // Beds24 may send an array of bookings or a single object.
    const bookings = Array.isArray(payload) ? payload : [payload];

    const supabase = createSupabaseServiceRoleClient();

    for (const b of bookings) {
      const bookId = String(b.bookId || b.id);
      const roomId = String(b.roomId);
      
      if (!bookId || !roomId) {
        console.warn("[beds24-webhook] Missing bookId or roomId", b);
        continue;
      }

      // Map Beds24 roomId back to our property UUID
      const { data: property } = await supabase
        .from("properties")
        .select("id")
        .eq("beds24_room_id", roomId)
        .maybeSingle();

      if (!property) {
        console.warn(`[beds24-webhook] Unknown roomId ${roomId}, ignoring.`);
        continue;
      }

      // Status mapping: "0" = cancelled, "1" = confirmed, "2" = pending/new
      let localStatus = "pending";
      if (b.status === "1" || b.status === 1) localStatus = "confirmed";
      else if (b.status === "0" || b.status === 0) localStatus = "cancelled";

      // Combine names
      const guestName = [b.firstName, b.lastName].filter(Boolean).join(" ");
      const apiSource = b.apiSource || "beds24";

      // Upsert the booking based on beds24_book_id
      // For checkIn/checkOut, Beds24 sends ISO strings (e.g. "2026-05-01")
      const { error: upsertErr } = await supabase
        .from("bookings")
        .upsert(
          {
            property_id: property.id,
            beds24_book_id: bookId,
            guest_name: guestName || "External Guest",
            guest_email: b.email || null,
            guest_phone: b.phone || null,
            check_in: b.arrival || b.checkIn,
            check_out: b.departure || b.checkOut,
            guests_count: Number(b.numAdult) + Number(b.numChild) || 1,
            nights: 0, // In a real system, compute difference between dates here
            nightly_avg_eur: 0,
            cleaning_fee_eur: 0,
            total_eur: Number(b.price) || 0,
            deposit_eur: 0,
            status: localStatus,
            payment_provider: "external",
            notes: `Auto-synced from Beds24 (${apiSource})`,
            locale: "en",
          },
          { onConflict: "beds24_book_id" }
        );

      if (upsertErr) {
        console.error(`[beds24-webhook] Failed to upsert booking ${bookId}:`, upsertErr);
      } else {
        console.info(`[beds24-webhook] Upserted booking ${bookId} for property ${property.id}`);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[beds24-webhook] Error processing payload", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
