import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  CleaningStatus,
  CleaningTask,
  LocalizedText,
  Property,
  UserRole,
} from "@/lib/supabase/types";

export type CleaningTaskWithRefs = CleaningTask & {
  property: { id: string; slug: string; name: LocalizedText } | null;
  assignee: { id: string; full_name: string | null } | null;
};

export type Assignee = { id: string; full_name: string; role: UserRole };

export type TaskPropertyRef = Pick<Property, "id"> & { name: LocalizedText };

export async function listCleaningTasks(): Promise<CleaningTaskWithRefs[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("cleaning_tasks")
    .select(
      "*, property:properties(id, slug, name), assignee:profiles!cleaning_tasks_assigned_to_fkey(id, full_name)",
    )
    .order("scheduled_date", { ascending: true })
    .limit(500);

  return ((data ?? []) as unknown as CleaningTaskWithRefs[]).map((row) => ({
    ...row,
    property: Array.isArray(row.property) ? row.property[0] : row.property,
    assignee: Array.isArray(row.assignee) ? row.assignee[0] : row.assignee,
  }));
}

export async function listAssignees(): Promise<Assignee[]> {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("id, full_name, role")
    .in("role", ["staff", "cleaner", "admin"])
    .order("full_name", { ascending: true });
  return (data ?? []).map((p) => ({
    id: p.id as string,
    full_name: (p.full_name as string | null) ?? "—",
    role: p.role as UserRole,
  }));
}

export async function listTaskProperties(): Promise<TaskPropertyRef[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("properties")
    .select("id, name")
    .order("created_at", { ascending: false });
  return ((data ?? []) as unknown as TaskPropertyRef[]) ?? [];
}

export function groupByStatus(tasks: CleaningTaskWithRefs[]) {
  const groups: Record<CleaningStatus, CleaningTaskWithRefs[]> = {
    scheduled: [],
    in_progress: [],
    done: [],
    skipped: [],
  };
  tasks.forEach((t) => groups[t.status].push(t));
  return groups;
}
