import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthCard } from "@/components/admin/auth-card";
import { MfaSetup } from "@/components/admin/mfa-setup";
import { LogoutLink } from "@/components/admin/logout-link";

export const metadata: Metadata = { title: "Set up two-factor" };

export default async function MfaSetupPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const verified = factors?.totp?.find((f) => f.status === "verified");
  if (verified) redirect("/admin/dashboard");

  return (
    <AuthCard
      title="Set up two-factor authentication"
      subtitle="Scan the QR with Google Authenticator, 1Password, Authy, or similar."
      footer={<LogoutLink>Sign out</LogoutLink>}
    >
      <MfaSetup />
    </AuthCard>
  );
}
