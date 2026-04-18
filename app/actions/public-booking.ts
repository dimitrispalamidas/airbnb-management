"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { checkLimit, getClientIp, limiters } from "@/lib/rate-limit";
import {
  quoteStay,
  isPropertyAvailable,
  getUnavailableRanges,
  type UnavailableRange,
} from "@/lib/queries/pricing";
import {
  createPaymentOrder,
  isVivaConfigured,
  VivaConfigError,
} from "@/lib/viva";
import type { Locale } from "@/lib/supabase/types";

const dateRe = /^\d{4}-\d{2}-\d{2}$/;

const quoteSchema = z.object({
  property_id: z.string().uuid(),
  check_in: z.string().regex(dateRe),
  check_out: z.string().regex(dateRe),
  guests: z.coerce.number().int().min(1).max(40),
});

export type QuoteState =
  | { ok: true; nights: number; nightly_avg_eur: number; subtotal_eur: number; cleaning_fee_eur: number; total_eur: number; available: boolean }
  | { ok: false; reason: string; effective_min_nights?: number };

export async function quotePublicBooking(
  _prev: QuoteState | null,
  formData: FormData,
): Promise<QuoteState> {
  const parsed = quoteSchema.safeParse({
    property_id: formData.get("property_id"),
    check_in: formData.get("check_in"),
    check_out: formData.get("check_out"),
    guests: formData.get("guests"),
  });
  if (!parsed.success) return { ok: false, reason: "validation_error" };

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await checkLimit(limiters.bookingQuote(), ip);
  if (!limit.success) return { ok: false, reason: "rate_limited" };

  const quote = await quoteStay(parsed.data);
  if (!quote.ok) {
    return {
      ok: false,
      reason: quote.reason,
      effective_min_nights: quote.effective_min_nights,
    };
  }

  const available = await isPropertyAvailable({
    property_id: parsed.data.property_id,
    check_in: parsed.data.check_in,
    check_out: parsed.data.check_out,
  });

  return {
    ok: true,
    nights: quote.nights,
    nightly_avg_eur: quote.nightly_avg_eur,
    subtotal_eur: quote.subtotal_eur,
    cleaning_fee_eur: quote.cleaning_fee_eur,
    total_eur: quote.total_eur,
    available,
  };
}

const rangesSchema = z.object({
  property_id: z.string().uuid(),
  from: z.string().regex(dateRe),
  to: z.string().regex(dateRe),
});

export async function fetchUnavailableRanges(input: {
  property_id: string;
  from: string;
  to: string;
}): Promise<UnavailableRange[]> {
  const parsed = rangesSchema.safeParse(input);
  if (!parsed.success) return [];
  return getUnavailableRanges(parsed.data);
}

const checkoutSchema = z.object({
  property_id: z.string().uuid(),
  check_in: z.string().regex(dateRe),
  check_out: z.string().regex(dateRe),
  guests: z.coerce.number().int().min(1).max(40),
  guest_name: z.string().min(2).max(120),
  guest_email: z.string().email().max(160),
  guest_phone: z
    .string()
    .max(40)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  notes: z
    .string()
    .max(1000)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  locale: z.enum(["el", "en"]).default("el"),
  agree_terms: z
    .union([z.literal("on"), z.literal("true"), z.literal("1")])
    .optional(),
  hp: z.string().optional(),
});

export type CheckoutState =
  | { ok: true; checkout_url: string; booking_id: string; order_code: string }
  | { ok: false; reason: string; effective_min_nights?: number };

