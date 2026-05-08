import "server-only";

import { addDays, format, parseISO } from "date-fns";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";

// These helpers run from the public booking flow, where the request hits
// Supabase as the anon role. RLS on `bookings`, `availability_blocks` and
// `pricing_rules` only exposes rows to staff, so the anon client would silently
// see zero conflicts and zero pricing rules — quoting the wrong price and
// allowing double bookings. Service-role bypasses RLS; we never return raw
// rows, only quotes / date ranges / a boolean, so no PII is leaked.

export type PriceQuote = {
  ok: true;
  property_id: string;
  check_in: string;
  check_out: string;
  nights: number;
  nightly_avg_eur: number;
  subtotal_eur: number;
  cleaning_fee_eur: number;
  total_eur: number;
  effective_min_nights: number;
};

export type PriceQuoteError = {
  ok: false;
  reason:
    | "not_found"
    | "range_invalid"
    | "min_nights"
    | "max_guests"
    | "unauthorized";
  effective_min_nights?: number;
};

export type PriceQuoteResult = PriceQuote | PriceQuoteError;

export async function quoteStay(input: {
  property_id: string;
  check_in: string;
  check_out: string;
  guests: number;
}): Promise<PriceQuoteResult> {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.check_in) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(input.check_out) ||
    input.check_in >= input.check_out
  ) {
    return { ok: false, reason: "range_invalid" };
  }

  const supabase = createSupabaseServiceRoleClient();
  const { data: property } = await supabase
    .from("properties")
    .select("id, base_price_eur, cleaning_fee_eur, min_nights, max_guests, status")
    .eq("id", input.property_id)
    .maybeSingle();

  if (!property || property.status !== "active") {
    return { ok: false, reason: "not_found" };
  }
  if (input.guests < 1 || input.guests > Number(property.max_guests)) {
    return { ok: false, reason: "max_guests" };
  }

  const start = parseISO(input.check_in);
  const end = parseISO(input.check_out);
  const nights = Math.round((end.getTime() - start.getTime()) / 86400000);

  const { data: rules } = await supabase
    .from("pricing_rules")
    .select("start_date, end_date, nightly_price_eur, min_nights")
    .eq("property_id", input.property_id)
    .lte("start_date", input.check_out)
    .gte("end_date", input.check_in);

  const basePrice = Number(property.base_price_eur);
  let effectiveMinNights = Number(property.min_nights);
  let nightTotal = 0;

  for (let i = 0; i < nights; i += 1) {
    const day = format(addDays(start, i), "yyyy-MM-dd");
    let rate = basePrice;
    for (const rule of rules ?? []) {
      const ruleStart = rule.start_date as string;
      const ruleEnd = rule.end_date as string;
      if (day >= ruleStart && day <= ruleEnd) {
        rate = Number(rule.nightly_price_eur);
        if (rule.min_nights) {
          effectiveMinNights = Math.max(
            effectiveMinNights,
            Number(rule.min_nights),
          );
        }
        break;
      }
    }
    nightTotal += rate;
  }

  if (nights < effectiveMinNights) {
    return {
      ok: false,
      reason: "min_nights",
      effective_min_nights: effectiveMinNights,
    };
  }

  const cleaningFee = Number(property.cleaning_fee_eur);
  const total = nightTotal + cleaningFee;
  const nightlyAvg = +(nightTotal / nights).toFixed(2);

  return {
    ok: true,
    property_id: input.property_id,
    check_in: input.check_in,
    check_out: input.check_out,
    nights,
    nightly_avg_eur: nightlyAvg,
    subtotal_eur: +nightTotal.toFixed(2),
    cleaning_fee_eur: +cleaningFee.toFixed(2),
    total_eur: +total.toFixed(2),
    effective_min_nights: effectiveMinNights,
  };
}

export type UnavailableRange = {
  start: string;
  end: string;
  source: "booking" | "block";
};

export async function getUnavailableRanges(input: {
  property_id: string;
  from: string;
  to: string;
}): Promise<UnavailableRange[]> {
  const supabase = createSupabaseServiceRoleClient();

  const [bookingsRes, blocksRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("check_in, check_out")
      .eq("property_id", input.property_id)
      .neq("status", "cancelled")
      .lt("check_in", input.to)
      .gt("check_out", input.from),
    supabase
      .from("availability_blocks")
      .select("start_date, end_date")
      .eq("property_id", input.property_id)
      .neq("source", "cleaning")
      .lt("start_date", input.to)
      .gt("end_date", input.from),
  ]);

  const ranges: UnavailableRange[] = [];
  for (const b of bookingsRes.data ?? []) {
    ranges.push({
      start: b.check_in as string,
      end: b.check_out as string,
      source: "booking",
    });
  }
  for (const b of blocksRes.data ?? []) {
    ranges.push({
      start: b.start_date as string,
      end: b.end_date as string,
      source: "block",
    });
  }
  return ranges;
}

export async function isPropertyAvailable(input: {
  property_id: string;
  check_in: string;
  check_out: string;
  ignore_booking_id?: string;
}): Promise<boolean> {
  const supabase = createSupabaseServiceRoleClient();

  let bookingsQ = supabase
    .from("bookings")
    .select("id")
    .eq("property_id", input.property_id)
    .neq("status", "cancelled")
    .lt("check_in", input.check_out)
    .gt("check_out", input.check_in)
    .limit(1);
  if (input.ignore_booking_id)
    bookingsQ = bookingsQ.neq("id", input.ignore_booking_id);

  const { data: bookings } = await bookingsQ;
  if (bookings && bookings.length > 0) return false;

  const { data: blocks } = await supabase
    .from("availability_blocks")
    .select("id")
    .eq("property_id", input.property_id)
    .neq("source", "cleaning")
    .lt("start_date", input.check_out)
    .gt("end_date", input.check_in)
    .limit(1);

  return !blocks || blocks.length === 0;
}
