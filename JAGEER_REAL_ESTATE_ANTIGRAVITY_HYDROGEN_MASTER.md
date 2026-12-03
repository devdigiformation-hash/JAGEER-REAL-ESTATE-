# JAGEER REAL ESTATE — COMPLETE ANTIGRAVITY HYDROGEN MASTER SPECIFICATION
Version 1.0 | 03 December 2026 | DigiFormation portfolio concept

## 0. ROLE, OBJECTIVE AND DELIVERY CONTRACT
You are Google Antigravity Hydrogen (High), acting as a senior full-stack engineer, motion designer, QA lead and deployment engineer. Build a complete, original, responsive, production-ready Pakistani real-estate agency website named **Jageer Real Estate**. This is a *concept/portfolio project* unless the operator confirms the agency is operating. Do not present illustrative properties, transactions, reviews, awards, credentials, addresses or agents as verified real-world facts. The final deliverable is functioning source code, tested website, authenticated admin, matching Flutter Android application where the project environment supports it, documentation, GitHub repository and live Vercel URL. Do not stop at a mockup or landing page.

**Execution priority:** preserve existing project work, build reliable core flows, then cinematic polish. When an external dependency, credential, asset, or API is missing, implement an honest labeled demo mode and report the blocker; do not fabricate success.

## 1. MANDATORY WORKSPACE / ANTIGRAVITY WORKFLOW
1. Open the *currently selected* project folder in Antigravity. Before changing anything, perform a read-only audit of files, existing framework, git status, assets, configuration and existing code. Never delete or overwrite unrelated files.
2. Locate and read this `JAGEER_REAL_ESTATE_ANTIGRAVITY_HYDROGEN_MASTER.md` or its renamed master MD in the selected folder in full. Follow its requirements as the authoritative project specification.
3. Inspect provided logo and **three** scene reference images/videos; use them as the visual continuity authority. Ask for missing source assets if they cannot be located. Do not claim that a video or image is available when it is not.
4. Create a concise implementation plan, then implement and test. Reuse verified shared utilities only if authorized, without modifying other projects or importing their private data or secrets.
5. GitHub and Vercel access may be supplied separately through Antigravity chat or approved secure connections. Obtain access only through authorized secure means. Never ask for credentials to be committed to source; never hardcode, echo, log, screenshot or expose tokens. Keep `.env*` out of Git except sanitized `.env.example`. Use Vercel environment-variable settings for secrets.
6. With valid authorization, push to the designated GitHub repository, connect Vercel, configure production environment variables, build and deploy. Verify the actual live URL, SSL, page routes, auth, mobile usability and scroll behavior. Return GitHub URL, Vercel URL, build/test results, and blockers. If permissions are unavailable, prepare deployment and report exactly what is needed.

## 2. BRAND / IDENTITY — MUST MATCH EXISTING APPROVED LOGO
- Name: **Jageer Real Estate** (do not revert to Sarpanch or use Builders).
- Use the **approved existing minimalist Jageer Real Estate logo**, with gold/bronze roofline symbol, dark forest-green wordmark and gold 'Real Estate' subtitle on light backgrounds. Do not redesign, replace, bulk up or distort it. Generate optimized transparent PNG/SVG variants *faithfully from approved source* only where technically possible; preserve original source.
- Brand palette suggestions: deep green `#123F34`, darker green `#0B2822`, muted gold `#C69A51`, warm ivory `#F7F5EF`, charcoal `#17211D`. Tune sampled colors to the supplied logo rather than forcing guessed colors.
- Typography: refined, readable, modern English sans with graceful display hierarchy; excellent Urdu fallback if Urdu content is added.
- Pakistani mid-market agency feel: trustworthy, contemporary, welcoming and credible, not exaggerated luxury or futuristic fantasy.
- Distinctive original interface: do not clone competitor layout or use another brand's imagery/identity without permission.

## 3. CONTACT / OWNERSHIP / FOOTER — AUTHORITATIVE
This is a DigiFormation-made demonstration site; use the following contact information until an actual client replaces it through admin configuration:
- **Phone:** `0316-4467464` (Pakistan)
- **WhatsApp:** `https://wa.me/digiformationltd` (user-supplied branded short link). If this branded link fails or redirects incorrectly, use verified phone-based fallback `https://wa.me/923164467464`; verify click behavior on Android and desktop.
- **Email:** `info@digiformation.co.uk`
- **DigiFormation website:** `https://www.digiformation.co.uk/`
- **Secondary website:** `https://digibizos.co.uk/`
- Floating authentic WhatsApp icon at bottom right on all public pages, accessible, not blocking CTA or mobile safe areas. Use a meaningful prefilled enquiry message containing the listing name/ID when launched from property pages.
- Footer: `© {current year} Jageer Real Estate. All Rights Reserved.` and prominently linked `Designed & Developed by DigiFormation` -> `https://www.digiformation.co.uk/`.
- Footer also includes Contact, Privacy Policy, Terms, Cookie Policy, Accessibility and links to DigiFormation's sites where appropriate.
- **No fabricated physical office address**: use `Address to be confirmed` in admin configuration; omit maps/address on public site until a verified location is supplied. The illustrated office is a fictional visual concept, not a verified street address.
- No claim that DigiFormation owns Jageer Real Estate or that Jageer is a legally registered entity unless confirmed.

