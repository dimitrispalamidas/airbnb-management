"use client";

import * as React from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, adminInputClass, adminTextareaClass } from "@/components/admin/admin-form";
import { blockDates, type BlockActionState } from "@/app/actions/availability";
import type { LocalizedText } from "@/lib/supabase/types";
import { AD } from "@/lib/admin/strings";

type Property = {
  id: string;
  name: LocalizedText;
};

const INITIAL: BlockActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  end_before_start: AD.block.errorEndBeforeStart,
  invalid: AD.block.errorGeneric,
  server_error: AD.block.errorGeneric,
};

export function BlockDatesDialog({ properties }: { properties: Property[] }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [state, formAction, pending] = useActionState(blockDates, INITIAL);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.block.success);
      setOpen(false);
      router.refresh();
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.block.errorGeneric);
    }
  }, [state, router]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Lock className="h-4 w-4" />
          {AD.calendar.blockDates}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{AD.block.dialogTitle}</DialogTitle>
          <DialogDescription>{AD.block.dialogDescription}</DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <Field label={AD.block.propertyLabel} htmlFor="property_id">
            <select
              id="property_id"
              name="property_id"
              required
              defaultValue={properties[0]?.id ?? ""}
              className={adminInputClass}
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name?.el ?? p.name?.en ?? p.id}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={AD.block.startLabel} htmlFor="start_date">
              <input
                id="start_date"
                name="start_date"
                type="date"
                required
                className={adminInputClass}
              />
            </Field>
            <Field label={AD.block.endLabel} htmlFor="end_date">
              <input
                id="end_date"
                name="end_date"
                type="date"
                required
                className={adminInputClass}
              />
            </Field>
          </div>

          <Field label={AD.block.reasonLabel} htmlFor="reason">
            <textarea
              id="reason"
              name="reason"
              rows={2}
              placeholder={AD.block.reasonPlaceholder}
              className={adminTextareaClass}
            />
          </Field>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              {AD.block.cancel}
            </Button>
            <Button type="submit" size="sm" variant="cta" disabled={pending}>
              {pending ? AD.block.submitting : AD.block.submit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
