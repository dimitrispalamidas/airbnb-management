import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthCard } from "@/components/admin/auth-card";
import { MfaChallengeForm } from "@/components/admin/mfa-challenge-form";
import { LogoutLink } from "@/components/admin/logout-link";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.mfaChallenge };

export default async function MfaChallengePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const totp = factors?.totp?.[0];
  if (!totp) redirect("/admin/2fa/setup");

  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aalData?.currentLevel === "aal2") {
    redirect(next || "/admin/dashboard");
  }

  return (
    <AuthCard
      title={AD.auth.mfaChallengeCardTitle}
      subtitle={AD.auth.mfaChallengeCardSubtitle}
      footer={<LogoutLink>{AD.userMenu.signOut}</LogoutLink>}
    >
      <MfaChallengeForm next={next} />
    </AuthCard>
  );
}
