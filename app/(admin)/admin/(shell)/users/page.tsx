import type { Metadata } from "next";
import { format } from "date-fns";
import { el } from "date-fns/locale";
import { ShieldAlert } from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { listAdminUsers } from "@/lib/queries/admin-users";
import { InviteUserDialog } from "@/components/admin/invite-user-dialog";
import {
  DeleteUserButton,
  UserRoleSelect,
} from "@/components/admin/user-row-actions";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.users };
export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const me = await requireAdmin();
  const users = await listAdminUsers();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
            {AD.nav.groupWorkspace}
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight">
            {AD.users.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-admin-muted-foreground)]">
            {AD.users.description}
          </p>
        </div>
        <InviteUserDialog />
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
        <div className="hidden border-b border-[var(--color-admin-border)] px-5 py-3 text-[10px] font-medium uppercase tracking-wider text-[var(--color-admin-muted-foreground)] md:grid md:grid-cols-[2fr_1.5fr_120px_140px_60px] md:gap-4">
          <div>{AD.users.thUser}</div>
          <div>{AD.users.thEmail}</div>
          <div>{AD.users.thRole}</div>
          <div>{AD.users.thLastSignIn}</div>
          <div className="text-right">{AD.users.thActions}</div>
        </div>

        <ul className="divide-y divide-[var(--color-admin-border)]">
          {users.map((u) => {
            const isMe = u.id === me.id;
            return (
              <li
                key={u.id}
                className="grid gap-3 px-5 py-4 md:grid-cols-[2fr_1.5fr_120px_140px_60px] md:items-center md:gap-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-[var(--color-admin-foreground)]">
                    {u.full_name || "—"}
                    {isMe ? (
                      <span className="ml-2 rounded-full bg-[var(--color-admin-muted)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
                        {AD.users.badgeYou}
                      </span>
                    ) : null}
                  </p>
                  {u.phone ? (
                    <p className="truncate text-xs text-[var(--color-admin-muted-foreground)]">
                      {u.phone}
                    </p>
                  ) : null}
                </div>
                <div className="min-w-0 truncate text-sm text-[var(--color-admin-muted-foreground)]">
                  {u.email}
                  {!u.email_confirmed_at ? (
                    <span className="ml-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--color-warning)]">
                      <ShieldAlert className="h-3 w-3" />{" "}
                      {AD.users.emailPending}
                    </span>
                  ) : null}
                </div>
                <div>
                  <UserRoleSelect
                    userId={u.id}
                    role={u.role}
                    disabled={isMe}
                  />
                </div>
                <div className="text-xs text-[var(--color-admin-muted-foreground)]">
                  {u.last_sign_in_at
                    ? format(new Date(u.last_sign_in_at), "d MMM yyyy", {
                        locale: el,
                      })
                    : AD.common.dash}
                </div>
                <div className="flex justify-end">
                  <DeleteUserButton
                    userId={u.id}
                    email={u.email}
                    disabled={isMe}
                  />
                </div>
              </li>
            );
          })}
          {users.length === 0 ? (
            <li className="px-5 py-12 text-center text-sm text-[var(--color-admin-muted-foreground)]">
              {AD.users.empty}
            </li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