## 4. REFERENCE STORY AND THREE VIDEO ASSETS (ALL EXACTLY 10 SECONDS)
The user is producing three Google Flow clips. Use actual exported footage if supplied; never silently substitute unrelated stock footage. The reference images define consistent architecture, logo, people and wardrobe.

**Video 1 — Office overview (10s):** Jageer office dark-green/gold storefront and illuminated roofline logo; glass entrance; modern realistic Pakistani real-estate office. 0–2s exterior wide shot; 2–4s dolly through entrance; 4–6s left reception/property displays; 6–8s right client consultation; 8–10s wide interior conclusion. Same architecture, no impossible camera teleportation. Men only in scene. No music, narration, captions or overlays.

**Video 2 — Property viewing (10s):** Same male agent in dark-green Jageer-branded suit and same male client in cream shalwar kameez; same two-story Pakistani house with gray/cream stone facade, glass balconies, driveway, greenery and parked black SUV. 0–3s exterior tour; 3–6s coherent living-room/kitchen/bedroom shots; 6–8s natural consultation by window; 8–10s final exterior view. No fabricated property price or ownership claims. No music/dialogue.

**Video 3 — Deal and key handover (10s):** Same agent and client in same clothes inside branded green/gold office. 0–3s documents reviewed at marble meeting table; 3–6s single keychain handed to client; 6–8s genuine satisfaction; 8–10s standing right-handed handshake with wall logo behind. Do not imply actual verified legal completion or regulatory approval; this is illustrative. No music/dialogue.

**Media folder contract:** `public/media/jageer/scene-01-office/`, `scene-02-viewing/`, `scene-03-handover/` with poster.jpg, source.mp4, optional WebM and generated optimized frames. Use descriptive alt text and accessible reduced-motion fallback. Never create fabricated frames purporting to be actual supplied footage.

## 5. CINEMATIC SCROLL ENGINE — NON-NEGOTIABLE
- Hero uses scene 1, zigzag immersive feature section uses scene 2, trust/closing section uses scene 3. All three scenes must be visible in intentional narrative order.
- Implement **scroll-linked frame-sequence scrubbing**, not simply autoplaying an MP4 on scroll. Extract and optimize sequential JPG/WebP/AVIF frames from actual video (e.g. 24–30fps depending on source), generate manifest, preload first frames and progressively load nearby frames. Preserve native sharpness; avoid unnecessary upscaling and heavy compression.
- Each scene must **pin when centered or slightly above center of viewport** beneath the sticky header; stay pinned until the entire clip's frame range has scrubbed; only then release to the next content section. Reverse scroll scrubs frames backwards accurately.
- Use `requestAnimationFrame`, smooth progress interpolation with precise clamping, and viewport-aware dimensions; keep content clear of sticky navigation and avoid horizontal overflow.
- On desktop use responsive wide 16:9 composition; on mobile use sensible crop/contain that keeps people, logo and action visible. Do not stretch or cut essential content.
- Provide distinct mobile/desktop layout with clean bento cards, elegant zigzag transitions, slim floating navigation, capsule tabs and refined subtle glass layering (not overpowering).
- Preload only critical assets, lazy-load later frames, use memory caps, IntersectionObserver where useful, cache correctly, unload off-screen frame resources when appropriate. Keep initial load fast on 4G Android devices.
- Respect `prefers-reduced-motion`: static hero posters with accessible next-content controls and normal page scroll, no forced animation.
- No scroll-jacking outside the pinned sequences. No jump on route navigation, reload or browser back. Keyboard and touch scroll must work.
- Add deterministic tests for 0%, 25%, 50%, 75%, 100% frame progress, reverse scroll, header clearance, resize/orientation, Safari/iOS and Chrome/Android, including lower-end Android devices.
- No debug counters, watermark, fps overlays, glitches, blur, flicker, invented branding or abrupt layout shifts in production.

