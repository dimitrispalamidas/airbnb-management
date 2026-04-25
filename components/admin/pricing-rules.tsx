"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { el } from "date-fns/locale";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  adminInputClass,
} from "@/components/admin/admin-form";
import { formatCurrencyEUR } from "@/lib/utils";
import {
  addPricingRule,
  deletePricingRule,
  type ActionState,
} from "@/app/actions/properties";
import type { PricingRule } from "@/lib/supabase/types";
import { AD } from "@/lib/admin/strings";

const INITIAL: ActionState = { ok: false };

export function PricingRulesEditor({
  propertyId,
  rules,
}: {
  propertyId: string;
  rules: PricingRule[];
}) {
  const [state, formAction, pending] = useActionState(addPricingRule, INITIAL);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.pricingRules.added);
      formRef.current?.reset();
    } else if (state.message === "validation_error") {
      toast.error(AD.pricingRules.checkDates);
    } else if (state.message) {
      toast.error(AD.pricingRules.saveFailed);
    }
  }, [state]);

  return (
    <div className="space-y-5">
      <form
        ref={formRef}
        action={formAction}
        className="grid gap-3 sm:grid-cols-5"
      >
        <input type="hidden" name="property_id" value={propertyId} />
        <Field label={AD.pricingRules.startDate} htmlFor="start_date">
          <input
            id="start_date"
            name="start_date"
            type="date"
            required
            className={adminInputClass}
          />
        </Field>
        <Field label={AD.pricingRules.endDate} htmlFor="end_date">
          <input
            id="end_date"
            name="end_date"
            type="date"
            required
            className={adminInputClass}
          />
        </Field>
        <Field label={AD.pricingRules.perNight} htmlFor="nightly_price_eur">
          <input
            id="nightly_price_eur"
            name="nightly_price_eur"
            type="number"
            min="0"
            step="0.01"
            required
            className={adminInputClass}
          />
        </Field>
        <Field label={AD.pricingRules.minNights} htmlFor="min_nights">
          <input
            id="min_nights"
            name="min_nights"
            type="number"
            min="1"
            max="30"
            placeholder={AD.common.dash}
            className={adminInputClass}
          />
        </Field>
        <div className="flex items-end">
          <Button type="submit" size="default" className="w-full" disabled={pending}>
            {pending ? AD.pricingRules.adding : AD.pricingRules.addRule}
          </Button>
        </div>
      </form>

      {rules.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[var(--color-admin-border)] px-4 py-6 text-center text-sm text-[var(--color-admin-muted-foreground)]">
          {AD.pricingRules.empty}
        </p>
      ) : (
        <ul className="divide-y divide-[var(--color-admin-border)] rounded-lg border border-[var(--color-admin-border)]">
          {rules.map((rule) => (
            <li
              key={rule.id}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <div>
                <p className="text-[var(--color-admin-foreground)]">
                  {format(new Date(rule.start_date), "d MMM yyyy", {
                    locale: el,
                  })}{" "}
                  →{" "}
                  {format(new Date(rule.end_date), "d MMM yyyy", {
                    locale: el,
                  })}
                </p>
                <p className="text-xs text-[var(--color-admin-muted-foreground)]">
                  {formatCurrencyEUR(Number(rule.nightly_price_eur), "el-GR")}
                  {AD.pricingRules.perNightSuffix}
                  {rule.min_nights
                    ? ` · ${AD.pricingRules.minNightsSuffix.replace("{n}", String(rule.min_nights))}`
                    : ""}
                </p>
              </div>
              <form action={deletePricingRule}>
                <input type="hidden" name="id" value={rule.id} />
                <input type="hidden" name="property_id" value={propertyId} />
                <button
                  type="submit"
                  aria-label={AD.pricingRules.deleteRule}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-danger)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
