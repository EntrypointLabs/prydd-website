# PRYDD

The marketing and waitlist site for [PRYDD](https://prydd.co) — a dollar account for everyday life. Hold dollars on your phone, send to anyone by username in seconds for cents, and fund from local currency.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://prydd.co)

## Overview

This is a [Next.js](https://nextjs.org) app (App Router) that serves the public PRYDD site: the landing page, the waitlist form, and legal pages (Terms of Service, Privacy Policy). Waitlist signups are stored in Postgres via Prisma and confirmed by email via [Resend](https://resend.com).

## Tech stack

- **Framework:** Next.js 16, React 19, TypeScript
- **Styling:** Tailwind CSS v4, shadcn/ui (Radix primitives)
- **Data:** Prisma ORM + PostgreSQL (Supabase)
- **Email:** Resend + React Email
- **Analytics:** Vercel Analytics
- **Hosting:** Vercel

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```bash
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
DIRECT_URL="postgresql://user:password@host:5432/database"
RESEND_API_KEY="re_your_resend_api_key"
PRYDD_API_URL="https://your-prydd-backend.example"
```

- `DATABASE_URL` — pooled Postgres connection string (from your Supabase project's Database settings)
- `DIRECT_URL` — direct (non-pooled) Postgres connection string, used for migrations
- `RESEND_API_KEY` — API key from your [Resend dashboard](https://resend.com/api-keys)
- `PRYDD_API_URL` — base URL of the Prydd backend; `/leaderboard` reads `GET /referrals/leaderboard` from it and shows an "unavailable" note when it is unset
- `PRYDD_NAMES_CLUSTER` — `devnet` (default) or `mainnet`: where `<name>.prydd.sns` is read from
- `PRYDD_NAMES_PARENT` — the parent `.sns` label (SNS renamed `.sol` to `.sns` in 2026), default `prydd`
- `PRYDD_NAMES_RPC_URL` — Solana RPC for name lookups; defaults to the public endpoint for the cluster
- `PRYDD_NAMES_WEB_HOST` — default `prydd.co`; names are served at `https://<name>.<host>`

### Prydd Names (`<name>.prydd.co`)

`proxy.ts` serves every subdomain except `www` as that name's card (`app/name/[name]`), which reads `<name>.prydd.sns` straight from Solana. To go live:

1. Move `prydd.co` to Vercel's nameservers (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`). Vercel only issues certificates for wildcard domains it serves DNS for, and `prydd.co` is on Spaceship's nameservers today. Before switching, recreate every existing record in Vercel DNS (the apex and `www`, `api`, `pay`, `shop`, `merchant`, the MX record, `send`, `resend._domainkey`, `_dmarc` and anything else in the Spaceship zone), or mail and the other apps go down.
2. Add `*.prydd.co` as a domain in this Vercel project. With Vercel's nameservers it creates the wildcard record and certificate itself.
3. Set `PRYDD_NAMES_CLUSTER=mainnet` in the project's production environment if names are registered on mainnet; the default is devnet.

Every name resolves at the DNS level; an unknown one gets the "nobody has this name yet" page. Locally, `http://tolu.localhost:4030` shows the card for `tolu`.

### Invite links (`prydd.co/r/<code>`)

`app/r/[code]` shows someone's referral code with the download buttons. It only checks the code's format (4 to 16 letters or digits) and never asks the backend whether the code exists, so codes cannot be guessed through it. The page is `noindex` and left out of the sitemap. Older `/?ref=CODE` and `/download?ref=CODE` links redirect to it.

`/r/*` is listed in `public/.well-known/apple-app-site-association`, so on iPhone the link opens Prydd when it is installed. Android needs a matching `pathPrefix: "/r"` intent filter in the app; `assetlinks.json` already covers every path.

For local testing without a verified domain, Resend's default `onboarding@resend.dev` sender works out of the box. For production, `prydd.co` must be verified as a sending domain in Resend — `lib/emails/send-email.ts` sends from `onboarding@prydd.co`, and waitlist confirmations fail until that domain is verified.

### 3. Run database migrations

```bash
npx prisma migrate dev
```

This applies the schema in `prisma/schema.prisma` — a single `users` table backing the waitlist (`id`, `email`, `createdAt`, `isWaitlistUser`).

### 4. Start the dev server

```bash
pnpm dev
```

The app runs at [http://localhost:4030](http://localhost:4030).

## Project structure

```
app/
  page.tsx              Home page (renders components/prydd)
  waitlist/             Waitlist signup flow
  legal/                Terms of Service & Privacy Policy
  api/waitlist/         Waitlist server action
components/prydd/       The homepage: globe hero, scroll handoff, story sections
components/             Shared chrome (navbar, footer, wordmark, legal shell)
components/ui/          shadcn/ui primitives
lib/emails/             Transactional email templates and sending
prisma/                 Database schema and migrations
scripts/                Litepaper and brand-image builders
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the local dev server (port 4030) |
| `pnpm build` | Generate the Prisma client and build for production |
| `pnpm start` | Run the production build |
| `pnpm lint` | Lint the codebase |

## Links

- Site: [prydd.co](https://prydd.co)
- Litepaper: [prydd.co/litepaper.pdf](https://prydd.co/litepaper.pdf)
- X: [@pryddfinance](https://x.com/pryddfinance)

## Brand

The site is PRYDD. A few identifiers deliberately still read `xend`, because they are bound to things outside this repo and renaming them breaks those things:

- `com.giftedborg.xend` in `public/.well-known/assetlinks.json` and `apple-app-site-association` is the mobile app's bundle ID. Renaming it breaks Android deep links and passkey sign-in. Note that the apps' associated-domains entitlements must now list `prydd.co` for these files to be read at all.
- `Entrypoint Labs, Inc.` is the legal entity behind the product, not the brand, and stays as-is in the Terms and Privacy Policy.
