import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-card";
import { ResetForm } from "@/components/admin/reset-form";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.reset };

export default function ResetPage() {
  return (
    <AuthCard
      title={AD.auth.resetCardTitle}
      subtitle={AD.auth.resetCardSubtitle}
    >
      <ResetForm />
    </AuthCard>
  );
}
