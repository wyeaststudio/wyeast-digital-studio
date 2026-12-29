This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Sanity setup

1. Copy `env.example` to `.env.local` and fill in the values. `.env.local` is git-ignored, so never commit tokens.
2. **Draft mode / Visual Editing:** in [sanity.io/manage](https://sanity.io/manage) → API → Tokens, create a **Viewer** token and set it as `SANITY_API_READ_TOKEN` in `.env.local` and in Vercel. Then open `/studio` → Presentation.
3. **Publish webhook** (content updates without a redeploy): generate a random secret (`openssl rand -hex 32`) and set it as `SANITY_REVALIDATE_SECRET`. Then go to sanity.io/manage → API → Webhooks → Create:
   - URL: `https://<your-domain>/api/revalidate` · Method: `POST` · Trigger on: create, update, delete
   - Filter: `!(_id in path("drafts.**"))`
   - Projection: `{_type, "slug": slug.current}`
   - Secret: the same value as `SANITY_REVALIDATE_SECRET`
4. **Types:** after changing schemas or GROQ queries, run `npm run typegen` and commit the updated `sanity.types.ts`.
5. **Site shell content:** the header and footer come from the `siteSettings` and `navigation` singletons (Studio → "Site settings" and "Navigation"). To create them in a new dataset, run `npx sanity documents create sanity/seed/shell.json --missing` (`--missing` never overwrites existing documents). Without them, the site still renders a minimal header and footer.
6. **SEO and FAQ content:** `sanity/seed/seo.json` holds six interim Home FAQ documents and the "SEO and business" values for `siteSettings` (Home title, default description, business description, Portland, OR, and areas served). Run `npx sanity documents create sanity/seed/seo.json --missing` to create missing documents without overwriting existing content. `--missing` skips `siteSettings` if it already exists; enter only the approved Home title in Studio → "Site settings" → "SEO and business" for an existing dataset. Do not apply the full seed with `--replace`: it overwrites both site settings (including social links) and all six FAQs, discarding any edited questions and answers. The Home FAQ and title fixtures contain realistic interim copy; final approval belongs to 011. Global default/business descriptions and other placeholder content remain launch-readiness work in 011.
7. **Page-builder content (004/006/008):** obtain explicit owner authorization for the target dataset before importing. Check published, draft, and release-version document IDs and slugs against `sanity/seed/pages.json`, including the `services` and `about` slugs, using the raw perspective. `--missing` checks IDs, not slugs or draft IDs: stop and resolve collisions with the owner rather than creating duplicate routes or overwriting editor content. After the FAQ seed and collision check, run `npx sanity documents create sanity/seed/pages.json --missing`, then `npx sanity exec scripts/seed-hero-image.ts --with-user-token` using a Sanity account with write access. This creates the Home page singleton with seven sections, including its copy-only booking placeholder, the noindex `page-builder-demo` page (all eight blocks), the Services overview page, the About page, and a clearly labelled example testimonial. The image script uploads `sanity/seed/hero-placeholder.jpg` only if a hero needs an image and never replaces an existing image. Re-running either command preserves existing editor content; `--missing` does not apply the updated interim content to existing documents. For an existing dataset, use targeted Studio edits for the Home sections and capability links, Services page, Home description, six referenced FAQ records, and `homeTitle`; never replace the full shared singleton. Inspect existing About content and obtain explicit owner authorization before a revision-guarded, field-scoped update; preserve drafts, release versions, and unrelated content. Home and published Page documents render through the page builder at `/` and `/{slug}`. The About copy is provisional and requires final owner approval in 011. The 2400 × 1350 decorative gradient and interim Home copy are for implementation/review only; the hero must use an owner-approved licensed photo and the copy must receive final approval before launch. The example testimonial remains a demo placeholder for 011.

   The split-text block has two editable columns that stack on mobile. Rich-text sections can also use the primary surface, opt into left-aligned content, and enable the hero's gradient and decorative pattern on the primary surface; existing sections remain centered without the gradient by default.
8. **Service content (006):** before importing, use an authenticated query with the `raw` perspective to check every FAQ ID in `sanity/seed/service-faqs.json` and every service ID and slug in `sanity/seed/services.json` against published, draft, and release-version documents in the target dataset. An existing service with a matching slug but a different ID is a collision, even though `--missing` would import it; an existing draft or release version is also a conflict. Stop and ask the owner to resolve conflicts before importing. With separate authorization, create missing FAQ documents first using `npx sanity documents create sanity/seed/service-faqs.json --missing`, then create missing services using `npx sanity documents create sanity/seed/services.json --missing`. The service descriptions, benefits, FAQs and `/services` overview copy are explicitly provisional; final inventory and copy approval remain launch gates for 011. Existing services need targeted updates to their benefits and FAQ references; `--missing` does not update them. Preserve editor content and do not use `--replace`.

Cache tags follow `<_type>` and `<_type>:<slug>` (see `src/sanity/fetch.ts`). Local production builds reuse fetched content from `.next/cache`; if you change content without the webhook, run `rm -rf .next/cache` before `npm run build`.

## Inquiry delivery (009)

The shared form uses T12's approved privacy notice and guarded `POST /api/contact` workflow. Delivery remains disabled by default; do not enable collection until the separately authorized T13 service checks pass.

- Use the server-only placeholders in `env.example`. Put real local values in ignored `.env.local` and deployed values in the hosting provider's secret store, never in source, chat, logs, screenshots, client props, or `NEXT_PUBLIC_*` variables. `.env` and `.env.*` are ignored, apart from the example exception. No real provider credentials are needed to build or run unit tests.
- `CONTACT_FORM_ENABLED` defaults off; only exactly `true` enables processing. Leave it empty or set it to `false` to disable delivery immediately. Invalid/partial configuration, an unsupported host, or provider outages return unavailable rather than bypassing safeguards.
- Set `CONTACT_ALLOWED_ORIGINS` to a comma-separated list of exact HTTPS origins, for example `https://wyeast.studio`, without paths or trailing slashes. Preview hosts must be explicitly listed, never wildcarded. Local HTTP loopback origins are permitted only under `npm run dev`, which ignores forwarded-address headers and uses one shared local rate-limit identity. A non-Vercel production server intentionally cannot send.
- Generate a dedicated `CONTACT_FORM_SECRET` with `openssl rand -hex 32` and store the resulting 64-character hex value securely. It keys pseudonymous rate-limit identifiers and email retry keys. Coordinate rotation with disabling sends and the 24-hour provider retry window: changing it resets identities and can defeat deduplication for pending retries. Rotate provider keys by replacing the server secret and revoking the old credential in the provider console.
- Create a Resend **sending-only** API key scoped to the studio's verified domain where available, and set `RESEND_API_KEY`. The sender and recipient are fixed to `contact@wyeast.studio`; visitor input controls neither. Verify `wyeast.studio` using Resend's prescribed DNS records without replacing existing inbound mailbox MX records. Account creation, DNS changes, real test email, and deployment changes require separate authorization.
- Set `UPSTASH_REDIS_REST_URL` to the database's exact HTTPS `*.upstash.io` origin and `UPSTASH_REDIS_REST_TOKEN` to its write-capable REST token. Credentials go only in the Authorization header, never URL parameters. Use one shared database/primary for this feature, not independent per-instance quotas.
- Rate limiting uses an atomic Redis script and Redis time: five attempts per client per UTC-aligned 15-minute window and 50 attempts globally per UTC-aligned hourly window. Boundary bursts across adjacent windows are possible. Counters expire at the end of their windows; only HMAC address digests, counts, and window metadata are stored. Development, preview, and production have separate namespaces. Invalid payloads and filled honeypots consume the budget. A `429` includes `Retry-After`; Redis failures block sending.
- On Vercel, the endpoint trusts only the platform-owned `x-vercel-forwarded-for` single IP address, not alternate forwarded headers. Verify overwrite behavior on the intended deployment before enabling. Origin checks are not authentication and cannot stop a script that forges headers; honeypots and quotas are abuse controls, not a guarantee against spam or denial of service.
- The JSON contract contains exactly `name`, `email`, `company`, `website`, `message`, `honeypot` (empty), `submissionId` (a random v4 UUID), and `submittedAt` (integer Unix milliseconds). Bodies are capped at 16 KiB while streaming. Retry unchanged values with the same UUID/timestamp for at most 23 hours; never automatically resend. Changes require a new intentional attempt. Accepted responses mean Resend accepted the request, not that an inbox received it.
- T12 publishes the approved inline privacy notice: inquiry messages remain in the mailbox for one month, with privacy/deletion requests directed to the owner-approved address. Mailbox retention is an operational responsibility, not automatic deletion by this application. Resend and Upstash also apply their own retention policies.
- Before enabling, verify sender DNS, credentials, actual hosting headers, trusted origins, quotas/billing alerts, failure recovery, the privacy notice and retention practice, and one separately authorized test email with confirmed receipt/Reply-To behavior. Then obtain explicit owner enablement approval. Local mocks do not establish real delivery.
- Focused endpoint checks: `npm run test -- src/app/api/contact/route.test.ts src/lib/contact-validation.test.ts src/lib/contact-server.redis.test.ts`. The four real Redis integration tests require `redis-server` and `redis-cli` on PATH; otherwise Vitest explicitly skips them. They start and stop a disposable server using a private Unix socket, no TCP port, and no persistence. They never connect to the configured Upstash database. `npm run check` and Playwright's standalone web server use synthetic contact configuration to render the enabled UI; browser requests are intercepted in UI tests, and endpoint guard tests reject untrusted origins before providers. These test values never authorize or contact live services.

## Quality checks

- `npm run check` runs lint, typecheck, unit tests (Vitest), build, end-to-end and accessibility tests (Playwright + axe), and Lighthouse CI on Home, About, Contact, Services, one service detail, and the builder demo, mobile and desktop. Indexable routes require 100 in every category. The intentionally noindex demo has the sole exception in [constitution §6](specs/constitution.md): its expected crawlability/SEO-category findings are warnings; all other applicable SEO audits and the other three category scores remain blocking at 100. All six routes also enforce LCP ≤ 2.5 s and CLS ≤ 0.1. Contact test builds use synthetic server values; form browser tests intercept all submissions and endpoint guard tests reject untrusted origins. If port 3000 is busy, use `PORT=3100 npm run check`.
- The isolated About publication lifecycle test writes and deletes temporary documents in the public `test-about-008` dataset. Obtain explicit owner authorization for those writes and cleanup before each testing effort. It requires the seeded About fixture, an authenticated Sanity CLI session, and no existing documents or slug collisions for its temporary IDs. Build with `NEXT_PUBLIC_SANITY_DATASET=test-about-008 npm run build`, then start a local server with `PORT=3211 NEXT_PUBLIC_SANITY_DATASET=test-about-008 SANITY_REVALIDATE_SECRET=<local-test-secret> npm run start`. In another terminal, run `NEXT_PUBLIC_SANITY_DATASET=test-about-008 SANITY_REVALIDATE_SECRET=<local-test-secret> npx sanity exec scripts/test-about-publication.ts --with-user-token -- --confirm-test-document-deletion`. Use the same disposable local secret in both commands; do not use a production secret. The script refuses collisions and uses revision guards for cleanup. Never run it against production.
- `npm run ux:screens -- <feature> <routes...>` captures UX review screenshots (375, 768, 1280, and 1920 px, light and dark) from a running server into `specs/<feature>/review/screenshots/`.
- **GitHub Actions** (`.github/workflows/check.yml`) runs `npm run check` on every PR and on pushes to `main`. Add these repository secrets (Settings → Secrets and variables → Actions): `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_API_READ_TOKEN`, `SANITY_REVALIDATE_SECRET`. Then enable branch protection on `main` with the **check** status required.

## Launch Readiness Checklist

Before shipping a client project from this template, review the following:

- Set `NEXT_PUBLIC_SITE_URL` to the production origin, and fill Studio → "Site settings" → "SEO and business" (home title, descriptions, location, social links). Replace all placeholder copy.
- Review `AI_TRAINING_AGENTS` in `src/lib/seo/robots.ts`: AI training crawlers are blocked; search engines and AI search and answer agents are allowed.
- Confirm the sitemap and social share images are appropriate for the launch brand.
- Complete the deferred 005 Home copy/photo approval and UX review; replace the page-builder hero gradient with a licensed photo and review final Figma Home copy before launch. Remove or replace the example testimonial. Keep the demo page noindex.
- Verify accessibility basics such as semantic headings, keyboard focus visibility, and skip links.
- Ensure HTTPS, CSP, and security headers are enabled in the production environment.
- Review analytics, consent, and any forms or APIs before public launch.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
