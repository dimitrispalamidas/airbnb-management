# Messinian Stays: Dual-Surface Short-Term Rental Platform

- **Live demo:** [airbnb-management-azure.vercel.app/el](https://airbnb-management-azure.vercel.app/el)
- **Case study:** [dimitrispalamidas.com/work/messinian-stays](https://www.dimitrispalamidas.com/work/messinian-stays)
- **Author:** [Dimitris Palamidas](https://www.dimitrispalamidas.com)

Bilingual (EL/EN) **dual-surface** site (marketing + direct booking) plus an admin back-office for a Greek short-term rental management business. Built with Next.js 16 (App Router, Turbopack), React 19, Tailwind v4, Supabase, Viva Wallet and Resend.

The same Next.js deployment serves two personas under two domains:

| Surface       | Audience          | Production host             | Local dev host               |
| ------------- | ----------------- | --------------------------- | ---------------------------- |
| Marketing     | Property owners (B2B) | `https://www.<domain>`  | `http://localhost:3000`      |
| Booking       | Guests (B2C)          | `https://book.<domain>` | `http://book.localhost:3000` |

Routing is decided by the `Host` header in `proxy.ts`, which rewrites incoming requests into either the `app/[locale]/marketing/*` or `app/[locale]/booking/*` segment. Legal pages live under `app/[locale]/legal/*` and are served from both hosts.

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

Two surfaces share one dev server:

- Marketing (B2B): [http://localhost:3000](http://localhost:3000)
- Booking (B2C): [http://book.localhost:3000](http://book.localhost:3000)
- Admin panel: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

Modern browsers (Chrome, Edge, Firefox) resolve `*.localhost` to `127.0.0.1` automatically, so no `/etc/hosts` (or `C:\Windows\System32\drivers\etc\hosts`) edit is required. Safari does **not**: for Safari, add an entry like `127.0.0.1 book.local.test` and use `http://book.local.test:3000` plus set `NEXT_PUBLIC_BOOKING_ORIGIN=http://book.local.test:3000` in `.env.local`.

## Environment variables

See `.env.example` for the complete list with comments. Required for production:

| Group | Variables |
| ----- | --------- |
| Surfaces | `NEXT_PUBLIC_MARKETING_ORIGIN` (e.g. `https://www.<domain>`), `NEXT_PUBLIC_BOOKING_ORIGIN` (e.g. `https://book.<domain>`): used by `lib/urls.ts` to build cross-surface links and by `sitemap.ts` / canonicals |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| Viva Wallet | `VIVA_CLIENT_ID`, `VIVA_CLIENT_SECRET`, `VIVA_SOURCE_CODE`, `VIVA_WEBHOOK_VERIFICATION_KEY` (and `VIVA_BASE_URL` / `VIVA_API_URL` / `VIVA_ACCOUNTS_URL` overrides for production endpoints) |
| Email | `RESEND_API_KEY`, `RESEND_FROM`, `ADMIN_NOTIFY_EMAIL` |
| Rate limiting | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| Cron | `CRON_SECRET` (Vercel sends it as `Authorization: Bearer <secret>`) |
| Analytics (optional) | `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` |

## Project layout

```
app/
  (admin)/admin/...                  # protected admin back-office
  [locale]/
    marketing/                       # B2B surface (www.*): full nav header
      page.tsx, about, services, contact, blog
    booking/                         # B2C surface (book.*): minimal header
      page.tsx, properties, book/[propertyId|success|failure]
    legal/                           # shared between surfaces (host-aware layout)
      privacy, terms, cookies
    layout.tsx                       # root locale layout (i18n, fonts, analytics)
  sitemap.ts, robots.ts              # host-aware (different output per surface)
  api/
    cron/sync-ical                   # iCal import (every 15')
    cron/cleanup-pending             # release abandoned bookings (every 10')
    ical/[propertyId]                # iCal export per property
    webhooks/viva                    # Viva Wallet webhook (GET handshake + POST events)
components/
  public/                            # marketing header/footer + shared UI
  booking/                           # minimal booking header/footer
  sections/                          # hero, stats, services, etc. (used by marketing landing)
  admin/                             # admin shell, forms, calendar
  ui/                                # shadcn primitives
content/blog/                        # bilingual MDX posts (registered in posts.ts)
lib/
  urls.ts                            # marketingUrl() / bookingUrl() / surfaceForHost()
  env.ts, supabase, viva, ical, email, queries
i18n/                                # next-intl config
proxy.ts                             # next-intl + supabase session + host-based rewrite
```

### How host-based routing works

`proxy.ts` runs on every request:

1. Pass through `/api`, `/_next`, `/_vercel` and run Supabase auth refresh for `/admin/*`.
2. Reject direct access to internal namespaces (`/el/marketing/*`, `/el/booking/*`) with `404`. These paths are implementation details: never canonical URLs.
3. Run `next-intl` middleware to add the locale prefix when missing (e.g. `/about` → `/el/about`).
4. For locale-prefixed URLs, look at the `Host` header (`book.*` → `booking`, anything else → `marketing`) and rewrite the URL to `/el/<surface>/...` using `x-middleware-rewrite`.
5. `/el/legal/*` is **not** rewritten: the legal layout itself uses `headers()` to render the appropriate header/footer for the host.

Cross-surface links (e.g. marketing footer pointing to a property listing) MUST use `marketingUrl(locale, path)` / `bookingUrl(locale, path)` from `lib/urls.ts`, since they need to cross the origin boundary. Intra-surface navigation continues to use `Link` from `@/i18n/navigation`.

## Deployment (Vercel)

1. **Import the repo** in Vercel.
2. **Set env vars** for the project (Production + Preview). Make sure to set both `NEXT_PUBLIC_MARKETING_ORIGIN` (e.g. `https://www.<domain>`) and `NEXT_PUBLIC_BOOKING_ORIGIN` (e.g. `https://book.<domain>`).
3. **Add the Supabase storage URL hostname** to `next.config.ts → images.remotePatterns` if you ever change Supabase projects.
4. **Cron jobs** are declared in `vercel.json`: Vercel runs them automatically on the production deployment using the `CRON_SECRET`.
5. **Custom domains**: under *Project → Settings → Domains* attach **all three** to the same Vercel project:
   - `www.<domain>` → marketing (set as primary)
   - `<domain>` (apex) → 308 redirect to `www.<domain>`
   - `book.<domain>` → booking
   `proxy.ts` reads the `Host` header and decides which surface to serve. Preview deployments on `*.vercel.app` fall through to the marketing surface (the default in `surfaceForHost`).
6. **Viva Wallet**: register the webhook URL `https://book.<domain>/api/webhooks/viva` in the merchant portal (the booking host is where payments happen). Subscribe to event types `1796`, `1797`, `1798`.
7. **Resend**: verify your sending domain and update `RESEND_FROM`.
8. **Google Search Console**: verify ownership of `https://www.<domain>` **and** `https://book.<domain>` separately, and submit each surface's sitemap (`/sitemap.xml`) to its corresponding property.

## Cron schedule

- `/api/cron/sync-ical`: every 15 minutes; pulls Airbnb/Booking iCal feeds and upserts `availability_blocks`.
- `/api/cron/cleanup-pending`: every 10 minutes; cancels pending bookings older than 45 minutes and frees up the held dates.

## Scripts

```bash
pnpm dev          # local dev server (Turbopack)
pnpm build        # production build
pnpm start        # serve production build
pnpm lint         # ESLint
```

## License

Private project: all rights reserved.
