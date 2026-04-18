"use client";

import * as React from "react";
import { useActionState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import {
  deleteUser,
  updateUserRole,
  type ActionState,
} from "@/app/actions/users";
import type { UserRole } from "@/lib/supabase/types";

const INITIAL: ActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  cannot_demote_self: "You can't demote yourself.",
  cannot_delete_self: "You can't delete yourself.",
  validation_error: "Invalid input.",
  server_error: "Action failed. Try again.",
};

export function UserRoleSelect({
  userId,
  role,
  disabled,
}: {
  userId: string;
  role: UserRole;
  disabled: boolean;
}) {
  const [state, formAction, pending] = useActionState(updateUserRole, INITIAL);
  const formRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success("Role updated.");
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? "Something went wrong.");
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="inline-flex">
      <input type="hidden" name="user_id" value={userId} />
      <select
        name="role"
        defaultValue={role}
        disabled={disabled || pending}
        onChange={(e) => {
          if (e.currentTarget.value !== role) formRef.current?.requestSubmit();
        }}
        className="h-8 rounded-md border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-2 text-xs text-[var(--color-admin-foreground)] disabled:opacity-50"
      >
        <option value="admin">Admin</option>
        <option value="staff">Staff</option>
        <option value="cleaner">Cleaner</option>
      </select>
    </form>
  );
}

export function DeleteUserButton({
  userId,
  email,
  disabled,
}: {
  userId: string;
  email: string;
  disabled: boolean;
}) {
  const [state, formAction, pending] = useActionState(deleteUser, INITIAL);

  React.useEffect(() => {
    if (state === INITIAL) return;
    if (state.ok) {
      toast.success("User deleted.");
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? "Something went wrong.");
    }
  }, [state]);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm(`Delete ${email}? This cannot be undone.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="user_id" value={userId} />
      <button
        type="submit"
        disabled={disabled || pending}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] transition-colors hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-danger)] disabled:opacity-30"
        aria-label={`Delete ${email}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}
