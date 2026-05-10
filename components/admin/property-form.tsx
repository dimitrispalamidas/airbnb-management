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
import { AD } from "@/lib/admin/strings";

const INITIAL: ActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  validation_error: AD.propertyForm.errors.validation_error,
  slug_exists: AD.propertyForm.errors.slug_exists,
  server_error: AD.propertyForm.errors.server_error,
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
      toast.success(AD.propertyForm.saved);
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.propertyForm.errors.generic);
    }
  }, [state]);

  function handleNameEn(value: string) {
    setNameEn(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormSection
        title={AD.propertyForm.basicTitle}
        description={AD.propertyForm.basicDesc}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={AD.propertyForm.nameEl} htmlFor="name_el">
            <input
              id="name_el"
              name="name_el"
              required
              defaultValue={initial?.name?.el ?? ""}
              maxLength={200}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.propertyForm.nameEn} htmlFor="name_en">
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
            label={AD.propertyForm.slug}
            htmlFor="slug"
            hint={AD.propertyForm.slugHint}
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
          <Field label={AD.propertyForm.status} htmlFor="status">
            <select
              id="status"
              name="status"
              defaultValue={initial?.status ?? "draft"}
              className={adminInputClass}
            >
              <option value="draft">{AD.propertyForm.statusDraft}</option>
              <option value="active">{AD.propertyForm.statusActive}</option>
              <option value="paused">{AD.propertyForm.statusPaused}</option>
            </select>
          </Field>

          <Field label={AD.propertyForm.shortEl} htmlFor="short_description_el" className="sm:col-span-2">
            <textarea
              id="short_description_el"
              name="short_description_el"
              required
              defaultValue={initial?.short_description?.el ?? ""}
              maxLength={400}
              className={adminTextareaClass + " min-h-20"}
            />
          </Field>
          <Field label={AD.propertyForm.shortEn} htmlFor="short_description_en" className="sm:col-span-2">
            <textarea
              id="short_description_en"
              name="short_description_en"
              required
              defaultValue={initial?.short_description?.en ?? ""}
              maxLength={400}
              className={adminTextareaClass + " min-h-20"}
            />
          </Field>

          <Field label={AD.propertyForm.descEl} htmlFor="description_el" className="sm:col-span-2">
            <textarea
              id="description_el"
              name="description_el"
              required
              defaultValue={initial?.description?.el ?? ""}
              maxLength={8000}
              className={adminTextareaClass + " min-h-40"}
            />
          </Field>
          <Field label={AD.propertyForm.descEn} htmlFor="description_en" className="sm:col-span-2">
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

      <FormSection title={AD.propertyForm.sectionsTitle} description={AD.propertyForm.sectionsDesc}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={AD.propertyForm.spaceEl} htmlFor="space_el" className="sm:col-span-2">
            <textarea id="space_el" name="space_el" defaultValue={initial?.space?.el ?? ""} maxLength={8000} className={adminTextareaClass + " min-h-32"} />
          </Field>
          <Field label={AD.propertyForm.spaceEn} htmlFor="space_en" className="sm:col-span-2">
            <textarea id="space_en" name="space_en" defaultValue={initial?.space?.en ?? ""} maxLength={8000} className={adminTextareaClass + " min-h-32"} />
          </Field>
          <Field label={AD.propertyForm.neighborhoodEl} htmlFor="neighborhood_overview_el">
            <textarea id="neighborhood_overview_el" name="neighborhood_overview_el" defaultValue={initial?.neighborhood_overview?.el ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-24"} />
          </Field>
          <Field label={AD.propertyForm.neighborhoodEn} htmlFor="neighborhood_overview_en">
            <textarea id="neighborhood_overview_en" name="neighborhood_overview_en" defaultValue={initial?.neighborhood_overview?.en ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-24"} />
          </Field>
          <Field label={AD.propertyForm.gettingAroundEl} htmlFor="getting_around_el">
            <textarea id="getting_around_el" name="getting_around_el" defaultValue={initial?.getting_around?.el ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-24"} />
          </Field>
          <Field label={AD.propertyForm.gettingAroundEn} htmlFor="getting_around_en">
            <textarea id="getting_around_en" name="getting_around_en" defaultValue={initial?.getting_around?.en ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-24"} />
          </Field>
          <Field label={AD.propertyForm.guestAccessEl} htmlFor="guest_access_el">
            <textarea id="guest_access_el" name="guest_access_el" defaultValue={initial?.guest_access?.el ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-20"} />
          </Field>
          <Field label={AD.propertyForm.guestAccessEn} htmlFor="guest_access_en">
            <textarea id="guest_access_en" name="guest_access_en" defaultValue={initial?.guest_access?.en ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-20"} />
          </Field>
          <Field label={AD.propertyForm.guestInteractionEl} htmlFor="guest_interaction_el">
            <textarea id="guest_interaction_el" name="guest_interaction_el" defaultValue={initial?.guest_interaction?.el ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-20"} />
          </Field>
          <Field label={AD.propertyForm.guestInteractionEn} htmlFor="guest_interaction_en">
            <textarea id="guest_interaction_en" name="guest_interaction_en" defaultValue={initial?.guest_interaction?.en ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-20"} />
          </Field>
          <Field label={AD.propertyForm.otherNotesEl} htmlFor="other_notes_el">
            <textarea id="other_notes_el" name="other_notes_el" defaultValue={initial?.other_notes?.el ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-20"} />
          </Field>
          <Field label={AD.propertyForm.otherNotesEn} htmlFor="other_notes_en">
            <textarea id="other_notes_en" name="other_notes_en" defaultValue={initial?.other_notes?.en ?? ""} maxLength={2000} className={adminTextareaClass + " min-h-20"} />
          </Field>
        </div>
      </FormSection>

      <FormSection title={AD.propertyForm.locationTitle} description={AD.propertyForm.locationDesc}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={AD.propertyForm.city} htmlFor="city">
            <input
              id="city"
              name="city"
              required
              defaultValue={initial?.city ?? ""}
              maxLength={80}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.propertyForm.area} htmlFor="area">
            <input
              id="area"
              name="area"
              defaultValue={initial?.area ?? ""}
              maxLength={80}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.propertyForm.address} htmlFor="address" className="sm:col-span-2">
            <input
              id="address"
              name="address"
              defaultValue={initial?.address ?? ""}
              maxLength={200}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.propertyForm.lat} htmlFor="lat">
            <input
              id="lat"
              name="lat"
              type="number"
              step="any"
              defaultValue={initial?.lat ?? ""}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.propertyForm.lng} htmlFor="lng">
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

      <FormSection title={AD.propertyForm.capacityTitle}>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label={AD.propertyForm.bedrooms} htmlFor="bedrooms">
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
          <Field label={AD.propertyForm.beds} htmlFor="beds">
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
          <Field label={AD.propertyForm.bathrooms} htmlFor="bathrooms">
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
          <Field label={AD.propertyForm.maxGuests} htmlFor="max_guests">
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
          <Field label={AD.propertyForm.sizeSqm} htmlFor="size_sqm">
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
          <Field label={AD.propertyForm.minNights} htmlFor="min_nights">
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

      <FormSection title={AD.propertyForm.pricingTitle} description={AD.propertyForm.pricingDesc}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={AD.propertyForm.basePrice} htmlFor="base_price_eur">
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
          <Field label={AD.propertyForm.cleaningFee} htmlFor="cleaning_fee_eur">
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
          <Field label={AD.propertyForm.guestsIncluded} htmlFor="guests_included">
            <input id="guests_included" name="guests_included" type="number" min="1" max="40" defaultValue={initial?.guests_included ?? ""} className={adminInputClass} />
          </Field>
          <Field label={AD.propertyForm.extraPersonPrice} htmlFor="extra_person_price_eur">
            <input id="extra_person_price_eur" name="extra_person_price_eur" type="number" min="0" step="0.01" defaultValue={initial?.extra_person_price_eur ?? ""} className={adminInputClass} />
          </Field>
          <Field label={AD.propertyForm.petFee} htmlFor="pet_fee_eur">
            <input id="pet_fee_eur" name="pet_fee_eur" type="number" min="0" step="0.01" defaultValue={initial?.pet_fee_eur ?? ""} className={adminInputClass} />
          </Field>
          <Field label={AD.propertyForm.lodgingTax} htmlFor="lodging_tax_pct">
            <input id="lodging_tax_pct" name="lodging_tax_pct" type="number" min="0" max="100" step="0.01" defaultValue={initial?.lodging_tax_pct ?? ""} className={adminInputClass} />
          </Field>
          <Field label={AD.propertyForm.discount7day} htmlFor="discount_7_day_pct">
            <input id="discount_7_day_pct" name="discount_7_day_pct" type="number" min="0" max="100" defaultValue={initial?.discount_7_day_pct ?? ""} className={adminInputClass} />
          </Field>
          <Field label={AD.propertyForm.discount28day} htmlFor="discount_28_day_pct">
            <input id="discount_28_day_pct" name="discount_28_day_pct" type="number" min="0" max="100" defaultValue={initial?.discount_28_day_pct ?? ""} className={adminInputClass} />
          </Field>
          <Field label={AD.propertyForm.cancellationPolicy} htmlFor="cancellation_policy">
            <select id="cancellation_policy" name="cancellation_policy" defaultValue={initial?.cancellation_policy ?? ""} className={adminInputClass}>
              <option value="">—</option>
              <option value="flexible">Flexible</option>
              <option value="moderate">Moderate</option>
              <option value="strict">Strict</option>
            </select>
          </Field>
          <Field label={AD.propertyForm.checkinType} htmlFor="checkin_type">
            <select id="checkin_type" name="checkin_type" defaultValue={initial?.checkin_type ?? ""} className={adminInputClass}>
              <option value="">—</option>
              <option value="lockbox">Lockbox</option>
              <option value="smart_lock">Smart lock</option>
              <option value="host">Host meets guest</option>
              <option value="building_staff">Building staff</option>
            </select>
          </Field>
        </div>
      </FormSection>

      <FormSection title={AD.propertyForm.otaTitle} description={AD.propertyForm.otaDesc}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={AD.propertyForm.airbnbUrl} htmlFor="airbnb_listing_url">
            <input
              id="airbnb_listing_url"
              name="airbnb_listing_url"
              type="url"
              defaultValue={initial?.airbnb_listing_url ?? ""}
              maxLength={500}
              className={adminInputClass}
            />
          </Field>
          <Field label={AD.propertyForm.bookingUrl} htmlFor="booking_listing_url">
            <input
              id="booking_listing_url"
              name="booking_listing_url"
              type="url"
              defaultValue={initial?.booking_listing_url ?? ""}
              maxLength={500}
              className={adminInputClass}
            />
          </Field>
          <Field label="Beds24 Room ID" htmlFor="beds24_room_id" hint="API V2 roomId for direct sync">
            <input
              id="beds24_room_id"
              name="beds24_room_id"
              defaultValue={initial?.beds24_room_id ?? ""}
              maxLength={50}
              className={adminInputClass}
            />
          </Field>
          <Field label="Beds24 Property ID" htmlFor="beds24_property_id">
            <input
              id="beds24_property_id"
              name="beds24_property_id"
              defaultValue={initial?.beds24_property_id ?? ""}
              maxLength={50}
              className={adminInputClass}
            />
          </Field>
        </div>
      </FormSection>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-[var(--color-admin-border)] bg-[var(--color-admin-bg)]/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <Button type="submit" size="default" disabled={pending}>
          {pending
            ? AD.common.saving
            : props.mode === "create"
              ? AD.propertyForm.createProperty
              : AD.propertyForm.saveChanges}
        </Button>
      </div>
    </form>
  );
}
