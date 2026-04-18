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
import type { Booking } from "@/lib/supabase/types";

const INITIAL: ActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  validation_error: "Please double-check your inputs.",
  overlap: "Those dates overlap with another active booking.",
  server_error: "Could not save the booking.",
};

type Property = {
  id: string;
  name: { el: string; en: string };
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
      toast.success("Booking saved.");
      router.refresh();
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? "Something went wrong.");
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
      <FormSection title="Stay" description="Property, dates and party size.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Property" htmlFor="property_id" className="sm:col-span-2">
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
          <Field label="Check-in" htmlFor="check_in">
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
          <Field label="Check-out" htmlFor="check_out">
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
          <Field label="Guests" htmlFor="guests_count">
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
          <Field label="Locale" htmlFor="locale">
            <select
              id="locale"
              name="locale"
              defaultValue={initial?.locale ?? "el"}
              className={adminInputClass}
            >
              <option value="el">Greek</option>
              <option value="en">English</option>
            </select>
          </Field>
        </div>
      </FormSection>

      <FormSection title="Guest">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="guest_name">
            <input
              id="guest_name"
              name="guest_name"
              required
              defaultValue={initial?.guest_name ?? ""}
              maxLength={120}
              className={adminInputClass}
            />
          </Field>
          <Field label="Email" htmlFor="guest_email">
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
          <Field label="Phone" htmlFor="guest_phone">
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

      <FormSection title="Pricing">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="€ / night" htmlFor="nightly_avg_eur">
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
          <Field label="Cleaning fee (€)" htmlFor="cleaning_fee_eur">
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
          <Field label="Deposit (€)" htmlFor="deposit_eur">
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
            <dt className="text-[var(--color-admin-muted-foreground)]">Nights</dt>
            <dd className="text-base text-[var(--color-admin-foreground)]">
              {nights}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-admin-muted-foreground)]">Subtotal</dt>
            <dd className="text-base text-[var(--color-admin-foreground)]">
              {formatCurrencyEUR(nights * Number(nightlyAvg), "en-GB")}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-admin-muted-foreground)]">Total</dt>
            <dd className="text-base font-medium text-[var(--color-admin-foreground)]">
              {formatCurrencyEUR(total, "en-GB")}
            </dd>
          </div>
        </dl>
      </FormSection>

      <FormSection title="Status &amp; payment">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status" htmlFor="status">
            <select
              id="status"
              name="status"
              defaultValue={initial?.status ?? "pending"}
              className={adminInputClass}
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </Field>
          <Field label="Payment provider" htmlFor="payment_provider">
            <select
              id="payment_provider"
              name="payment_provider"
              defaultValue={initial?.payment_provider ?? "external"}
              className={adminInputClass}
            >
              <option value="external">External (cash / bank transfer)</option>
              <option value="viva">Viva Wallet</option>
            </select>
          </Field>
          <Field label="Notes" htmlFor="notes" className="sm:col-span-2">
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
        <Button type="submit" size="md" disabled={pending}>
          {pending
            ? "Saving…"
            : props.mode === "create"
              ? "Create booking"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
