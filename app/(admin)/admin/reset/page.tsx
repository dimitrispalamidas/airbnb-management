import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-card";
import { ResetForm } from "@/components/admin/reset-form";

export const metadata: Metadata = { title: "Set new password" };

export default function ResetPage() {
  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a strong password (at least 8 characters)."
    >
      <ResetForm />
    </AuthCard>
  );
}
