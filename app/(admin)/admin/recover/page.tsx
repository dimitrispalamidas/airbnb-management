import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/auth-card";
import { RecoverForm } from "@/components/admin/recover-form";

export const metadata: Metadata = { title: "Recover password" };

export default function RecoverPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="We'll email you a link to set a new one."
      footer={
        <Link
          href="/admin/login"
          className="text-[var(--color-admin-accent)] hover:underline"
        >
          Back to sign in
        </Link>
      }
    >
      <RecoverForm />
    </AuthCard>
  );
}
