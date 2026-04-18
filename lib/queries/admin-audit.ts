import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type AuditEntry = {
  id: string;
  actor_id: string | null;
  actor_name: string | null;
  actor_email: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  diff: Record<string, unknown> | null;
  ip: string | null;
  ua: string | null;
  created_at: string;
};

export async function listAuditLog(opts: {
  limit?: number;
  entity?: string;
  action?: string;
} = {}): Promise<AuditEntry[]> {
  const admin = createSupabaseAdminClient();
  let q = admin
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 200);
  if (opts.entity) q = q.eq("entity", opts.entity);
  if (opts.action) q = q.eq("action", opts.action);

  const { data: rows } = await q;
  if (!rows || rows.length === 0) return [];

  const actorIds = Array.from(
    new Set(
      rows
        .map((r) => r.actor_id as string | null)
        .filter((v): v is string => !!v),
    ),
  );

  const profilesMap = new Map<string, string>();
  if (actorIds.length > 0) {
    const { data: profiles } = await admin
      .from("profiles")
      .select("id, full_name")
      .in("id", actorIds);
    (profiles ?? []).forEach((p) => {
      profilesMap.set(p.id as string, (p.full_name as string | null) ?? "");
    });
  }

  const emailsMap = new Map<string, string>();
  await Promise.all(
    actorIds.map(async (id) => {
      const { data } = await admin.auth.admin.getUserById(id);
      if (data?.user?.email) emailsMap.set(id, data.user.email);
    }),
  );

  return rows.map((r) => ({
    id: r.id as string,
    actor_id: (r.actor_id as string | null) ?? null,
    actor_name: r.actor_id ? profilesMap.get(r.actor_id as string) ?? null : null,
    actor_email: r.actor_id ? emailsMap.get(r.actor_id as string) ?? null : null,
    action: r.action as string,
    entity: r.entity as string,
    entity_id: (r.entity_id as string | null) ?? null,
    diff: (r.diff as Record<string, unknown> | null) ?? null,
    ip: (r.ip as string | null) ?? null,
    ua: (r.ua as string | null) ?? null,
    created_at: r.created_at as string,
  }));
}

export async function listAuditEntities(): Promise<string[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("audit_log")
    .select("entity")
    .limit(1000);
  return Array.from(new Set((data ?? []).map((r) => r.entity as string))).sort();
}
