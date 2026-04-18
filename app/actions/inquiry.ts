"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { checkLimit, getClientIp, limiters } from "@/lib/rate-limit";
import { inquiryAdminEmail, sendEmail } from "@/lib/email";
import { serverEnv } from "@/lib/env";
import type { Locale } from "@/lib/supabase/types";

const inquirySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(160),
  phone: z
    .string()
    .max(40)
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  message: z.string().min(10).max(2000),
  property_id: z
    .string()
    .uuid()
    .optional()
    .transform((v) => (v ? v : null)),
  locale: z.enum(["el", "en"]).default("el"),
  hp: z.string().optional(),
});

export type InquiryState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<keyof z.infer<typeof inquirySchema>, string>>;
};

export async function submitInquiry(
  _prev: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: formData.get("phone") ? String(formData.get("phone")) : undefined,
    message: String(formData.get("message") ?? ""),
    property_id: formData.get("property_id")
      ? String(formData.get("property_id"))
      : undefined,
    locale: (formData.get("locale") as Locale) ?? "el",
    hp: formData.get("hp") ? String(formData.get("hp")) : undefined,
  };

  if (raw.hp) return { ok: true };

  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) {
    const errors: InquiryState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof z.infer<typeof inquirySchema>;
      if (!errors[key]) errors[key] = issue.message;
    }
    return { ok: false, errors, message: "validation_error" };
  }

  const data = parsed.data;
  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limiter = limiters.inquiry();
  const limit = await checkLimit(limiter, ip);
  if (!limit.success) {
    return { ok: false, message: "rate_limited" };
  }

  try {
    const supabase = createSupabaseServiceRoleClient();
    const { error } = await supabase.from("inquiries").insert({
      name: data.name,
      email: data.email,
      phone: data.phone,
      message: data.message,
      property_id: data.property_id,
      locale: data.locale,
      status: "new",
    });
    if (error) {
      console.error("[inquiry] insert failed", error);
      return { ok: false, message: "server_error" };
    }
  } catch (err) {
    console.error("[inquiry] insert failed", err);
    return { ok: false, message: "server_error" };
  }

  await sendEmail({
    to: serverEnv.ADMIN_NOTIFY_EMAIL,
    subject: `New inquiry · ${data.name}`,
    html: inquiryAdminEmail({
      name: data.name,
      email: data.email,
      phone: data.phone,
      message: data.message,
      locale: data.locale,
    }),
    replyTo: data.email,
  });

  return { ok: true, message: "ok" };
}
