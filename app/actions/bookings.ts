"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { nightsBetween } from "@/lib/utils";
import { pushBookingToBeds24 } from "@/lib/beds24";
import type {
  BookingStatus,
  Locale,
  PaymentProvider,
} from "@/lib/supabase/types";

export type ActionState = {
  ok: boolean;
  message?: string;
  bookingId?: string;
};

const STATUSES = ["pending", "confirmed", "cancelled", "completed"] as const;
const PROVIDERS = ["viva", "external"] as const;
const LOCALES = ["el", "en"] as const;

const bookingSchema = z
  .object({
    property_id: z.string().uuid(),
    guest_name: z.string().min(2).max(120),
    guest_email: z.string().email().max(200),
    guest_phone: z
      .string()
      .max(40)
      .optional()
      .transform((v) => (v && v.trim() ? v.trim() : null)),
    check_in: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    check_out: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    guests_count: z.coerce.number().int().min(1).max(40),
    nightly_avg_eur: z.coerce.number().min(0).max(100000),
    cleaning_fee_eur: z.coerce.number().min(0).max(10000),
    deposit_eur: z.coerce.number().min(0).max(100000),
    status: z.enum(STATUSES),
    payment_provider: z.enum(PROVIDERS),
    locale: z.enum(LOCALES),
    notes: z
      .string()
      .max(2000)
      .optional()
      .transform((v) => (v && v.trim() ? v.trim() : null)),
  })
  .refine((d) => d.check_in < d.check_out, {
    path: ["check_out"],
    message: "range_invalid",
  });

function fromForm(formData: FormData) {
  return {
    property_id: String(formData.get("property_id") ?? ""),
    guest_name: String(formData.get("guest_name") ?? "").trim(),
    guest_email: String(formData.get("guest_email") ?? "").trim(),
    guest_phone: formData.get("guest_phone")
      ? String(formData.get("guest_phone"))
      : undefined,
    check_in: String(formData.get("check_in") ?? ""),
    check_out: String(formData.get("check_out") ?? ""),
    guests_count: formData.get("guests_count"),
    nightly_avg_eur: formData.get("nightly_avg_eur"),
    cleaning_fee_eur: formData.get("cleaning_fee_eur"),
    deposit_eur: formData.get("deposit_eur"),
    status: String(formData.get("status") ?? "pending"),
    payment_provider: String(formData.get("payment_provider") ?? "external"),
    locale: String(formData.get("locale") ?? "el"),
    notes: formData.get("notes") ? String(formData.get("notes")) : undefined,
  };
}

async function checkOverlap(
  propertyId: string,
  checkIn: string,
  checkOut: string,
  excludeBookingId?: string,
): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  let q = supabase
    .from("bookings")
    .select("id")
    .eq("property_id", propertyId)
    .neq("status", "cancelled")
    .lt("check_in", checkOut)
    .gt("check_out", checkIn)
    .limit(1);
  if (excludeBookingId) q = q.neq("id", excludeBookingId);
  const { data } = await q;
  return (data?.length ?? 0) > 0;
}

export async function createBooking(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = bookingSchema.safeParse(fromForm(formData));
  if (!parsed.success) return { ok: false, message: "validation_error" };
  const v = parsed.data;
  if (await checkOverlap(v.property_id, v.check_in, v.check_out)) {
    return { ok: false, message: "overlap" };
  }
  const supabase = await createSupabaseServerClient();
  const nights = nightsBetween(new Date(v.check_in), new Date(v.check_out));
  const total = nights * Number(v.nightly_avg_eur) + Number(v.cleaning_fee_eur);

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      property_id: v.property_id,
      guest_name: v.guest_name,
      guest_email: v.guest_email,
      guest_phone: v.guest_phone,
      check_in: v.check_in,
      check_out: v.check_out,
      guests_count: v.guests_count,
      nights,
      nightly_avg_eur: v.nightly_avg_eur,
      cleaning_fee_eur: v.cleaning_fee_eur,
      total_eur: total,
      deposit_eur: v.deposit_eur,
      status: v.status as BookingStatus,
      payment_provider: v.payment_provider as PaymentProvider,
      notes: v.notes,
      locale: v.locale as Locale,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, message: "server_error" };

  if (v.status !== "cancelled") {
    await supabase.from("availability_blocks").insert({
      property_id: v.property_id,
      source: "direct",
      start_date: v.check_in,
      end_date: v.check_out,
      summary: `Booking ${v.guest_name}`,
    });

    await supabase.from("cleaning_tasks").insert({
      booking_id: data.id,
      property_id: v.property_id,
      scheduled_date: v.check_out,
      status: "scheduled",
      notes: `Check-out: ${v.guest_name}`,
    });
  }

  // Push the manual creation to Beds24
  await pushBookingToBeds24({
    bookingId: data.id,
    propertyId: v.property_id,
    checkIn: v.check_in,
    checkOut: v.check_out,
    guestName: v.guest_name,
    guestEmail: v.guest_email,
    guestPhone: v.guest_phone,
    totalEur: total,
    status: v.status as any,
  });

  revalidatePath("/admin/bookings");
  revalidatePath("/admin/calendar");
  redirect(`/admin/bookings/${data.id}`);
}

