# Jageer Real Estate

Concept Pakistani real-estate agency web portal, authenticated operations console, and companion Flutter Android application built by **DigiFormation**.

> **Concept / Portfolio Disclosure:** Unless confirmed by an operating agency, listings, advisor profiles, and viewing workflows on this platform are illustrative demonstrations labeled `Demo Listing / Illustrative`. Physical office street address defaults to `Address to be confirmed`.

## Live & Repository Links

- **Live Production URL:** https://jageer-real-estate.vercel.app
- **GitHub Repository:** https://github.com/devdigiformation-hash/JAGEER-REAL-ESTATE-
- **DigiFormation:** https://www.digiformation.co.uk/ · https://digibizos.co.uk/

## Core Features

- **Cinematic 3-Chapter Scroll Engine (`ScrollSequenceStage`):**
  - Chapter 1 (`scene-01-office`): Office exterior to interior walkthrough hero with integrated buy/rent search bar.
  - Chapter 2 (`scene-02-viewing`): Guided property viewing chapter with booking CTA.
  - Chapter 3 (`scene-03-handover`): Consultation & key handover chapter with advisory enquiry CTA.
  - Scroll-linked 24fps WebP frame scrubbing (`240` frames/scene) rendered on `<canvas>` with sticky header clearance, `requestAnimationFrame` interpolation, `IntersectionObserver` proximity loading, sliding frame cache eviction (`MAX_CACHED_FRAMES = 84`), responsive mobile framing, and `prefers-reduced-motion` static poster fallback.
- **Public Real-Estate Portal:**
  - Routes: `/`, `/properties`, `/buy`, `/rent`, `/commercial`, `/plots`, `/property/[slug]`, `/sell-with-us`, `/book-visit`, `/about`, `/agents`, `/agents/[slug]`, `/contact`, `/faq`, `/privacy`, `/terms`, `/cookies`, `/accessibility`, and custom 404.
  - PKR formatting (Lakh / Crore), explicit Marla / Kanal / sq ft units, URL-synced filtering & pagination, owner listing moderation queue (`pending` -> `published`), viewing slot overlap protection, and prefilled WhatsApp links (`https://wa.me/digiformationltd` + phone fallback `https://wa.me/923164467464`).
- **Customer & Admin Portals (PostgreSQL + Drizzle ORM + RBAC):**
  - Customer portal: `/login`, `/register`, `/account`, `/account/saved`, `/account/enquiries`, `/account/visits` (strictly isolated to the signed-in customer).
  - Protected staff portal (`/admin/*`): Dashboard KPIs & funnel, Properties CRUD & moderation, Enquiries & Lead pipeline with timestamped notes, Viewing confirmations, Customers, Advisors, Media manifest viewer, Date/City/Type/Advisor Reports with real **CSV / XLSX / PDF** exports, Settings, and Audit Logs.
- **Companion Flutter Android App (`mobile/`):**
  - Shares the same live Next.js API backend and PostgreSQL database.
  - Includes customer search, property details, WhatsApp integration, viewing requests, owner listing submissions, account sync, and staff moderation/lead/visit management.

## Authoritative Contact & Attribution

- **Phone:** `0316-4467464`
- **WhatsApp:** `https://wa.me/digiformationltd` (phone fallback: `https://wa.me/923164467464`)
- **Email:** `info@digiformation.co.uk`
- **Footer Credit:** `Designed & Developed by DigiFormation`

## Local Setup

1. **Install Node dependencies:**
   ```bash
   pnpm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` (never commit `.env*` secrets):
   ```bash
   cp .env.example .env.local
   ```
   Set `DATABASE_URL` (PostgreSQL / Neon) and `AUTH_SECRET` (minimum 16 characters; 32+ recommended).
3. **Media ingestion & 24fps frame extraction:**
   Place the three 10-second source MP4 videos and approved logo in the project root, then run:
   ```bash
   pnpm media:prepare
   ```
   This populates `public/media/jageer/scene-01-office/`, `scene-02-viewing/`, `scene-03-handover/` with `poster.jpg`, `source.mp4`, `manifest.json`, and 240 optimized `1280x720` WebP frames per scene (`public/media/jageer/manifest.json`).
4. **Initialize schema & seed demo records:**
   ```bash
   pnpm db:seed
   ```
   Seed account credentials can be configured via `DEMO_SUPER_ADMIN_EMAIL` / `DEMO_SUPER_ADMIN_PASSWORD`, `DEMO_AGENT_EMAIL` / `DEMO_AGENT_PASSWORD`, and `DEMO_CUSTOMER_EMAIL` / `DEMO_CUSTOMER_PASSWORD` (see `.env.example` for default local demo values).
5. **Run development server:**
   ```bash
   pnpm dev
   ```

## Testing & Verification

- **Typecheck:** `pnpm typecheck`
- **Unit & DB Integration Tests:** `pnpm test`
- **Production Build:** `pnpm build`
- **E2E & Scroll Tests (Desktop & Mobile Android):** `pnpm test:e2e`

## Flutter Companion Android App (`mobile/`)

1. Navigate to `mobile/` and install packages:
   ```bash
   cd mobile
   flutter pub get
   ```
2. Run analyzer and unit/widget tests:
   ```bash
   flutter analyze
   flutter test
   ```
3. Build release Android APK pointing to the live Vercel backend:
   ```bash
   flutter build apk --release --dart-define=API_BASE_URL=https://jageer-real-estate.vercel.app
   ```
   Output APK: `mobile/build/app/outputs/flutter-apk/app-release.apk`.

## Deployment (Vercel + Neon PostgreSQL)

1. Link project to Vercel (`framework: "nextjs"`).
2. Connect Neon PostgreSQL (`DATABASE_URL`) and configure `AUTH_SECRET` and `NEXT_PUBLIC_SITE_URL` in Vercel environment variables.
3. Run `pnpm db:seed` against the production database.
4. Deploy with `vercel deploy --prod`.

## Known Limitations & Operator Checklist

- Listings and advisor profiles are seeded as illustrative concepts (`isDemo: true`) until replaced or verified by the agency operator via `/admin`.
- Physical office street address is configured as `Address to be confirmed` until verified; public listing maps remain hidden unless verified coordinates are entered.
- Outbound inquiry emails require `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` environment variables; without SMTP, inquiries persist reliably to PostgreSQL for dashboard and mobile review.
- Release APK is built with Flutter's default debug/local signing config unless a production keystore (`mobile/android/key.properties`) is supplied for Play Store distribution.
