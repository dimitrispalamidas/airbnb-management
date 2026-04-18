"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FormSection,
  adminInputClass,
  adminTextareaClass,
} from "@/components/admin/admin-form";
import {
  createProperty,
  updateProperty,
  type ActionState,
} from "@/app/actions/properties";
import { slugify } from "@/lib/utils";
import type { Property } from "@/lib/supabase/types";

const INITIAL: ActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  validation_error: "Please double-check your inputs.",
  slug_exists: "Slug is already taken.",
  server_error: "Could not save. Try again.",
};

type FormProps =
  | { mode: "create"; property?: undefined }
  | { mode: "edit"; property: Property };

export function PropertyForm(props: FormProps) {
  const action =
    props.mode === "create"
      ? createProperty
      : updateProperty.bind(null, props.property.id);

  const [state, formAction, pending] = useActionState(action, INITIAL);

  const initial = props.mode === "edit" ? props.property : null;
  const [nameEn, setNameEn] = React.useState(initial?.name?.en ?? "");
  const [slug, setSlug] = React.useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(props.mode === "edit");

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success("Saved.");
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? "Something went wrong.");
    }
  }, [state]);

  function handleNameEn(value: string) {
    setNameEn(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title="Basic info"
        description="Bilingual content for the public site."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name (Greek)" htmlFor="name_el">
            <input
              id="name_el"
              name="name_el"
              required
              defaultValue={initial?.name?.el ?? ""}
              maxLength={200}
              className={adminInputClass}
            />
          </Field>
          <Field label="Name (English)" htmlFor="name_en">
            <input
              id="name_en"
              name="name_en"
              required
              value={nameEn}
              onChange={(e) => handleNameEn(e.target.value)}
              maxLength={200}
              className={adminInputClass}
            />
          </Field>

          <Field
            label="Slug"
            htmlFor="slug"
            hint="Lowercase letters, numbers, hyphens. Used in the URL."
          >
            <input
              id="slug"
              name="slug"
              required
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugTouched(true);
              }}
              pattern="[a-z0-9\-]+"
              maxLength={80}
              className={adminInputClass + " font-mono"}
            />
          </Field>
          <Field label="Status" htmlFor="status">
            <select
              id="status"
              name="status"
              defaultValue={initial?.status ?? "draft"}
              className={adminInputClass}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </Field>

          <Field label="Short description (Greek)" htmlFor="short_description_el" className="sm:col-span-2">
            <textarea
              id="short_description_el"
              name="short_description_el"
              required
              defaultValue={initial?.short_description?.el ?? ""}
              maxLength={400}
              className={adminTextareaClass + " min-h-20"}
            />
          </Field>
          <Field label="Short description (English)" htmlFor="short_description_en" className="sm:col-span-2">
            <textarea
              id="short_description_en"
              name="short_description_en"
              required
              defaultValue={initial?.short_description?.en ?? ""}
              maxLength={400}
              className={adminTextareaClass + " min-h-20"}
            />
          </Field>

          <Field label="Description (Greek)" htmlFor="description_el" className="sm:col-span-2">
            <textarea
              id="description_el"
              name="description_el"
              required
              defaultValue={initial?.description?.el ?? ""}
              maxLength={8000}
              className={adminTextareaClass + " min-h-40"}
            />
          </Field>
          <Field label="Description (English)" htmlFor="description_en" className="sm:col-span-2">
            <textarea
              id="description_en"
              name="description_en"
              required
              defaultValue={initial?.description?.en ?? ""}
              maxLength={8000}
              className={adminTextareaClass + " min-h-40"}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Location" description="Used for maps and SEO.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City" htmlFor="city">
            <input
              id="city"
              name="city"
              required
              defaultValue={initial?.city ?? ""}
              maxLength={80}
              className={adminInputClass}
            />
          </Field>
          <Field label="Area / neighborhood" htmlFor="area">
            <input
              id="area"
              name="area"
              defaultValue={initial?.area ?? ""}
              maxLength={80}
              className={adminInputClass}
            />
          </Field>
          <Field label="Address" htmlFor="address" className="sm:col-span-2">
            <input
              id="address"
              name="address"
              defaultValue={initial?.address ?? ""}
              maxLength={200}
              className={adminInputClass}
            />
          </Field>
          <Field label="Latitude" htmlFor="lat">
            <input
              id="lat"
              name="lat"
              type="number"
              step="any"
              defaultValue={initial?.lat ?? ""}
              className={adminInputClass}
            />
          </Field>
          <Field label="Longitude" htmlFor="lng">
            <input
              id="lng"
              name="lng"
              type="number"
              step="any"
              defaultValue={initial?.lng ?? ""}
              className={adminInputClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Capacity">
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Bedrooms" htmlFor="bedrooms">
            <input
              id="bedrooms"
              name="bedrooms"
              type="number"
              min="0"
              max="20"
              required
              defaultValue={initial?.bedrooms ?? 1}
              className={adminInputClass}
            />
          </Field>
          <Field label="Beds" htmlFor="beds">
            <input
              id="beds"
              name="beds"
              type="number"
              min="0"
              max="40"
              required
              defaultValue={initial?.beds ?? 1}
              className={adminInputClass}
            />
          </Field>
          <Field label="Bathrooms" htmlFor="bathrooms">
            <input
              id="bathrooms"
              name="bathrooms"
              type="number"
              min="0"
              max="20"
              required
              defaultValue={initial?.bathrooms ?? 1}
              className={adminInputClass}
            />
          </Field>
          <Field label="Max guests" htmlFor="max_guests">
            <input
              id="max_guests"
              name="max_guests"
              type="number"
              min="1"
              max="40"
              required
              defaultValue={initial?.max_guests ?? 2}
              className={adminInputClass}
            />
          </Field>
          <Field label="Size (sqm)" htmlFor="size_sqm">
            <input
              id="size_sqm"
              name="size_sqm"
              type="number"
              min="0"
              max="2000"
              defaultValue={initial?.size_sqm ?? ""}
              className={adminInputClass}
            />
          </Field>
          <Field label="Min nights" htmlFor="min_nights">
            <input
              id="min_nights"
              name="min_nights"
              type="number"
              min="1"
              max="30"
              required
              defaultValue={initial?.min_nights ?? 2}
              className={adminInputClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Pricing" description="Base nightly rate; overrides via pricing rules.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Base nightly price (EUR)" htmlFor="base_price_eur">
            <input
              id="base_price_eur"
              name="base_price_eur"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={initial?.base_price_eur ?? 0}
              className={adminInputClass}
            />
          </Field>
          <Field label="Cleaning fee (EUR)" htmlFor="cleaning_fee_eur">
            <input
              id="cleaning_fee_eur"
              name="cleaning_fee_eur"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={initial?.cleaning_fee_eur ?? 0}
              className={adminInputClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="OTA listings" description="Optional links to your live listings.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Airbnb URL" htmlFor="airbnb_listing_url">
            <input
              id="airbnb_listing_url"
              name="airbnb_listing_url"
              type="url"
              defaultValue={initial?.airbnb_listing_url ?? ""}
              maxLength={500}
              className={adminInputClass}
            />
          </Field>
          <Field label="Booking.com URL" htmlFor="booking_listing_url">
            <input
              id="booking_listing_url"
              name="booking_listing_url"
              type="url"
              defaultValue={initial?.booking_listing_url ?? ""}
              maxLength={500}
              className={adminInputClass}
            />
          </Field>
        </div>
      </FormSection>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-[var(--color-admin-border)] bg-[var(--color-admin-bg)]/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <Button type="submit" size="md" disabled={pending}>
          {pending
            ? "Saving…"
            : props.mode === "create"
              ? "Create property"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