## 6. COMPLETE SITE MAP AND USER EXPERIENCE
Public pages/routes:
1. `/` — cinematic homepage with search, buy/sell/rent CTAs, 3 video chapters, selected listings, trust section, enquiry and footer.
2. `/properties` — searchable, paginated listing catalog.
3. `/buy` — for-sale listings.
4. `/rent` — for-rent listings.
5. `/commercial` — shops, offices, warehouses and other supported commercial properties.
6. `/plots` — residential/commercial plots with marla/kanal dimensions.
7. `/property/[slug]` — detailed listing: verified status, media, price, size, location, features, availability, agent, map only with valid location, visit booking and WhatsApp.
8. `/sell-with-us` — property-owner enquiry/listing submission workflow, moderation before public publishing.
9. `/book-visit` — appointment request with property, date/time, name and contact.
10. `/about` — accurate concept/about information, not invented history.
11. `/agents` and `/agents/[slug]` — only if real agent data supplied; otherwise hide or clearly mark demo.
12. `/contact` — form, DigiFormation contact, WhatsApp, no invented address.
13. `/faq` — realistic general FAQs, legal disclaimers.
14. `/privacy`, `/terms`, `/cookies`, `/accessibility`.
15. `/login`, `/register`, `/account`, `/account/saved`, `/account/enquiries`, `/account/visits`.
16. `/admin` with protected subroutes: dashboard, properties, enquiries, visits, leads, customers, agents, media, reports, settings, audit logs.
17. Custom 404 and friendly error/loading/empty states.

## 7. REAL ESTATE DATA MODEL / FILTERS
Property schema: immutable ID, slug, title, type (house, apartment, plot, shop, office, commercial), intent (buy/rent), status (draft/pending/published/reserved/sold/rented/archived), description, city, locality, optionally precise address, latitude/longitude only when verified, PKR asking price, negotiability, land/covered area, unit (marla/kanal/sq ft), bedrooms, bathrooms, parking, furnishing, utilities, amenities, image gallery, video tour, floor plan, verified/approval status, agent ID, creation/update dates and moderation metadata.
- Price in PKR with clear rental period and fees. Do not mix marla/kanal conversion without explicit rules and locale.
- Search by city, neighborhood, keyword, price range, buy/rent, category, beds, baths, size, features, verified status and sort newest/price/size.
- Pagination, stable URLs, query-param filters, accessible clear-all, empty results and saved searches.
- Property availability and status must be derived from the database, not fabricated. Do not show SOLD or VERIFIED badges without verified data.
- Show sample inventory only as `Demo Listing / Illustrative` with fictional contact details suppressed and no misleading claims.

## 8. CUSTOMER JOURNEYS
- Browse/search/listings, view details, save favorites (auth or persistent local demo), enquire via contact form/WhatsApp, request a viewing, see enquiry/visit status in dashboard.
- Validate all forms, avoid duplicate submissions, show real server success/failure, send email only with configured provider and opt-in.
- Property owner submits property details and media for review; admin approval required before publication.
- No fake booking confirmations, fake online payments, deposits or legally binding sales agreements. Real-estate site is a lead-generation and appointment platform unless payment/legal integrations are explicitly commissioned.
- Protect customer contact data and prevent one customer from accessing another customer's enquiries.

## 9. ADMIN / OPERATIONS / REPORTING
- Secure RBAC: super admin, agency admin, agent, customer. All admin routes and APIs server-authorized.
- Dashboard cards for active listings, new leads, scheduled visits, status changes, conversion funnel, pending moderation, recent activity.
- CRUD properties, gallery upload, media ordering, publication moderation, agents, leads, enquiry assignment, viewing appointments, follow-up notes, customer profiles, configuration and branded contact details.
- Lead statuses: new, contacted, qualified, viewing scheduled, negotiation, closed, lost; timestamped history and notes.
- Visit statuses: requested, confirmed, rescheduled, completed, cancelled; avoid conflicting confirmed slots where resource-specific availability exists.
- Reports by arbitrary date range, month, year, and historical windows; property types, locations, agent performance, lead source and conversion. Export CSV, XLSX and PDF with consistent filters. Avoid fictional revenue or sale amounts.
- Admin activity log, server-side pagination and audit trail for critical changes.

## 10. MATCHING FLUTTER ANDROID APP — PORTFOLIO STANDARD
Where the project includes companion app deliverables, build a **matching-brand Flutter Android APK** with authenticated customer browsing and an agency owner/admin operations interface. Use the *same live backend/database* as website, not a disconnected local demo. Core modules: listings, leads, customers, appointments, agent assignments, messaging/enquiry history, notifications, reports and CSV/XLSX/PDF export where practical. Provide APK build instructions, Android adaptive icon, permissions/privacy review and tested sign-in. If Android SDK/Flutter is unavailable, leave complete Flutter project and honest build blocker; do not claim APK was produced. Android-first; no macOS/iOS dependency.

