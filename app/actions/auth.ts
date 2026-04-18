"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkLimit, getClientIp, limiters } from "@/lib/rate-limit";
import { publicEnv } from "@/lib/env";

const emailPasswordSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(8).max(72),
  next: z.string().max(200).optional(),
});

export type AuthState = {
  ok: boolean;
  message?: string;
};

export async function signInWithPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = emailPasswordSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: (formData.get("next") as string | null) ?? undefined,
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await checkLimit(limiters.auth(), ip);
  if (!limit.success) return { ok: false, message: "rate_limited" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) return { ok: false, message: "invalid_credentials" };

  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aalData?.nextLevel === "aal2" && aalData.currentLevel === "aal1") {
    redirect(
      `/admin/2fa/challenge?next=${encodeURIComponent(parsed.data.next ?? "/admin/dashboard")}`,
    );
  }

  redirect(parsed.data.next || "/admin/dashboard");
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

const recoverSchema = z.object({
  email: z.string().email().max(160),
});

export async function requestPasswordReset(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = recoverSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await checkLimit(limiters.auth(), ip);
  if (!limit.success) return { ok: false, message: "rate_limited" };

  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${publicEnv.NEXT_PUBLIC_SITE_URL}/admin/auth/callback?next=/admin/reset`,
  });
  return { ok: true, message: "sent" };
}

const resetSchema = z
  .object({
    password: z.string().min(8).max(72),
    confirm: z.string().min(8).max(72),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "mismatch" });

export async function setNewPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = resetSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "no_session" };

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) return { ok: false, message: "server_error" };
  redirect("/admin/dashboard");
}

export async function startMfaEnrollment(): Promise<{
  ok: boolean;
  factorId?: string;
  qr?: string;
  secret?: string;
  uri?: string;
  message?: string;
}> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}`,
  });
  if (error || !data) return { ok: false, message: error?.message };
  return {
    ok: true,
    factorId: data.id,
    qr: data.totp.qr_code,
    secret: data.totp.secret,
    uri: data.totp.uri,
  };
}

const verifyMfaSchema = z.object({
  factorId: z.string().min(1),
  code: z.string().regex(/^\d{6}$/),
});

export async function verifyMfaEnrollment(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = verifyMfaSchema.safeParse({
    factorId: formData.get("factorId"),
    code: formData.get("code"),
  });
  if (!parsed.success) return { ok: false, message: "invalid_code" };

  const supabase = await createSupabaseServerClient();
  const { data: challenge, error: challengeErr } =
    await supabase.auth.mfa.challenge({ factorId: parsed.data.factorId });
  if (challengeErr || !challenge)
    return { ok: false, message: "challenge_failed" };

  const { error: verifyErr } = await supabase.auth.mfa.verify({
    factorId: parsed.data.factorId,
    challengeId: challenge.id,
    code: parsed.data.code,
  });
  if (verifyErr) return { ok: false, message: "invalid_code" };

  redirect("/admin/dashboard");
}

const challengeMfaSchema = z.object({
  code: z.string().regex(/^\d{6}$/),
  next: z.string().max(200).optional(),
});

export async function challengeMfa(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = challengeMfaSchema.safeParse({
    code: formData.get("code"),
    next: (formData.get("next") as string | null) ?? undefined,
  });
  if (!parsed.success) return { ok: false, message: "invalid_code" };

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await checkLimit(limiters.auth(), ip);
  if (!limit.success) return { ok: false, message: "rate_limited" };

  const supabase = await createSupabaseServerClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const totp = factors?.totp?.[0];
  if (!totp) return { ok: false, message: "no_factor" };

  const { data: challenge, error: challengeErr } =
    await supabase.auth.mfa.challenge({ factorId: totp.id });
  if (challengeErr || !challenge)
    return { ok: false, message: "challenge_failed" };

  const { error: verifyErr } = await supabase.auth.mfa.verify({
    factorId: totp.id,
    challengeId: challenge.id,
    code: parsed.data.code,
  });
  if (verifyErr) return { ok: false, message: "invalid_code" };

  redirect(parsed.data.next || "/admin/dashboard");
}

const changePasswordSchema = z
  .object({
    current: z.string().min(1).max(72),
    next: z.string().min(8).max(72),
    confirm: z.string().min(8).max(72),
  })
  .refine((d) => d.next === d.confirm, {
    path: ["confirm"],
    message: "mismatch",
  });

export async function changePassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = changePasswordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { ok: false, message: "validation_error" };

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) return { ok: false, message: "no_session" };

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.current,
  });
  if (signInError) return { ok: false, message: "invalid_current" };

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.next,
  });
  if (updateError) return { ok: false, message: "server_error" };

  return { ok: true };
}

export async function unenrollMfa(): Promise<AuthState> {
  const supabase = await createSupabaseServerClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const totp = factors?.totp?.[0];
  if (!totp) return { ok: true };
  const { error } = await supabase.auth.mfa.unenroll({ factorId: totp.id });
  if (error) return { ok: false, message: "server_error" };
  return { ok: true };
}
