"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useActionState } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  adminInputClass,
  adminTextareaClass,
} from "@/components/admin/admin-form";
import {
  createCleaningTask,
  type ActionState,
} from "@/app/actions/cleaning-tasks";
import type { Assignee, TaskPropertyRef } from "@/lib/queries/admin-tasks";
import { AD, adminRoleLabel } from "@/lib/admin/strings";

const INITIAL: ActionState = { ok: false };

export function NewTaskDialog({
  properties,
  assignees,
}: {
  properties: TaskPropertyRef[];
  assignees: Assignee[];
}) {
  const [open, setOpen] = React.useState(false);
  const [state, formAction, pending] = useActionState(
    createCleaningTask,
    INITIAL,
  );
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.newTaskDialog.success);
      formRef.current?.reset();
      const id = setTimeout(() => setOpen(false), 0);
      return () => clearTimeout(id);
    }
    if (state.message) toast.error(AD.newTaskDialog.createFailed);
  }, [state]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4" />
          {AD.newTaskDialog.trigger}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-6 shadow-2xl"
          aria-describedby={undefined}
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-serif text-xl">
              {AD.newTaskDialog.title}
            </Dialog.Title>
            <Dialog.Close
              aria-label={AD.common.close}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[var(--color-admin-muted)]"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <form
            ref={formRef}
            action={formAction}
            className="mt-5 space-y-4"
          >
            <Field label={AD.newTaskDialog.property} htmlFor="property_id">
              <select
                id="property_id"
                name="property_id"
                required
                className={adminInputClass}
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name?.en ?? p.name?.el ?? p.id}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={AD.newTaskDialog.scheduledDate} htmlFor="scheduled_date">
              <input
                id="scheduled_date"
                name="scheduled_date"
                type="date"
                required
                className={adminInputClass}
              />
            </Field>
            <Field
              label={AD.newTaskDialog.assigneeOptional}
              htmlFor="assigned_to"
            >
              <select
                id="assigned_to"
                name="assigned_to"
                defaultValue=""
                className={adminInputClass}
              >
                <option value="">{AD.newTaskDialog.unassigned}</option>
                {assignees.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.full_name} · {adminRoleLabel(a.role)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={AD.newTaskDialog.notesOptional} htmlFor="notes">
              <textarea
                id="notes"
                name="notes"
                maxLength={1000}
                className={adminTextareaClass}
              />
            </Field>

            <div className="flex justify-end gap-2 pt-2">
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="sm">
                  {AD.newTaskDialog.cancel}
                </Button>
              </Dialog.Close>
              <Button type="submit" size="sm" disabled={pending}>
                {pending ? AD.newTaskDialog.creating : AD.newTaskDialog.submit}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
