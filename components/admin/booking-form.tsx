"use client";

import * as React from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FormSection,
  adminInputClass,
  adminTextareaClass,
} from "@/components/admin/admin-form";
import { formatCurrencyEUR, nightsBetween } from "@/lib/utils";
import {
  createBooking,
  updateBooking,
  type ActionState,
} from "@/app/actions/bookings";
import type { Booking, LocalizedText } from "@/lib/supabase/types";
import { AD } from "@/lib/admin/strings";

const INITIAL: ActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  validation_error: AD.bookingForm.errors.validation_error,
  overlap: AD.bookingForm.errors.overlap,
  server_error: AD.bookingForm.errors.server_error,
};

type Property = {
  id: string;
  name: LocalizedText;
  base_price_eur: number;
  cleaning_fee_eur: number;
};

type FormProps =
  | { mode: "create"; properties: Property[]; booking?: undefined }
  | { mode: "edit"; properties: Property[]; booking: Booking };

export function BookingForm(props: FormProps) {
  const router = useRouter();
  const action =
    props.mode === "create"
      ? createBooking
      : updateBooking.bind(null, props.booking.id);
  const [state, formAction, pending] = useActionState(action, INITIAL);

  const initial = props.mode === "edit" ? props.booking : null;
  const initialProp =
    props.properties.find((p) => p.id === initial?.property_id) ??
    props.properties[0];

  const [propertyId, setPropertyId] = React.useState(
    initialProp?.id ?? "",
  );
  const [checkIn, setCheckIn] = React.useState(initial?.check_in ?? "");
  const [checkOut, setCheckOut] = React.useState(initial?.check_out ?? "");
  const [nightlyAvg, setNightlyAvg] = React.useState(
    initial?.nightly_avg_eur ?? initialProp?.base_price_eur ?? 0,
  );
  const [cleaningFee, setCleaningFee] = React.useState(
    initial?.cleaning_fee_eur ?? initialProp?.cleaning_fee_eur ?? 0,
  );

  const nights =
    checkIn && checkOut && checkIn < checkOut
      ? nightsBetween(new Date(checkIn), new Date(checkOut))
      : 0;
  const total = nights * Number(nightlyAvg) + Number(cleaningFee);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.bookingForm.saved);
      router.refresh();
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.bookingForm.genericError);
    }
  }, [state, router]);

  function handlePropertyChange(id: string) {
    setPropertyId(id);
    if (props.mode === "create") {
      const next = props.properties.find((p) => p.id === id);
      if (next) {
        setNightlyAvg(next.base_price_eur);
        setCleaningFee(next.cleaning_fee_eur);
      }
    }
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title={AD.bookingForm.sectionStay}
        description={AD.bookingForm.sectionStayDesc}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={AD.bookingForm.property}
            htmlFor="property_id"
            className="sm:col-span-2"
          >
            <select
              id="property_id"
              name="property_id"
              required
              value={propertyId}
              onChange={(e) => handlePropertyChange(e.target.value)}
              className={adminInputClass}
            >
              {props.properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name?.en ?? p.name?.el ?? p.id}
                </option>
              ))}
            </select>
          </Field>
          <Field label={AD.bookingForm.checkIn} htmlFor="check_in">
            <input
              id="check_in"
              name="check_in"
              type="date"
              required
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.bookingForm.checkOut} htmlFor="check_out">
            <input
              id="check_out"
              name="check_out"
              type="date"
              required
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.bookingForm.guests} htmlFor="guests_count">
            <input
              id="guests_count"
              name="guests_count"
              type="number"
              min="1"
              max="40"
              required
              defaultValue={initial?.guests_count ?? 2}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.bookingForm.locale} htmlFor="locale">
            <select
              id="locale"
              name="locale"
              defaultValue={initial?.locale ?? "el"}
              className={adminInputClass}
            >
              <option value="el">{AD.bookingForm.localeEl}</option>
              <option value="en">{AD.bookingForm.localeEn}</option>
            </select>
          </Field>
        </div>
      </FormSection>

      <FormSection title={AD.bookingForm.sectionGuest}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={AD.bookingForm.name} htmlFor="guest_name">
            <input
              id="guest_name"
              name="guest_name"
              required
              defaultValue={initial?.guest_name ?? ""}
              maxLength={120}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.bookingForm.email} htmlFor="guest_email">
            <input
              id="guest_email"
              name="guest_email"
              type="email"
              required
              defaultValue={initial?.guest_email ?? ""}
              maxLength={200}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.bookingForm.phone} htmlFor="guest_phone">
            <input
              id="guest_phone"
              name="guest_phone"
              type="tel"
              defaultValue={initial?.guest_phone ?? ""}
              maxLength={40}
              className={adminInputClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title={AD.bookingForm.sectionPricing}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={AD.bookingForm.perNight} htmlFor="nightly_avg_eur">
            <input
              id="nightly_avg_eur"
              name="nightly_avg_eur"
              type="number"
              min="0"
              step="0.01"
              required
              value={nightlyAvg}
              onChange={(e) => setNightlyAvg(Number(e.target.value))}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.bookingForm.cleaningFee} htmlFor="cleaning_fee_eur">
            <input
              id="cleaning_fee_eur"
              name="cleaning_fee_eur"
              type="number"
              min="0"
              step="0.01"
              required
              value={cleaningFee}
              onChange={(e) => setCleaningFee(Number(e.target.value))}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.bookingForm.deposit} htmlFor="deposit_eur">
            <input
              id="deposit_eur"
              name="deposit_eur"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={initial?.deposit_eur ?? 0}
              className={adminInputClass}
            />
          </Field>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-3 rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)]/40 p-3 text-xs">
          <div>
            <dt className="text-[var(--color-admin-muted-foreground)]">
              {AD.bookingForm.nights}
            </dt>
            <dd className="text-base text-[var(--color-admin-foreground)]">
              {nights}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-admin-muted-foreground)]">
              {AD.bookingForm.subtotal}
            </dt>
            <dd className="text-base text-[var(--color-admin-foreground)]">
              {formatCurrencyEUR(nights * Number(nightlyAvg), "el-GR")}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-admin-muted-foreground)]">
              {AD.bookingForm.total}
            </dt>
            <dd className="text-base font-medium text-[var(--color-admin-foreground)]">
              {formatCurrencyEUR(total, "el-GR")}
            </dd>
          </div>
        </dl>
      </FormSection>

      <FormSection title={AD.bookingForm.sectionStatusPayment}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={AD.bookingForm.status} htmlFor="status">
            <select
              id="status"
              name="status"
              defaultValue={initial?.status ?? "pending"}
              className={adminInputClass}
            >
              <option value="pending">{AD.status.pending}</option>
              <option value="confirmed">{AD.status.confirmed}</option>
              <option value="completed">{AD.status.completed}</option>
              <option value="cancelled">{AD.status.cancelled}</option>
            </select>
          </Field>
          <Field
            label={AD.bookingForm.paymentProvider}
            htmlFor="payment_provider"
          >
            <select
              id="payment_provider"
              name="payment_provider"
              defaultValue={initial?.payment_provider ?? "external"}
              className={adminInputClass}
            >
              <option value="external">{AD.bookingForm.paymentExternal}</option>
              <option value="viva">{AD.bookingForm.paymentViva}</option>
            </select>
          </Field>
          <Field label={AD.bookingForm.notes} htmlFor="notes" className="sm:col-span-2">
            <textarea
              id="notes"
              name="notes"
              maxLength={2000}
              defaultValue={initial?.notes ?? ""}
              className={adminTextareaClass}
            />
          </Field>
        </div>
      </FormSection>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-[var(--color-admin-border)] bg-[var(--color-admin-bg)]/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <Button type="submit" size="default" disabled={pending}>
          {pending
            ? AD.common.saving
            : props.mode === "create"
              ? AD.bookingForm.createBooking
              : AD.bookingForm.saveChanges}
        </Button>
      </div>
    </form>
  );
}
