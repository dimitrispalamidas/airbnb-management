import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/auth-card";
import { RecoverForm } from "@/components/admin/recover-form";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.recover };

export default function RecoverPage() {
  return (
    <AuthCard
      title={AD.auth.recoverTitle}
      subtitle={AD.auth.recoverSubtitle}
      footer={
        <Link
          href="/admin/login"
          className="text-[var(--color-admin-accent)] hover:underline"
        >
          {AD.auth.backToSignIn}
        </Link>
      }
    >
      <RecoverForm />
    </AuthCard>
  );
}
