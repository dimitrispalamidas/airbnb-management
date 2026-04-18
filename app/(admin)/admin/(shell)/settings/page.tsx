import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/admin/profile-form";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { DisableMfaButton } from "@/components/admin/disable-mfa-form";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
          Account
        </p>
        <h1 className="mt-2 font-serif text-3xl tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-[var(--color-admin-muted-foreground)]">
          Update your personal info, password, and security settings.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Profile" description="How your name appears in the app.">
          <ProfileForm
            email={user.email}
            fullName={user.profile.full_name}
            phone={user.profile.phone}
          />
        </Section>

        <Section
          title="Change password"
          description="Use a strong, unique password (at least 8 characters)."
        >
          <ChangePasswordForm />
        </Section>

        <Section
          title="Two-factor authentication"
          description="Adds a one-time code from your authenticator app at sign-in."
        >
          {user.hasMfa ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success)]/10 px-3 py-2 text-sm text-[var(--color-success)]">
                <ShieldCheck className="h-4 w-4" />
                Enabled — your account is protected with TOTP.
              </div>
              <div className="flex justify-end">
                <DisableMfaButton />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-[var(--color-admin-muted-foreground)]">
                You haven&apos;t enabled 2FA yet. Strongly recommended for all
                admins.
              </p>
              <div className="flex justify-end">
                <Button asChild size="sm">
                  <Link href="/admin/2fa/setup">Enable 2FA</Link>
                </Button>
              </div>
            </div>
          )}
        </Section>

        <Section
          title="Role"
          description="Your current role in this workspace."
        >
          <div className="flex items-center justify-between rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-4 py-3 text-sm">
            <span className="text-[var(--color-admin-muted-foreground)]">
              Current role
            </span>
            <span className="rounded-full bg-[var(--color-admin-accent)]/15 px-3 py-0.5 text-xs uppercase tracking-wider text-[var(--color-admin-accent)]">
              {user.profile.role}
            </span>
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-6">
      <header className="mb-5">
        <h2 className="font-serif text-lg tracking-tight">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm text-[var(--color-admin-muted-foreground)]">
            {description}
          </p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
