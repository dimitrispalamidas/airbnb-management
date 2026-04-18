"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import type { UserRole } from "@/lib/supabase/types";

export type ActionState = {
  ok: boolean;
  message?: string;
};

const inviteSchema = z.object({
  email: z.string().email().max(160),
  full_name: z.string().min(2).max(120),
  role: z.enum(["admin", "staff", "cleaner"]),
});

export async function inviteUser(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const parsed = inviteSchema.safeParse({
    email: formData.get("email"),
    full_name: formData.get("full_name"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.auth.admin.inviteUserByEmail(
    parsed.data.email,
    {
      data: {
        full_name: parsed.data.full_name,
        role: parsed.data.role,
      },
      redirectTo: `${publicEnv.NEXT_PUBLIC_SITE_URL}/admin/auth/callback?next=/admin/reset`,
    },
  );
  if (error) {
    return {
      ok: false,
      message: error.message?.includes("already registered")
        ? "already_exists"
        : "server_error",
    };
  }

  revalidatePath("/admin/users");
  return { ok: true };
}

const updateRoleSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(["admin", "staff", "cleaner"]),
});

export async function updateUserRole(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const me = await requireAdmin();

  const parsed = updateRoleSchema.safeParse({
    user_id: formData.get("user_id"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  if (parsed.data.user_id === me.id && parsed.data.role !== "admin") {
    return { ok: false, message: "cannot_demote_self" };
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role: parsed.data.role as UserRole })
    .eq("id", parsed.data.user_id);
  if (error) return { ok: false, message: "server_error" };

  revalidatePath("/admin/users");
  return { ok: true };
}

const deleteUserSchema = z.object({ user_id: z.string().uuid() });

export async function deleteUser(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const me = await requireAdmin();

  const parsed = deleteUserSchema.safeParse({
    user_id: formData.get("user_id"),
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  if (parsed.data.user_id === me.id) {
    return { ok: false, message: "cannot_delete_self" };
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.auth.admin.deleteUser(parsed.data.user_id);
  if (error) return { ok: false, message: "server_error" };

  revalidatePath("/admin/users");
  return { ok: true };
}

const updateProfileSchema = z.object({
  full_name: z.string().min(2).max(120),
  phone: z
    .string()
    .max(40)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
});

export async function updateOwnProfile(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "no_session" };

  const parsed = updateProfileSchema.safeParse({
    full_name: formData.get("full_name"),
    phone: formData.get("phone") ? String(formData.get("phone")) : undefined,
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
    })
    .eq("id", user.id);
  if (error) return { ok: false, message: "server_error" };

  revalidatePath("/admin/settings");
  return { ok: true };
}
