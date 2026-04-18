import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-card";
import { LogoutLink } from "@/components/admin/logout-link";

export const metadata: Metadata = { title: "Access denied" };

export default function ForbiddenPage() {
  return (
    <AuthCard
      title="Access denied"
      subtitle="Your account doesn't have permission to view this section."
      footer={<LogoutLink>Sign out</LogoutLink>}
    >
      <p className="text-sm text-[var(--color-admin-muted-foreground)]">
        If you think this is a mistake, contact a workspace administrator.
      </p>
    </AuthCard>
  );
}
