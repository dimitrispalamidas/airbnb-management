import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-card";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to manage your properties."
      footer={
        <span>
          Invite-only. Contact your administrator if you need access.
        </span>
      }
    >
      <LoginForm next={next} />
    </AuthCard>
  );
}
