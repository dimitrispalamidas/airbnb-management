import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/lib/supabase/types";

export type AdminUser = {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  phone: string | null;
  last_sign_in_at: string | null;
  created_at: string;
  email_confirmed_at: string | null;
};

export async function listAdminUsers(): Promise<AdminUser[]> {
  const admin = createSupabaseAdminClient();

  const { data: profiles, error: profileError } = await admin
    .from("profiles")
    .select("id, full_name, role, phone, created_at")
    .order("created_at", { ascending: true });
  if (profileError || !profiles) return [];

  const { data: usersData } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  const usersById = new Map(
    (usersData?.users ?? []).map((u) => [u.id, u] as const),
  );

  return profiles.map((p) => {
    const u = usersById.get(p.id);
    return {
      id: p.id,
      email: u?.email ?? "",
      full_name: p.full_name,
      role: p.role as UserRole,
      phone: p.phone,
      last_sign_in_at: u?.last_sign_in_at ?? null,
      created_at: p.created_at,
      email_confirmed_at: u?.email_confirmed_at ?? null,
    };
  });
}