## 11. TECHNICAL IMPLEMENTATION
Recommended: Next.js (App Router), TypeScript strict, Tailwind CSS, accessible component library, GSAP ScrollTrigger or carefully tested custom scroll engine, optimized Canvas frame renderer, Zod validation, React Hook Form, PostgreSQL with Prisma or Supabase (choose based on existing project). Auth with secure sessions and server-side role checks. Use Vercel-compatible runtime, managed storage for user media, transactional email provider only if configured.
- Follow existing workspace stack if already implemented and appropriate; do not needlessly rewrite.
- Configured environment variables for database, auth, storage, email, analytics; sanitized `.env.example`.
- CSRF protections as appropriate, input validation, file-type/size limits, rate limits, spam mitigation, safe image uploads, security headers, secrets handling and least-privilege roles.
- Metadata, OpenGraph, sitemap, robots, JSON-LD `RealEstateAgent` only with truthful verified details, property listing structured data where supported. Optimize for SEO/AEO/GEO without unverifiable claims.
- WCAG-aware contrast, keyboard access, visible focus, aria labels, alt text, error announcements and reduced-motion support.
- Mobile-first responsive widths 320px–4K, graceful slow-network and no-JS fallback for core information.

## 12. DESIGN DETAILS
- Header: small approved logo at upper-left (never duplicate a giant logo over the hero), nav Home/Buy/Rent/Commercial/Plots/Sell/About/Contact, capsule 'Explore Properties', accessible mobile menu.
- Hero: frame-scrub scene 1 with refined headline and working search widget, overlay positioned away from faces/signboard; translucent restrained UI.
- Content: bento property category tiles, premium but realistic cards, filtered featured properties, smooth section transitions and restrained micro-interactions.
- Scene 2: pinned home-tour sequence with adjacent copy on property viewings and visit booking CTA.
- Scene 3: pinned key-handover sequence with enquiry/contact CTA; avoid false claims of completed transactions.
- Footer: green/gold theme, genuine contact information and exact DigiFormation credit.

## 13. ASSETS / LICENSING / CONTINUITY
- User-supplied reference logo and three scene images are authoritative. Do not replace them with random generated logos or unrelated property visuals.
- Any additional imagery must be licensed, owned, or explicitly approved for use; preserve attribution where required. Do not scrape copyrighted listings or imply endorsement by third-party agencies.
- Preserve agent/client character continuity across video 2 and 3, including agent dark-green suit and client cream shalwar kameez.
- Compress media responsibly and verify poster frames. Maintain one asset manifest documenting provenance and usage rights.

## 14. QUALITY ASSURANCE — MUST EXECUTE
- Unit tests: filter serialization, status logic, permission checks, form validation, price formatting, progress-to-frame mapping.
- Integration tests: customer registration/login, enquiry submission, booking request, admin moderation, listing publication, lead assignment, exports.
- E2E tests: all public routes, desktop/mobile nav, search, property details, WhatsApp links, forms, admin RBAC, logged-out redirects, empty/error states.
- Scroll tests: all three scenes scrub start-to-end, pin correctly, reverse scroll, no header overlap, smooth touch scroll, resize and reduced-motion.
- Performance: audit real Lighthouse scores; aim for strong Core Web Vitals, optimized image/video loading and no memory leaks; report measured results, not invented scores.
- Accessibility/security: keyboard navigation, contrast, form feedback, no secrets in client bundle, unauthorized access denied.
- Deployment smoke tests: production route loads, Vercel environment set, SSL, responsive pages, media manifests and API connectivity.

## 15. DEFINITION OF DONE / HANDOFF
Deliver only when:
- Full public site and admin flows work with real persistent backend or clearly labeled demo mode.
- Three 10-second cinematic chapters have correct pinned forward/reverse scrubbing when actual assets are supplied.
- All routes, filters, enquiry/visit forms and WhatsApp CTA work; no dead buttons or placeholder actions disguised as working.
- DigiFormation contact and footer credit are exact.
- GitHub repository and Vercel deployment are created and tested when authorized access is available.
- Flutter companion project/APK is delivered where environment allows, with shared backend and matching branding.
- README explains local setup, asset ingestion/frame extraction, environment variables, tests, deployment, content management and known limitations.
- Final report: changed files, test evidence, live URL, repository URL, unresolved blockers and any unverified claims/assets requiring owner approval.

## 16. START NOW
Begin with the read-only project audit, then report your implementation plan and execute end-to-end. Do not request routine approval for every step; only stop for missing indispensable inputs, security-sensitive authorization or irreversible destructive actions. Preserve existing work and deliver a verified live product, not just a visual prototype.
