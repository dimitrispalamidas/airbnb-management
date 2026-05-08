import { NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import {
  VIVA_EVENT_PAYMENT_CREATED,
  VIVA_EVENT_TRANSACTION_FAILED,
  VIVA_EVENT_TRANSACTION_REVERSAL,
  getTransaction,
  getWebhookVerificationKey,
} from "@/lib/viva";
import {
  bookingCancellationGuestEmail,
  bookingConfirmationAdminEmail,
  bookingConfirmationGuestEmail,
  sendEmail,
} from "@/lib/email";
import { serverEnv } from "@/lib/env";
import { localizedField } from "@/lib/queries/properties";
import { pushBookingToBeds24 } from "@/lib/beds24";
import type { Locale } from "@/lib/supabase/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const key = getWebhookVerificationKey();
  if (!key) {
    return NextResponse.json(
      { error: "VIVA_WEBHOOK_VERIFICATION_KEY not configured" },
      { status: 500 },
    );
  }
  return NextResponse.json({ Key: key });
}

type VivaWebhookBody = {
  EventTypeId?: number;
  MessageId?: string;
  EventData?: {
    OrderCode?: number | string;
    TransactionId?: string;
    StateId?: number;
    StatusId?: string;
    Amount?: number;
    MerchantTrns?: string;
    CustomerTrns?: string;
    Email?: string;
    FullName?: string;
  };
};

function bookingIdFromMerchantTrns(value?: string): string | null {
  if (!value) return null;
  const m = value.match(/BOOKING:([0-9a-f-]{36})/i);
  return m ? m[1] : null;
}

