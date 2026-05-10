import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/auth-card";
import { LoginForm } from "@/components/admin/login-form";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.login };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <AuthCard
      title={AD.auth.welcomeBack}
      subtitle={AD.auth.signInSubtitle}
      footer={
        <div className="space-y-4">
          <span>{AD.auth.inviteOnly}</span>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href="/el/booking/properties"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border/70 px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
            >
              ← Πίσω στα Καταλύματα
            </Link>
            <Link
              href="/el"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border/70 px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
            >
              ← Πίσω στην Αρχική
            </Link>
          </div>
        </div>
      }
    >
      <LoginForm next={next} />
    </AuthCard>
  );
}
