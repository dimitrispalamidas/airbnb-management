# Aegean Stays — Airbnb management platform

Bilingual (EL/EN) marketing site, admin back-office and direct-booking flow for a Greek short-term rental management business. Built with Next.js 16 (App Router, Turbopack), React 19, Tailwind v4, Supabase, Viva Wallet and Resend.

## Stack

- **Next.js 16** (App Router, Server Actions, MDX, edge `proxy.ts`)
- **TypeScript**, **Tailwind v4**, **shadcn/ui**, **Radix Primitives**
- **next-intl** for EL/EN with URL prefixes
- **Supabase** (Postgres + Auth + Storage), RLS on every table
- **Viva Wallet** Smart Checkout (OAuth client-credentials, signed webhook)
- **Resend** for transactional emails
- **Upstash Redis** for rate limiting
- **node-ical / ics** for calendar import & export
- **Vercel Analytics + Plausible** (consent-gated)

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in real values
pnpm dev
```

App runs on [http://localhost:3000](http://localhost:3000). Admin panel at `/admin/login`.

## Environment variables

See `.env.example` for the complete list with comments. Required for production:

| Group | Variables |
| ----- | --------- |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| Viva Wallet | `VIVA_CLIENT_ID`, `VIVA_CLIENT_SECRET`, `VIVA_SOURCE_CODE`, `VIVA_WEBHOOK_VERIFICATION_KEY` (and `VIVA_BASE_URL` / `VIVA_API_URL` / `VIVA_ACCOUNTS_URL` overrides for production endpoints) |
| Email | `RESEND_API_KEY`, `RESEND_FROM`, `ADMIN_NOTIFY_EMAIL` |
| Rate limiting | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| Cron | `CRON_SECRET` (Vercel sends it as `Authorization: Bearer <secret>`) |
| Analytics (optional) | `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` |

## Project layout

```
app/
  (admin)/admin/...          # protected admin back-office
  [locale]/(public)/...      # bilingual marketing + booking flow
  api/
    cron/sync-ical           # iCal import (every 15')
    cron/cleanup-pending     # release abandoned bookings (every 10')
    ical/[propertyId]        # iCal export per property
    webhooks/viva            # Viva Wallet webhook (GET handshake + POST events)
components/
  public/                    # marketing + booking UI
  admin/                     # admin shell, forms, calendar
  ui/                        # shadcn primitives
content/blog/                # bilingual MDX posts (registered in posts.ts)
lib/                         # supabase clients, env, queries, viva, ical, email
i18n/                        # next-intl config
proxy.ts                     # next-intl + supabase session refresh
```

## Deployment (Vercel)

1. **Import the repo** in Vercel.
2. **Set env vars** for the project (Production + Preview).
3. **Add the Supabase storage URL hostname** to `next.config.ts → images.remotePatterns` if you ever change Supabase projects.
4. **Cron jobs** are declared in `vercel.json` — Vercel runs them automatically on the production deployment using the `CRON_SECRET`.
5. **Custom domain** + HTTPS — point your domain at the Vercel project. Update `NEXT_PUBLIC_SITE_URL` to the canonical https URL so OG/Twitter images and the sitemap resolve absolute URLs.
6. **Viva Wallet** — register the webhook URL `https://<domain>/api/webhooks/viva` in the merchant portal (subscribe to event types `1796`, `1797`, `1798`).
7. **Resend** — verify your sending domain and update `RESEND_FROM`.
8. **Google Search Console** — submit `https://<domain>/sitemap.xml`.

## Cron schedule

- `/api/cron/sync-ical` — every 15 minutes; pulls Airbnb/Booking iCal feeds and upserts `availability_blocks`.
- `/api/cron/cleanup-pending` — every 10 minutes; cancels pending bookings older than 45 minutes and frees up the held dates.

## Scripts

```bash
pnpm dev          # local dev server (Turbopack)
pnpm build        # production build
pnpm start        # serve production build
pnpm lint         # ESLint
```

## License

Private project — all rights reserved.