export async function POST(request: Request): Promise<NextResponse> {
  const raw = await request.text();
  console.info("[viva-webhook] POST received", {
    bytes: raw.length,
    preview: raw.slice(0, 400),
  });

  // Persist a forensic log row before any verification so that even rejected
  // events leave a trail. The handler still runs the normal flow below; this
  // row gets enriched with the final outcome on the way out.
  const logSupabase = createSupabaseServiceRoleClient();
  let logId: number | null = null;
  try {
    const inserted = await logSupabase
      .from("viva_webhook_log")
      .insert({ raw_body: raw.slice(0, 8000), outcome: "received" })
      .select("id")
      .maybeSingle();
    logId = (inserted.data as { id: number } | null)?.id ?? null;
  } catch (err) {
    console.error("[viva-webhook] failed to write initial log row", err);
  }

  const finalize = async (
    outcome: string,
    detail: Record<string, unknown>,
  ): Promise<void> => {
    if (logId == null) return;
    try {
      await logSupabase
        .from("viva_webhook_log")
        .update({ outcome, detail })
        .eq("id", logId);
    } catch (err) {
      console.error("[viva-webhook] failed to update log row", err);
    }
  };

  let payload: VivaWebhookBody;
  try {
    payload = JSON.parse(raw) as VivaWebhookBody;
  } catch (err) {
    console.error("[viva-webhook] invalid JSON", err);
    await finalize("invalid_json", { error: String(err) });
    return NextResponse.json(
      { ok: false, error: "invalid_json" },
      { status: 400 },
    );
  }

  const event = payload.EventData ?? {};
  const eventType = payload.EventTypeId ?? 0;
  const orderCode = event.OrderCode != null ? String(event.OrderCode) : null;
  const merchantBookingId = bookingIdFromMerchantTrns(event.MerchantTrns);
  console.info("[viva-webhook] parsed", {
    eventType,
    orderCode,
    transactionId: event.TransactionId,
    merchantBookingId,
    amount: event.Amount,
  });
  if (logId != null) {
    await logSupabase
      .from("viva_webhook_log")
      .update({
        event_type_id: eventType,
        order_code: orderCode,
        transaction_id: event.TransactionId ?? null,
        merchant_trns: event.MerchantTrns ?? null,
        amount_eur:
          typeof event.Amount === "number" ? Number(event.Amount) : null,
      })
      .eq("id", logId);
  }

  // Viva does not sign webhook POSTs. Per docs we authenticate the event by
  // calling Retrieve Transaction back to Viva and matching orderCode/amount,
  // so spoofed POSTs cannot mark a booking as paid.
  let verifiedAmountEur =
    typeof event.Amount === "number" ? Number(event.Amount) : 0;
  let transactionVerified = false;

  if (event.TransactionId) {
    const tx = await getTransaction(event.TransactionId).catch((err) => {
      console.error("[viva-webhook] retrieve transaction failed", err);
      return null;
    });
    if (!tx) {
      console.warn(
        "[viva-webhook] transaction unverifiable, returning 401",
        { transactionId: event.TransactionId },
      );
      await finalize("transaction_unverifiable", {
        transactionId: event.TransactionId,
      });
      return NextResponse.json(
        { ok: false, error: "transaction_unverifiable" },
        { status: 401 },
      );
    }
    if (orderCode && tx.order_code && tx.order_code !== orderCode) {
      console.warn("[viva-webhook] order code mismatch", {
        webhookOrderCode: orderCode,
        retrievedOrderCode: tx.order_code,
      });
      await finalize("order_code_mismatch", {
        webhookOrderCode: orderCode,
        retrievedOrderCode: tx.order_code,
      });
      return NextResponse.json(
        { ok: false, error: "order_code_mismatch" },
        { status: 401 },
      );
    }
    verifiedAmountEur = tx.amount_eur || verifiedAmountEur;
    transactionVerified = true;
    console.info("[viva-webhook] transaction verified", {
      transactionId: tx.transaction_id,
      orderCode: tx.order_code,
      statusId: tx.status_id,
      stateId: tx.state_id,
    });
    // For payment-success events Viva uses statusId "F" (Finished). If we get
    // a 1796 event but the API says the transaction is not in F, we refuse to
    // flip the booking to confirmed.
    if (eventType === VIVA_EVENT_PAYMENT_CREATED && tx.status_id !== "F") {
      console.warn(
        "[viva-webhook] unexpected statusId for payment_created event",
        { statusId: tx.status_id },
      );
      await finalize("status_id_mismatch", {
        statusId: tx.status_id,
        eventType,
      });
      return NextResponse.json(
        { ok: false, error: "status_id_mismatch" },
        { status: 400 },
      );
    }
  }

  const supabase = createSupabaseServiceRoleClient();

  type BookingRow = {
    id: string;
    status: string;
    total_eur: number;
    locale: Locale;
    guest_email: string;
    guest_name: string;
    check_in: string;
    check_out: string;
    nights: number;
    property_id: string;
    viva_order_code: string | null;
  };

  const bookingFields =
    "id, status, total_eur, locale, guest_email, guest_name, check_in, check_out, nights, property_id, viva_order_code";

  let booking: BookingRow | null = null;

  if (merchantBookingId) {
    const { data } = await supabase
      .from("bookings")
      .select(bookingFields)
      .eq("id", merchantBookingId)
      .maybeSingle();
    booking = (data as BookingRow | null) ?? null;
  }

  if (!booking && orderCode) {
    const { data } = await supabase
      .from("bookings")
      .select(bookingFields)
      .eq("viva_order_code", orderCode)
      .maybeSingle();
    booking = (data as BookingRow | null) ?? null;
  }

  if (!booking) {
    console.warn("[viva-webhook] booking not found", {
      merchantBookingId,
      orderCode,
    });
    await finalize("booking_not_found", {
      merchantBookingId,
      orderCode,
    });
    return NextResponse.json({ ok: true, ignored: "booking_not_found" });
  }
  console.info("[viva-webhook] booking matched", {
    bookingId: booking.id,
    status: booking.status,
  });

  if (event.TransactionId && transactionVerified) {
    await supabase.from("payments").insert({
      booking_id: booking.id,
      amount_eur: verifiedAmountEur,
      currency: "EUR",
      status:
        eventType === VIVA_EVENT_PAYMENT_CREATED
          ? "succeeded"
          : eventType === VIVA_EVENT_TRANSACTION_FAILED
            ? "failed"
            : eventType === VIVA_EVENT_TRANSACTION_REVERSAL
              ? "refunded"
              : "unknown",
      viva_transaction_id: event.TransactionId,
      raw_webhook: payload as unknown as object,
    });
  }

  if (eventType === VIVA_EVENT_PAYMENT_CREATED && transactionVerified) {
    if (booking.status === "pending") {
      console.info("[viva-webhook] confirming booking", {
        bookingId: booking.id,
      });
      const { error: updErr } = await supabase
        .from("bookings")
        .update({
          status: "confirmed",
          viva_order_code: booking.viva_order_code ?? orderCode,
        })
        .eq("id", booking.id);
      if (updErr) {
        console.error("[viva-webhook] booking update failed", updErr);
      }

      // Refresh the matching availability block label so admin views and the
      // outbound iCal feed stop saying "Pending booking" for an already paid
      // reservation.
      const { error: blockErr } = await supabase
        .from("availability_blocks")
        .update({ summary: `Confirmed booking · ${booking.guest_name}` })
        .eq("property_id", booking.property_id)
        .eq("source", "direct")
        .eq("start_date", booking.check_in)
        .eq("end_date", booking.check_out);
      if (blockErr) {
        console.error("[viva-webhook] block summary update failed", blockErr);
      }

      // Sync to Beds24
      await pushBookingToBeds24({
        bookingId: booking.id,
        propertyId: booking.property_id,
        checkIn: booking.check_in,
        checkOut: booking.check_out,
        guestName: booking.guest_name,
        guestEmail: booking.guest_email,
        totalEur: booking.total_eur,
        status: "confirmed",
      });

      const { data: property } = await supabase
        .from("properties")
        .select("name, slug, city")
        .eq("id", booking.property_id)
        .maybeSingle();

      const propertyName = property
        ? localizedField(
            (property as { name?: { el?: string; en?: string } }).name,
            booking.locale,
            (property as { slug?: string }).slug ?? "",
          )
        : "";

      const guestEmailResult = await sendEmail({
        to: booking.guest_email,
        subject:
          booking.locale === "el"
            ? `Επιβεβαίωση κράτησης · ${propertyName}`
            : `Booking confirmed · ${propertyName}`,
        html: bookingConfirmationGuestEmail({
          guest_name: booking.guest_name,
          property_name: propertyName,
          check_in: booking.check_in,
          check_out: booking.check_out,
          nights: booking.nights,
          total_eur: booking.total_eur,
          locale: booking.locale,
        }),
      });
      if (!guestEmailResult.ok) {
        console.error("[viva-webhook] guest confirmation email failed", {
          to: booking.guest_email,
          error: guestEmailResult.error,
        });
      }

      const adminEmailResult = await sendEmail({
        to: serverEnv.ADMIN_NOTIFY_EMAIL,
        subject: `New booking · ${booking.guest_name} · ${propertyName}`,
        html: bookingConfirmationAdminEmail({
          guest_name: booking.guest_name,
          guest_email: booking.guest_email,
          property_name: propertyName,
          check_in: booking.check_in,
          check_out: booking.check_out,
          nights: booking.nights,
          total_eur: booking.total_eur,
          booking_id: booking.id,
        }),
      });
      if (!adminEmailResult.ok) {
        console.error("[viva-webhook] admin notification email failed", {
          to: serverEnv.ADMIN_NOTIFY_EMAIL,
          error: adminEmailResult.error,
        });
      }
    }
  } else if (
    eventType === VIVA_EVENT_TRANSACTION_FAILED ||
    eventType === VIVA_EVENT_TRANSACTION_REVERSAL
  ) {
    if (
      booking.status === "pending" ||
      eventType === VIVA_EVENT_TRANSACTION_REVERSAL
    ) {
      const wasConfirmed = booking.status === "confirmed";

      await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", booking.id);

      await supabase
        .from("availability_blocks")
        .delete()
        .eq("property_id", booking.property_id)
        .eq("source", "direct")
        .eq("start_date", booking.check_in)
        .eq("end_date", booking.check_out);

      if (wasConfirmed && eventType === VIVA_EVENT_TRANSACTION_REVERSAL) {
        const { data: property } = await supabase
          .from("properties")
          .select("name, slug")
          .eq("id", booking.property_id)
          .maybeSingle();
        const propertyName = property
          ? localizedField(
              (property as { name?: { el?: string; en?: string } }).name,
              booking.locale,
              (property as { slug?: string }).slug ?? "",
            )
          : "";
        await sendEmail({
          to: booking.guest_email,
          subject:
            booking.locale === "el"
              ? `Ακύρωση κράτησης · ${propertyName}`
              : `Booking cancelled · ${propertyName}`,
          html: bookingCancellationGuestEmail({
            guest_name: booking.guest_name,
            property_name: propertyName,
            check_in: booking.check_in,
            check_out: booking.check_out,
            locale: booking.locale,
          }),
        });
      }
    }
  }

  await finalize("processed", {
    eventType,
    transactionVerified,
    bookingId: booking.id,
    bookingStatusBefore: booking.status,
  });
  return NextResponse.json({ ok: true });
}
