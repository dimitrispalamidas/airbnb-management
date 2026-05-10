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
    console.info("[beds24-webhook] Received payload:", JSON.stringify(payload));

    // Beds24 may send an array of bookings or a single object (both V1 and V2).
    const bookings = Array.isArray(payload) ? payload : [payload];

    const supabase = createSupabaseServiceRoleClient();

    for (const b of bookings) {
      // V2 uses "bookId", V1 may also use "id"
      const bookId = String(b.bookId || b.id || "");
      // V2 uses "roomId", V1 same
      const roomId = String(b.roomId || b.propId || "");

      if (!bookId || bookId === "0" || !roomId) {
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

      // Beds24 status mapping — V1 sends text ("new","modify","cancel"), V2 sends numeric.
      //   0 = cancelled, 1 = confirmed, 2 = new (pending), 3 = request
      const rawStatus = String(b.status ?? "").toLowerCase();
      let localStatus: "pending" | "confirmed" | "cancelled" = "pending";
      if (rawStatus === "1" || rawStatus === "confirmed") localStatus = "confirmed";
      else if (rawStatus === "0" || rawStatus === "cancel" || rawStatus === "cancelled") localStatus = "cancelled";
      else if (rawStatus === "2" || rawStatus === "new" || rawStatus === "3" || rawStatus === "request" || rawStatus === "modify") localStatus = "pending";

      // V2 name fields: firstName / lastName (same as V1)
      const guestName = [b.firstName, b.lastName].filter(Boolean).join(" ");
      const apiSource = b.apiSource || b.channel || "beds24";
      // Map Beds24 apiSource to our channel values
      const channelMap: Record<string, string> = {
        airbnb: "airbnb",
        "booking.com": "booking",
        bookingcom: "booking",
        booking: "booking",
        direct: "direct",
        manual: "manual",
      };
      const channel = channelMap[apiSource.toLowerCase()] ?? "manual";

      // V2 date fields: arrival / departure (firstNight+1 for checkout in some contexts)
      // Beds24 V2: arrival = first night, departure = day after last night (checkout day)
      const checkIn = b.arrival || b.firstNight || b.checkIn;
      const checkOut = b.departure || b.lastNight || b.checkOut;

      if (!checkIn || !checkOut) {
        console.warn(`[beds24-webhook] Missing dates for booking ${bookId}`, b);
        continue;
      }

      // Calculate nights from dates
      const msPerDay = 86400000;
      const nights = Math.round(
        (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / msPerDay,
      );

      const totalEur = Number(b.price || b.totalPrice || 0);
      const guestsCount = Number(b.numAdult || 0) + Number(b.numChild || 0) || 1;

      const { error: upsertErr } = await supabase
        .from("bookings")
        .upsert(
          {
            property_id: property.id,
            beds24_book_id: bookId,
            guest_name: guestName || "External Guest",
            guest_email: b.email || null,
            guest_phone: b.phone || null,
            check_in: checkIn,
            check_out: checkOut,
            guests_count: guestsCount,
            nights: nights > 0 ? nights : 1,
            nightly_avg_eur: nights > 0 ? Math.round(totalEur / nights) : totalEur,
            cleaning_fee_eur: 0,
            total_eur: totalEur,
            deposit_eur: 0,
            status: localStatus,
            payment_provider: "external",
            channel,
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

      // If the booking was cancelled, also remove the matching availability block
      // so the calendar/iCal/public availability free up the dates.
      if (localStatus === "cancelled") {
        await supabase
          .from("availability_blocks")
          .delete()
          .eq("property_id", property.id)
          .eq("source", "direct")
          .eq("start_date", checkIn)
          .eq("end_date", checkOut);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[beds24-webhook] Error processing payload", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
