"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useActionState } from "react";
import { toast } from "sonner";
import { UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { inviteUser, type ActionState } from "@/app/actions/users";
import { AD, adminRoleLabel } from "@/lib/admin/strings";
import type { UserRole } from "@/lib/supabase/types";

const INITIAL: ActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  validation_error: AD.inviteUser.errors.validation_error,
  already_exists: AD.inviteUser.errors.already_exists,
  server_error: AD.inviteUser.errors.server_error,
};

export function InviteUserDialog() {
  const [open, setOpen] = React.useState(false);
  const [state, formAction, pending] = useActionState(inviteUser, INITIAL);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success(AD.inviteUser.success);
      formRef.current?.reset();
      const id = setTimeout(() => setOpen(false), 0);
      return () => clearTimeout(id);
    }
    if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.inviteUser.genericError);
    }
  }, [state]);

  const roles: UserRole[] = ["admin", "staff", "cleaner", "owner"];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button size="sm">
          <UserPlus className="h-4 w-4" />
          {AD.inviteUser.trigger}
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
              {AD.inviteUser.title}
            </Dialog.Title>
            <Dialog.Close
              aria-label={AD.common.close}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[var(--color-admin-muted)]"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <p className="mt-1 text-sm text-[var(--color-admin-muted-foreground)]">
            {AD.inviteUser.subtitle}
          </p>

          <form ref={formRef} action={formAction} className="mt-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="invite-name">{AD.inviteUser.fullName}</Label>
              <Input
                id="invite-name"
                name="full_name"
                required
                minLength={2}
                maxLength={120}
                className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invite-email">{AD.inviteUser.email}</Label>
              <Input
                id="invite-email"
                name="email"
                type="email"
                required
                maxLength={160}
                className="border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invite-role">{AD.inviteUser.role}</Label>
              <select
                id="invite-role"
                name="role"
                defaultValue="staff"
                className="flex h-11 w-full rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-3 text-sm text-[var(--color-admin-foreground)]"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {adminRoleLabel(r)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="sm">
                  {AD.common.cancel}
                </Button>
              </Dialog.Close>
              <Button type="submit" size="sm" disabled={pending}>
                {pending ? AD.inviteUser.sending : AD.inviteUser.submit}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
