"use client";

import * as React from "react";
import { useActionState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  submitInquiry,
  type InquiryState,
} from "@/app/actions/inquiry";

const INITIAL: InquiryState = { ok: false };

export function ContactForm({ propertyId }: { propertyId?: string }) {
  const t = useTranslations("contact.form");
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(submitInquiry, INITIAL);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (!state || state === INITIAL) return;
    if (state.ok) {
      toast.success(t("success"));
      formRef.current?.reset();
    } else if (state.message === "rate_limited") {
      toast.error(tErrors("rateLimit"));
    } else if (state.message === "server_error") {
      toast.error(tErrors("generic"));
    } else if (state.message === "validation_error") {
      toast.error(t("error"));
    }
  }, [state, t, tErrors]);

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {propertyId ? (
        <input type="hidden" name="property_id" value={propertyId} />
      ) : null}
      <input
        type="text"
        name="hp"
        tabIndex={-1}
        autoComplete="off"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">{t("name")} *</Label>
          <Input
            id="contact-name"
            name="name"
            required
            minLength={2}
            maxLength={120}
            aria-invalid={state.errors?.name ? true : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">{t("email")} *</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={160}
            aria-invalid={state.errors?.email ? true : undefined}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-phone">{t("phone")}</Label>
        <Input
          id="contact-phone"
          name="phone"
          type="tel"
          maxLength={40}
          inputMode="tel"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">{t("message")} *</Label>
        <Textarea
          id="contact-message"
          name="message"
          required
          placeholder={t("messagePlaceholder")}
          minLength={10}
          maxLength={2000}
          rows={6}
          aria-invalid={state.errors?.message ? true : undefined}
        />
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "…" : t("submit")}
      </Button>
    </form>
  );
}
