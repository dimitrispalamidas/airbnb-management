import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/admin/profile-form";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { DisableMfaButton } from "@/components/admin/disable-mfa-form";
import { AD, adminRoleLabel } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.settings };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
          {AD.kickers.account}
        </p>
        <h1 className="mt-2 font-serif text-3xl tracking-tight">
          {AD.settings.title}
        </h1>
        <p className="mt-1 text-sm text-[var(--color-admin-muted-foreground)]">
          {AD.settings.subtitle}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section
          title={AD.settings.profileTitle}
          description={AD.settings.profileDesc}
        >
          <ProfileForm
            email={user.email}
            fullName={user.profile.full_name}
            phone={user.profile.phone}
          />
        </Section>

        <Section
          title={AD.settings.passwordTitle}
          description={AD.settings.passwordDesc}
        >
          <ChangePasswordForm />
        </Section>

        <Section
          title={AD.settings.mfaTitle}
          description={AD.settings.mfaDesc}
        >
          {user.hasMfa ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 rounded-lg border border-[var(--color-success)]/30 bg-[var(--color-success)]/10 px-3 py-2 text-sm text-[var(--color-success)]">
                <ShieldCheck className="h-4 w-4" />
                {AD.settingsPage.mfaEnabledBanner}
              </div>
              <div className="flex justify-end">
                <DisableMfaButton />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-[var(--color-admin-muted-foreground)]">
                {AD.settingsPage.mfaDisabledHint}
              </p>
              <div className="flex justify-end">
                <Button asChild size="sm">
                  <Link href="/admin/2fa/setup">
                    {AD.settingsPage.enable2faLink}
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </Section>

        <Section
          title={AD.settings.roleTitle}
          description={AD.settings.roleDesc}
        >
          <div className="flex items-center justify-between rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-4 py-3 text-sm">
            <span className="text-[var(--color-admin-muted-foreground)]">
              {AD.settings.currentRole}
            </span>
            <span className="rounded-full bg-[var(--color-admin-accent)]/15 px-3 py-0.5 text-xs uppercase tracking-wider text-[var(--color-admin-accent)]">
              {adminRoleLabel(user.profile.role)}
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
