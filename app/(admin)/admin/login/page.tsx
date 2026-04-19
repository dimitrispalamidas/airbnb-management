import type { Metadata } from "next";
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
      footer={<span>{AD.auth.inviteOnly}</span>}
    >
      <LoginForm next={next} />
    </AuthCard>
  );
}
