import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-card";
import { LogoutLink } from "@/components/admin/logout-link";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.forbidden };

export default function ForbiddenPage() {
  return (
    <AuthCard
      title={AD.auth.forbiddenTitle}
      subtitle={AD.auth.forbiddenSubtitle}
      footer={<LogoutLink>{AD.userMenu.signOut}</LogoutLink>}
    >
      <p className="text-sm text-[var(--color-admin-muted-foreground)]">
        {AD.auth.forbiddenHint}
      </p>
    </AuthCard>
  );
}
