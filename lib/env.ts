import { z } from "zod";

const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
    schema,
  );

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: emptyToUndefined(
    z.string().url().default("http://localhost:3000"),
  ),
  NEXT_PUBLIC_SITE_NAME: emptyToUndefined(z.string().default("Messinian Stays")),
  NEXT_PUBLIC_COMPANY_EMAIL: emptyToUndefined(
    z.string().email().default("hello@example.com"),
  ),
  NEXT_PUBLIC_COMPANY_PHONE: emptyToUndefined(
    z.string().default("+30 210 0000000"),
  ),
  NEXT_PUBLIC_MARKETING_ORIGIN: emptyToUndefined(
    z.string().url().default("http://localhost:3000"),
  ),
  NEXT_PUBLIC_BOOKING_ORIGIN: emptyToUndefined(
    z.string().url().default("http://book.localhost:3000"),
  ),
  NEXT_PUBLIC_SUPABASE_URL: emptyToUndefined(z.string().url().optional()),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: emptyToUndefined(z.string().optional()),
  NEXT_PUBLIC_PLAUSIBLE_DOMAIN: emptyToUndefined(z.string().optional()),
  NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL: emptyToUndefined(
    z.string().url().default("https://plausible.io/js/script.js"),
  ),
  /** Optional: [Tawk.to](https://www.tawk.to/) live chat — dashboard → Property Settings → Direct chat link. */
  NEXT_PUBLIC_TAWK_PROPERTY_ID: emptyToUndefined(z.string().optional()),
  NEXT_PUBLIC_TAWK_WIDGET_ID: emptyToUndefined(z.string().optional()),
});

const serverSchema = publicSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: emptyToUndefined(z.string().optional()),
  VIVA_BASE_URL: emptyToUndefined(
    z.string().url().default("https://demo.vivapayments.com"),
  ),
  VIVA_API_URL: emptyToUndefined(
    z.string().url().default("https://demo-api.vivapayments.com"),
  ),
  VIVA_ACCOUNTS_URL: emptyToUndefined(
    z.string().url().default("https://demo-accounts.vivapayments.com"),
  ),
  VIVA_CLIENT_ID: emptyToUndefined(z.string().optional()),
  VIVA_CLIENT_SECRET: emptyToUndefined(z.string().optional()),
  VIVA_SOURCE_CODE: emptyToUndefined(z.string().optional()),
  VIVA_WEBHOOK_VERIFICATION_KEY: emptyToUndefined(z.string().optional()),
  RESEND_API_KEY: emptyToUndefined(z.string().optional()),
  RESEND_FROM: emptyToUndefined(
    z.string().default("Messinian Stays <noreply@example.com>"),
  ),
  ADMIN_NOTIFY_EMAIL: emptyToUndefined(
    z.string().email().default("admin@example.com"),
  ),
  UPSTASH_REDIS_REST_URL: emptyToUndefined(z.string().url().optional()),
  UPSTASH_REDIS_REST_TOKEN: emptyToUndefined(z.string().optional()),
  CRON_SECRET: emptyToUndefined(z.string().optional()),
  BEDS24_REFRESH_TOKEN: emptyToUndefined(z.string().optional()),
  BEDS24_WEBHOOK_SECRET: emptyToUndefined(z.string().optional()),
});

export const publicEnv = publicSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
  NEXT_PUBLIC_COMPANY_EMAIL: process.env.NEXT_PUBLIC_COMPANY_EMAIL,
  NEXT_PUBLIC_COMPANY_PHONE: process.env.NEXT_PUBLIC_COMPANY_PHONE,
  NEXT_PUBLIC_MARKETING_ORIGIN: process.env.NEXT_PUBLIC_MARKETING_ORIGIN,
  NEXT_PUBLIC_BOOKING_ORIGIN: process.env.NEXT_PUBLIC_BOOKING_ORIGIN,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_PLAUSIBLE_DOMAIN: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN,
  NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL: process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL,
  NEXT_PUBLIC_TAWK_PROPERTY_ID: process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID,
  NEXT_PUBLIC_TAWK_WIDGET_ID: process.env.NEXT_PUBLIC_TAWK_WIDGET_ID,
});

export const serverEnv = serverSchema.parse(process.env);