export async function startBookingCheckout(
  _prev: CheckoutState | null,
  formData: FormData,
): Promise<CheckoutState> {
  const parsed = checkoutSchema.safeParse({
    property_id: formData.get("property_id"),
    check_in: formData.get("check_in"),
    check_out: formData.get("check_out"),
    guests: formData.get("guests"),
    guest_name: formData.get("guest_name"),
    guest_email: formData.get("guest_email"),
    guest_phone: formData.get("guest_phone") ?? undefined,
    notes: formData.get("notes") ?? undefined,
    locale: formData.get("locale") ?? "el",
    agree_terms: formData.get("agree_terms") ?? undefined,
    hp: formData.get("hp") ?? undefined,
  });

  if (!parsed.success) return { ok: false, reason: "validation_error" };
  const v = parsed.data;
  if (v.hp) return { ok: false, reason: "spam" };
  if (!v.agree_terms) return { ok: false, reason: "terms_required" };
  if (!isVivaConfigured()) return { ok: false, reason: "payments_disabled" };

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await checkLimit(limiters.bookingCheckout(), ip);
  if (!limit.success) return { ok: false, reason: "rate_limited" };

  const quote = await quoteStay({
    property_id: v.property_id,
    check_in: v.check_in,
    check_out: v.check_out,
    guests: v.guests,
  });
  if (!quote.ok) {
    return {
      ok: false,
      reason: quote.reason,
      effective_min_nights: quote.effective_min_nights,
    };
  }

  const available = await isPropertyAvailable({
    property_id: v.property_id,
    check_in: v.check_in,
    check_out: v.check_out,
  });
  if (!available) return { ok: false, reason: "unavailable" };

  const supabase = createSupabaseServiceRoleClient();

  const { data: property } = await supabase
    .from("properties")
    .select("name, slug")
    .eq("id", v.property_id)
    .maybeSingle();
  if (!property) return { ok: false, reason: "not_found" };

  const propertyNameEn =
    (property.name as { en?: string; el?: string })?.en ??
    (property.name as { el?: string })?.el ??
    property.slug;

  const { data: booking, error: insertErr } = await supabase
    .from("bookings")
    .insert({
      property_id: v.property_id,
      guest_name: v.guest_name,
      guest_email: v.guest_email,
      guest_phone: v.guest_phone,
      check_in: v.check_in,
      check_out: v.check_out,
      guests_count: v.guests,
      nights: quote.nights,
      nightly_avg_eur: quote.nightly_avg_eur,
      cleaning_fee_eur: quote.cleaning_fee_eur,
      total_eur: quote.total_eur,
      deposit_eur: 0,
      status: "pending",
      payment_provider: "viva",
      notes: v.notes,
      locale: v.locale as Locale,
    })
    .select("id")
    .single();

  if (insertErr || !booking) {
    console.error("[public-booking] insert failed", insertErr);
    return { ok: false, reason: "server_error" };
  }

  let order;
  try {
    order = await createPaymentOrder({
      amount_eur: quote.total_eur,
      customer: {
        email: v.guest_email,
        full_name: v.guest_name,
        phone: v.guest_phone,
        locale: v.locale,
      },
      customer_trns: `${propertyNameEn} · ${v.check_in} → ${v.check_out}`,
      merchant_trns: `BOOKING:${booking.id}`,
      tags: [`booking:${booking.id}`, `property:${v.property_id}`],
    });
  } catch (err) {
    console.error("[public-booking] viva order failed", err);
    await supabase.from("bookings").delete().eq("id", booking.id);
    if (err instanceof VivaConfigError) {
      return { ok: false, reason: "payments_disabled" };
    }
    return { ok: false, reason: "payment_init_failed" };
  }

  const { error: updateErr } = await supabase
    .from("bookings")
    .update({ viva_order_code: order.order_code })
    .eq("id", booking.id);
  if (updateErr) {
    console.error("[public-booking] failed to store viva order code", updateErr);
  }

  await supabase.from("availability_blocks").insert({
    property_id: v.property_id,
    source: "direct",
    start_date: v.check_in,
    end_date: v.check_out,
    summary: `Pending booking · ${v.guest_name}`,
  });

  return {
    ok: true,
    checkout_url: order.checkout_url,
    booking_id: booking.id,
    order_code: order.order_code,
  };
}