export async function updateBooking(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole("staff");
  const parsed = bookingSchema.safeParse(fromForm(formData));
  if (!parsed.success) return { ok: false, message: "validation_error" };
  const v = parsed.data;
  if (await checkOverlap(v.property_id, v.check_in, v.check_out, id)) {
    return { ok: false, message: "overlap" };
  }
  const supabase = await createSupabaseServerClient();
  const nights = nightsBetween(new Date(v.check_in), new Date(v.check_out));
  const total = nights * Number(v.nightly_avg_eur) + Number(v.cleaning_fee_eur);

  const { error } = await supabase
    .from("bookings")
    .update({
      property_id: v.property_id,
      guest_name: v.guest_name,
      guest_email: v.guest_email,
      guest_phone: v.guest_phone,
      check_in: v.check_in,
      check_out: v.check_out,
      guests_count: v.guests_count,
      nights,
      nightly_avg_eur: v.nightly_avg_eur,
      cleaning_fee_eur: v.cleaning_fee_eur,
      total_eur: total,
      deposit_eur: v.deposit_eur,
      status: v.status as BookingStatus,
      payment_provider: v.payment_provider as PaymentProvider,
      notes: v.notes,
      locale: v.locale as Locale,
    })
    .eq("id", id);

  if (error) return { ok: false, message: "server_error" };

  const { data: existingTask } = await supabase
    .from("cleaning_tasks")
    .select("id, status")
    .eq("booking_id", id)
    .maybeSingle();

  if (v.status === "cancelled") {
    if (existingTask) {
      await supabase
        .from("cleaning_tasks")
        .update({ status: "skipped" })
        .eq("id", existingTask.id);
    }
    // Remove the availability block that was created with this booking so the
    // dates free up across the system (calendar, public availability, iCal).
    await supabase
      .from("availability_blocks")
      .delete()
      .eq("property_id", v.property_id)
      .eq("source", "direct")
      .eq("start_date", v.check_in)
      .eq("end_date", v.check_out);
  } else {
    if (existingTask) {
      await supabase
        .from("cleaning_tasks")
        .update({
          scheduled_date: v.check_out,
          property_id: v.property_id,
          notes: `Check-out: ${v.guest_name}`,
          ...(existingTask.status === "skipped" ? { status: "scheduled" } : {}),
        })
        .eq("id", existingTask.id);
    } else {
      await supabase.from("cleaning_tasks").insert({
        booking_id: id,
        property_id: v.property_id,
        scheduled_date: v.check_out,
        status: "scheduled",
        notes: `Check-out: ${v.guest_name}`,
      });
    }
  }

  // Fetch beds24_book_id to update existing instead of creating duplicate
  const { data: existingBooking } = await supabase
    .from("bookings")
    .select("beds24_book_id")
    .eq("id", id)
    .maybeSingle();

  await pushBookingToBeds24({
    bookingId: id,
    propertyId: v.property_id,
    checkIn: v.check_in,
    checkOut: v.check_out,
    guestName: v.guest_name,
    guestEmail: v.guest_email,
    guestPhone: v.guest_phone,
    totalEur: total,
    status: v.status as any,
    beds24BookId: existingBooking?.beds24_book_id ?? null,
  });

  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/calendar");
  revalidatePath("/admin/tasks");
  return { ok: true, bookingId: id };
}

const setStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUSES),
});

export async function setBookingStatus(formData: FormData): Promise<void> {
  await requireRole("staff");
  const parsed = setStatusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("bookings")
    .update({ status: parsed.data.status as BookingStatus })
    .eq("id", parsed.data.id);

  const { data: booking } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", parsed.data.id)
    .single();

  if (booking) {
    await pushBookingToBeds24({
      bookingId: booking.id,
      propertyId: booking.property_id,
      checkIn: booking.check_in,
      checkOut: booking.check_out,
      guestName: booking.guest_name,
      guestEmail: booking.guest_email,
      guestPhone: booking.guest_phone,
      totalEur: Number(booking.total_eur),
      status: parsed.data.status as any,
      beds24BookId: booking.beds24_book_id ?? null,
    });

    const { data: existingTask } = await supabase
      .from("cleaning_tasks")
      .select("id, status")
      .eq("booking_id", parsed.data.id)
      .maybeSingle();

    if (parsed.data.status === "cancelled") {
      if (existingTask) {
        await supabase
          .from("cleaning_tasks")
          .update({ status: "skipped" })
          .eq("id", existingTask.id);
      }
      await supabase
        .from("availability_blocks")
        .delete()
        .eq("property_id", booking.property_id)
        .eq("source", "direct")
        .eq("start_date", booking.check_in)
        .eq("end_date", booking.check_out);
    } else {
      if (existingTask && existingTask.status === "skipped") {
        await supabase
          .from("cleaning_tasks")
          .update({ status: "scheduled" })
          .eq("id", existingTask.id);
      } else if (!existingTask) {
        await supabase.from("cleaning_tasks").insert({
          booking_id: booking.id,
          property_id: booking.property_id,
          scheduled_date: booking.check_out,
          status: "scheduled",
          notes: `Check-out: ${booking.guest_name}`,
        });
      }
    }
  }

  revalidatePath(`/admin/bookings/${parsed.data.id}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/calendar");
  revalidatePath("/admin/tasks");
}

export async function deleteBooking(formData: FormData): Promise<void> {
  await requireRole("admin");
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("bookings").delete().eq("id", id);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/calendar");
  redirect("/admin/bookings");
}
