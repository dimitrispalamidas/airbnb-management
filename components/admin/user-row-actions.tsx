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
import { AD, adminRoleLabel } from "@/lib/admin/strings";

const INITIAL: ActionState = { ok: false };

const ERROR_MAP: Record<string, string> = {
  cannot_demote_self: AD.userRowActions.errors.cannot_demote_self,
  cannot_delete_self: AD.userRowActions.errors.cannot_delete_self,
  validation_error: AD.userRowActions.errors.validation_error,
  server_error: AD.userRowActions.errors.server_error,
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
      toast.success(AD.userRowActions.roleUpdated);
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.userRowActions.genericError);
    }
  }, [state]);

  const roles: UserRole[] = ["admin", "staff", "cleaner", "owner"];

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
        {roles.map((r) => (
          <option key={r} value={r}>
            {adminRoleLabel(r)}
          </option>
        ))}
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
      toast.success(AD.userRowActions.userDeleted);
    } else if (state.message) {
      toast.error(ERROR_MAP[state.message] ?? AD.userRowActions.genericError);
    }
  }, [state]);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (
          !confirm(
            AD.userRowActions.deleteConfirm.replace("{email}", email),
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="user_id" value={userId} />
      <button
        type="submit"
        disabled={disabled || pending}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] transition-colors hover:bg-[var(--color-admin-muted)] hover:text-[var(--color-danger)] disabled:opacity-30"
        aria-label={AD.userRowActions.deleteAria.replace("{email}", email)}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}
