import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/lib/supabase/types";

export type AuthUser = {
  id: string;
  email: string;
  aal: "aal1" | "aal2";
  hasMfa: boolean;
  profile: Profile;
};

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  // TODO(auth): re-enable strict profile-based gating once the `profiles`
  // table is provisioned + seeded. For now, any authenticated Supabase user is
  // treated as admin so we can boot the back-office without manual SQL setup.
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  const resolvedProfile: Profile = profile ?? {
    id: user.id,
    full_name:
      (user.user_metadata?.full_name as string | undefined) ??
      user.email?.split("@")[0] ??
      null,
    role: "admin",
    avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    phone: null,
    created_at: user.created_at ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const factors = await supabase.auth.mfa.listFactors();
  const hasMfa = (factors.data?.totp?.length ?? 0) > 0;

  return {
    id: user.id,
    email: user.email ?? "",
    aal: (aalData?.currentLevel as "aal1" | "aal2" | null) ?? "aal1",
    hasMfa,
    profile: resolvedProfile,
  };
});

const ROLE_RANK: Record<UserRole, number> = {
  owner: 1,
  cleaner: 2,
  staff: 3,
  admin: 4,
};

export function hasRole(role: UserRole, required: UserRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[required];
}

export async function requireUser(
  next?: string,
): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(
      `/admin/login${next ? `?next=${encodeURIComponent(next)}` : ""}`,
    );
  }
  if (user.hasMfa && user.aal !== "aal2") {
    redirect("/admin/2fa/challenge");
  }
  return user;
}

export async function requireRole(
  required: UserRole,
  next?: string,
): Promise<AuthUser> {
  const user = await requireUser(next);
  if (!hasRole(user.profile.role, required)) {
    redirect("/admin/forbidden");
  }
  return user;
}

export async function requireAdmin(next?: string): Promise<AuthUser> {
  return requireRole("admin", next);
}
