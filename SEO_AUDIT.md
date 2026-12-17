# Fiora Spaces — Technical SEO Audit

**Audit date:** 16 December 2026
**Scope:** Phase 1 only. This is a read-only audit and no site code was changed.
**Live site audited:** https://www.fioraspaces.com/
**Local source audited:** the repository at `main`, commit `5f17df0` (working tree clean when the audit began)

## How this was measured

| Method | What it covered |
|---|---|
| Source review | Every file under `src/`, `next.config.ts`, `package.json`, `public/` |
| `curl` against production | Status codes, redirects, response headers, the served HTML, `robots.txt`, `sitemap.xml`, the 404 response, image URLs and the image optimiser |
| Parsing the served HTML | Title, meta tags, canonical, headings, links, images and alt text, JSON-LD and visible text |
| Lighthouse 13.8.0, run locally against production | One mobile run and one desktop run. These are **lab** results from one machine, not Google field data |

**Not measured:**
- **PageSpeed Insights:** its keyless API returned `429 quota exceeded`, so I used local Lighthouse instead. Please re-run PSI from the browser before and after the later phases.
- **Search Console and GA4:** I have no access, so indexing status, impressions, queries and real-user Core Web Vitals (INP especially) are unknown.
- **Live vs. local:** the live HTML matches the current source except where noted. It is a cached build (`age` ≈ 41 minutes), so I can't confirm it is the very latest commit.

---

## 1. Website architecture

| Item | Finding |
|---|---|
| Framework | Next.js **16.5.1**, App Router, Turbopack, React 19.3, TypeScript, Tailwind v4 |
| Routes (public) | **Only `/`**. The whole experience is one scrolling page with section anchors `#entrance`, `#living`, `#working`, `#materials`, `#about`, `#contact` |
| Routes (non-page) | `/api/enquiry` (POST only, returns 405 to GET), `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, `/icon.svg` |
| Rendering | The page is statically prerendered (`x-nextjs-prerender: 1`, served from Vercel's cache). All text, headings, image tags and alt text are in the initial HTML. GSAP animates the page after hydration. Nothing important is client-only |
| Metadata | Next Metadata API in `src/app/layout.tsx`. The title, description, canonical, Open Graph, Twitter and robots tags are site-wide. There are no per-route overrides yet because there is only one route |
| Image optimisation | `next/image` through the `/_next/image` optimiser, AVIF then WebP (verified: `content-type: image/avif`). The hero image is preloaded with `fetchPriority="high"` and the other images are `loading="lazy"`. Source images are about 15 MB in `public/images` |
| Sitemap | `src/app/sitemap.ts` generates one URL (the homepage) |
| robots.txt | `src/app/robots.ts` generates `Allow: /`, `Disallow: /api/` and the sitemap line |
| Structured data | One JSON-LD block (`ProfessionalService`) in the root layout |
| Canonical | `alternates: { canonical: "/" }` produces `https://www.fioraspaces.com` |
| Analytics | **None.** No GA4, GTM or any tracker is in the source or in the served HTML |
| SEO dependencies | **None.** Runtime dependencies are `next`, `react`, `react-dom`, `gsap` and `nodemailer` only |
| Site URL source | `NEXT_PUBLIC_SITE_URL`, falling back to `VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000`. Production evidently has the `www` URL set correctly |
| Contact details | `NEXT_PUBLIC_CONTACT_EMAIL`, `_PHONE`, `_WHATSAPP_NUMBER` and `_INSTAGRAM_URL` are **not set in production**, so no phone, email or social link appears anywhere on the live site |

---

## 2. Page-level audit

### 2.1 `/` (the only indexable page)

| Element | Current value | Assessment |
|---|---|---|
| URL | `https://www.fioraspaces.com/` | OK |
| HTTP status | 200 | OK |
| Title | `Fiora Spaces — Architecture and Interior Design in India` (56 chars) | Contains no "Nagpur" and no service words |
| Meta description | `Fiora Spaces is an architecture and interior design studio in Nagpur, India — residential interiors, commercial and office interiors, wooden flooring, custom furniture and complete design-to-execution.` (about 200 chars) | Relevant, but it will be truncated in results. Roughly 150–160 chars is safer |
| Canonical | `https://www.fioraspaces.com` (no trailing slash) | Correct and equivalent to `/`. The sitemap uses the same form |
| Robots meta | `index, follow` | OK |
| Meta keywords | 6 keywords | Ignored by Google. Harmless, but pointless |
| Open Graph | Title, description, URL, site name, `en_IN`, type `website`, image 1200×630 with alt | Complete |
| OG image | A generated PNG (brand motif and wordmark, 85 KB), no photograph | Works. A photographic image would likely perform better when shared |
| Twitter/X | `summary_large_image` with title, description and image | Complete |
| `<html lang>` | `en-IN` | Good |
| H1 | `Spaces shape the way we feel.` (one H1, in the hero) | Good structure, but it carries no descriptive or local signal |
| H2 | `Spaces for the way you live.` → `Places where ideas take shape.` → `Every detail has a place.` → `We believe a space should feel right for the people who use it.` → `Have a space in mind?` | Logical order. They are brand-voice lines, not topical ones |
| H3 | `Start a conversation` (the form heading) | Fine |
| Section eyebrows | `Residential Interiors`, `Corporate & Commercial Interiors`, `Wooden flooring · Stone · Joinery`, plus a "Wooden flooring · supply & installation" line | These carry the service terms, but they are not headings |
| Images | 23 `<img>` tags, all with descriptive alt text. No empty alts | Alt text is genuinely descriptive and not keyword-stuffed |
| Duplicate alt text | Four images appear twice with identical alt text: reception, workspace, private office and lounge | These are the blurred slider backdrops. The decorative copy should have `alt=""` |
| Internal links | Only in-page anchors: `#entrance`, `#living`, `#working`, `#materials`, `#explorations`, `#about`, `#contact` | **`#explorations` points to nothing.** The section is commented out in `Exhibition.tsx`, but `data/experiences.ts` still lists it |
| External links | GeoNames and CC BY 4.0 in the footer | Required attribution, fine |
| Structured data | `ProfessionalService` with name, description, url, `areaServed: Country India`, `address` (locality, region and country only) and `knowsAbout` | Valid and honest. It has no logo, image, `@id`, `sameAs` or contact point |
| Visible text | About 386 words in total | Thin for search. The page is image-led and describes each service in a single line |
| Content quality | Warm, on-brand and truthful. Every image is labelled "Design Concept" or "Material Study" | Good for trust, but gives search engines little to rank on |
| Missing | A keyword-bearing title, any visible mention of "Nagpur" in body copy (it appears only in the footer), phone or email, and service pages | See the findings below |

### 2.2 Other URLs

| URL | Status | Notes |
|---|---|---|
| `/interior-designers-nagpur`, `/journal` | 404 | These do not exist yet (expected, they are planned) |
| Any unknown path | 404 | The 404 body contains `<meta name="robots" content="noindex">` **and** the site's `index, follow` tag, with two `<title>` elements. The 404 status is what matters, so this is low risk, but it is untidy |
| `/api/enquiry` | 405 on GET | Correct. It is blocked in robots.txt |
| `/favicon.ico`, `/apple-touch-icon.png`, `/manifest.webmanifest` | 404 | The SVG icon works, but there is no PNG or ICO fallback |
| `/?utm_source=x` | 200 | The canonical tag keeps these from competing with `/` |

---

## 3. Technical audit

| Check | Result |
|---|---|
| Can Google crawl the site? | Yes. robots.txt allows `/`, and CSS, JS and images are not blocked |
| Indexable? | Yes. There is no `noindex` and no `X-Robots-Tag` on `/` |
| Content in rendered HTML? | Yes. All headings, copy, captions, alt text and form labels are in the static HTML |
| Content hidden behind interaction? | Mostly no. All slide images and captions are in the HTML even though the sliders are drag or click based. The sliders do mean the text for each slide is short |
| Canonical correct? | Yes, to `https://www.fioraspaces.com` |
| Duplicate URLs? | None found. Query strings serve the same page, and the canonical covers them |
| Trailing slash | Consistent. `/` is the only page, and canonical and sitemap use the same form |
| HTTP → HTTPS | Yes (308). HSTS is set (`max-age=63072000`) |
| www vs non-www | Resolves consistently to `https://www.fioraspaces.com/`. But `http://fioraspaces.com` takes **two** hops (→ `https://fioraspaces.com` → `https://www…`) |
| Broken links | One: `#explorations` (the footer link and a navigation highlight rule). No other broken internal links found |
| Image URLs | The sampled originals, optimised variants and OG image all return 200. The optimiser serves AVIF |
| JS errors affecting rendering | None observed. Lighthouse best-practices scored 100 |
| Sitemap | Valid XML with one URL. It has no `<lastmod>`, and `changefreq` and `priority` are ignored by Google |
| robots.txt | Valid and has the correct sitemap URL |
| Analytics | None installed |
| Search Console | Unknown. Verification and sitemap submission can't be confirmed without account access |

### Lighthouse (lab, local run against production, 16 Dec 2026)

| | Mobile | Desktop |
|---|---|---|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| FCP / LCP | 1.1 s / 1.1 s | 0.3 s / 0.3 s |
| TBT / CLS | 30 ms / 0 | 0 ms / 0 |
| Page weight at load | 722 KiB | 755 KiB |

Lighthouse's SEO score only checks mechanical basics (title, description, crawlability). It says nothing about keyword targeting or content depth. The performance numbers are healthy, with a large margin against the 2.5 s LCP and 0.1 CLS targets. INP can't be measured in a lab run. The only flagged opportunity is about 77 KiB of unused JavaScript (a 0.5 score on that single audit).

---

## 4. Findings by priority

### Critical
These stop the site competing for the target searches at all.

1. **There are no pages that can rank for the target keywords.** The site is one URL, so "interior designers in Nagpur", "office interior designers in Nagpur", "wooden flooring in Nagpur" and the rest must all be served by the homepage, which can't plausibly satisfy that many distinct intents. Dedicated service pages (Phase 4) are the single biggest lever.
2. **The title and H1 carry no search terms.** The title says "Architecture and Interior Design in India". It has no "Nagpur", no "interior designers" and no "wooden flooring". The H1 is a brand line.

### High priority
3. **Thin crawlable content.** About 386 visible words, with each service described in one line. "Nagpur" appears only in the footer line and in the meta description, not in body copy.
4. **No public contact details (phone or email), so no business name, address and phone (NAP) data.** This matters most for local SEO and Google Business Profile consistency. It is one environment-variable change once the owner confirms what to publish. The values must come from the owner and must not be invented.
5. **Broken in-page link `#explorations`.** The Design Explorations section was commented out, but the footer still links to it. The bad anchor also affects navigation state. This is a small fix, and it is the only broken link on the site.
6. **Sitemap and internal-link structure can't support more than one page.** Both need to grow with the new pages, and the homepage needs real crawlable links to them. No page links to any other page today.
7. **No analytics, so there is no way to measure organic traffic, form submissions or phone and email clicks.** Search Console status also needs confirming by the owner.

### Medium priority
8. **Title, description and OG copy need tuning.** The proposed title `Fiora Spaces | Interior Designers in Nagpur & Wooden Flooring` is 62 characters and may be truncated in results, so it needs trimming or checking. The current description is about 200 characters.
9. **Structured data is minimal.** It has no `logo`, `image`, `@id` or `sameAs`, and the `areaServed` is the whole country. Narrowing it to Nagpur or Maharashtra needs the owner to confirm the real service area. A service-area business without a public address should stay without an address, and the current locality-only address is acceptable.
10. **Generic image filenames.** Examples are `hero1.jpeg`, `bedroom.jpeg`, `kitchen.jpeg`, `curtain.jpeg` and `joinery.jpeg`. Descriptive names help image search only slightly, so this is a small win. Renaming also changes the optimiser cache path.
11. **The OG image is a generated brand graphic.** It is functional, but a photograph would likely get better engagement on shared links.
12. **Footer is anchor-only.** There is no list of services, no service area and no journal link yet.
13. **Wooden flooring "supply & installation" and "custom furniture" are stated on the page, but the claim needs owner confirmation before service pages repeat it.** I have no basis in the repo to confirm that the studio supplies flooring, rather than only specifying it.

### Low priority
14. Duplicate alt text on four decorative backdrop images (`alt=""` is correct for those).
15. The 404 page contains conflicting robots meta tags and two titles.
16. `http://fioraspaces.com` takes two redirect hops. This is a Vercel domain-config detail, not code.
17. No PNG or ICO favicon fallback and no `apple-touch-icon` or web manifest.
18. `meta keywords` is ignored by Google and can be removed.
19. 18 unused leftover placeholder `.webp` files plus `hero.jpeg` sit in `public/images`. They are not referenced, but they are still deployable and publicly fetchable by URL, which is wasteful rather than harmful.
20. The sitemap has no `lastmod`. It should be added only with real content-change dates, per your brief.
21. About 77 KiB of unused JavaScript flagged by Lighthouse.
22. The image optimiser sends `cache-control: public, max-age=0, must-revalidate` to browsers. The Vercel edge still caches it, so this is minor.

### Already implemented correctly
- HTTPS, HSTS, and `http`/apex/`www` all resolve to the single canonical `https://www.fioraspaces.com/`.
- Static server-rendered HTML, with all content, headings and alt text crawlable.
- A canonical tag, `en_IN` locale, `lang="en-IN"`, and a valid robots meta and robots.txt.
- Complete Open Graph and Twitter metadata, and a working OG image.
- One H1 and a logical H2 order. Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`) with `aria-labelledby`.
- Descriptive, non-stuffed alt text on all 23 images. Every image is truthfully labelled as a concept or study.
- Hero image preloaded with high priority, and everything else lazy-loaded. AVIF/WebP responsive delivery. No layout shift.
- Fonts self-hosted with `font-display: swap` and preloaded.
- No fabricated reviews, ratings, addresses or credentials in the page or the structured data.
- A skip link, reduced-motion support, and a keyboard-accessible form.
- `/api/` is disallowed in robots.txt. The enquiry endpoint has validation, a honeypot and rate limiting.
- Strong lab performance (see the table above).

---

## 5. Things I need from the owner before the later phases

These all block accurate content, so I have not assumed any of them:

1. **Which services are actually offered.** In particular: wooden flooring *supply* as well as installation, engineered wood specifically, custom furniture and modular wardrobes, and villa and 2/3 BHK residential work.
2. **Public contact details to show:** phone, email (`info@fioraspaces.com` is the enquiry recipient, but it isn't published on the site) and WhatsApp.
3. **Service area:** Nagpur only, or Nagpur plus other Maharashtra cities?
4. **Whether there is a public physical studio address.** If not, no address should be published or put in structured data.
5. **Social profile URLs** (Instagram and others) for `sameAs` and the footer.
6. **Real project photography.** The current imagery is labelled as design concepts. Service pages and the journal should use only imagery the studio can describe truthfully.
7. **Access or action:** Google Search Console (DNS TXT verification), a GA4 property and its measurement ID, and a Google Business Profile, which only the owner can create or claim.
8. **Whether the Vercel project has a `*.vercel.app` alias that is publicly reachable.** If it is, it should redirect or be `noindex`ed so it can't compete with the real domain. I could not discover that alias from outside.

## 6. Suggested order for the next phases

1. Small fixes on the homepage: remove the dead `#explorations` link, tune the title and description, and enrich the structured data.
2. Contact details and the footer, once the owner confirms them.
3. Service pages, only for the services the owner confirms, each with real useful content. A page without enough genuine information stays in draft.
4. Sitemap and robots updates, analytics, then the journal foundation.

Nothing beyond this audit has been started.

---

# Update — implementation phase (16 December 2026)

Everything above this line is the original audit, unchanged. This section records what was found
**while implementing**, and the status of each original finding. All results here come from a local
production build (`next build` + `next start`) and headless Chrome. **The live site has not been
redeployed yet**, so none of this is visible at https://www.fioraspaces.com/ until it is.

## New findings (not in the original audit)

| # | Finding | Severity | What was done |
|---|---|---|---|
| N1 | **Soft 404s on dynamic routes.** With Cache Components on, a dynamic route such as `/journal/<slug>` streams its not-found page after a `200` status (with `noindex`). Crawlers can report these as "soft 404". | High | `src/proxy.ts` checks journal slugs before rendering and serves the prerendered not-found page: unknown slugs now return a real **404**. |
| N2 | **Hidden copies of previous pages.** On client-side navigation, Next 16 keeps the previous route mounted but hidden (React Activity). Two `<h1>`s, two `#enquire` sections and two forms were in the DOM after moving between service pages. | Medium | All internal links are plain anchors (full page loads). Every page is static and small, so the cost is negligible, and the homepage's scroll animations always start from a clean load. |
| N3 | **Chapter numbering gap.** Removing the dead `#explorations` chapter left the visible numbers as 01, 02, 03, 05, 06 (the gap already existed on the live site). | Low | About is now 04 and Contact is 05. |
| N4 | **Homepage vs hub page competing for one query.** The brief proposed "Interior Designers in Nagpur" for both the homepage title and the hub page H1. Two pages chasing one query split signals. | Medium | The homepage is the brand page: **"Fiora Spaces \| Interior Design Studio in Nagpur"**. `/interior-designers-nagpur` owns **"Interior Designers in Nagpur"**. Revisit with Search Console data (see `SEO_KEYWORD_STRATEGY.md`). |
| N5 | **About 77 KiB of "unused JavaScript" (Lighthouse).** By size (gzip), the shipped JS is mostly the React DOM / Next runtime (~72 KB), the GSAP core (~54 KB) and ScrollTrigger (~12 KB). GSAP code is "unused" at load only because it runs as the visitor scrolls. The 83 KB city list is already lazy-loaded. | Low | No change. Cutting it would mean cutting the experience, which the brief rules out. |

## Status of the original findings

| Original finding | Status |
|---|---|
| 1. No pages able to rank for the target keywords | **Fixed in code:** five service pages, each 985–1,259 words of original copy. |
| 2. Title and H1 carry no search terms | **Fixed in code:** new title and description. The H1 is now "Interior design studio · Nagpur — Spaces shape the way we feel.", built from the visible eyebrow line plus the brand statement. Nothing is hidden, and the visual design is unchanged. |
| 3. Thin homepage copy | **Partly addressed:** the homepage is image-led by design. It gained crawlable links to every service page (about 386 → 458 words), and the depth now lives on the service pages. |
| 4. No public contact details | **Fixed for email and Instagram** (owner-confirmed, in code). **Phone withheld** until the owner verifies it. |
| 5. Broken `#explorations` link | **Fixed:** removed from `chapters`, the footer and the navigation state. |
| 6. Sitemap and internal links can't support more than one page | **Fixed:** the sitemap lists 6 URLs with real `lastModified` dates. The homepage links to all five service pages, and every service page links to related services, the homepage and its enquiry form. |
| 7. No analytics | **Implemented, inactive:** GA4 with consent, waiting for the owner's real measurement ID. |
| 8. Title and description lengths | **Fixed:** titles are 43–62 characters and descriptions 147–160 characters. All unique. |
| 9. Minimal structured data | **Fixed:** `@id`, logo, image, email, `sameAs` (Instagram), `areaServed` Nagpur, plus `WebSite`, `WebPage`, `BreadcrumbList` and `Service`. The Schema.org validator reported 0 errors and 0 warnings on a service-page graph. |
| 10. Generic image filenames | **Not changed:** low value, and renaming changes image-cache URLs. Revisit when real photography replaces the concepts. |
| 11. OG image is a brand graphic | **Improved:** each service page has its own generated card with its title. Still text-only, deliberately, so concept imagery is never presented as completed work. |
| 12. Anchor-only footer | **Fixed:** Services, Explore and Contact columns plus the service-area statement. |
| 13. Wooden flooring supply claim needs confirmation | **Resolved:** the owner confirmed supply **and** installation. |
| 14. Duplicate alt text on decorative backdrops | **Fixed:** decorative copies use `alt=""`. |
| 15. Conflicting robots tags on the 404 page | **Fixed:** the root layout no longer sets `robots`. 404s have only Next's `noindex` and one title, and there is a branded `not-found` page. |
| 16. Two redirect hops for `http://fioraspaces.com` | **Open:** a Vercel domain setting (Domains → redirect the apex straight to `https://www`). This is not code. |
| 17. No PNG favicon, touch icon or manifest | **Partly addressed:** `public/logo.png` (512×512) was added for structured data. A touch icon and manifest are still open (low priority). |
| 18. `meta keywords` | **Removed.** |
| 19. Unused placeholder images in `public/images` | **Open (low):** not deleted, because they are the owner's files. Safe to remove when convenient. |
| 20. Sitemap without `lastmod` | **Fixed:** real dates, no `changefreq` or `priority`. |
| 21. Unused JavaScript | **Investigated (N5):** no change. |
| 22. Image optimiser `max-age=0` | **Open (low):** Vercel's edge caches regardless. |

## Local verification results (production build)

- **Routes:** `/` and all five service pages return 200. `/journal`, `/journal/<anything>` and unknown paths return 404. `/interior-designers-nagpur/` redirects (308) to the no-slash URL.
- **Metadata:** every page has a unique title and description, a self-referencing canonical, `og:*` and `twitter:*` tags, and no `noindex`.
- **Headings:** exactly one H1 per page, with numbered H2 sections and H3 sub-topics.
- **Links:** no broken internal links and no dead in-page anchors.
- **Images:** no broken images. The only empty alts are the 4 decorative backdrops.
- **Homepage regression:** the "Enter experience" glide, navigation, gallery drag/next/keys, image viewer, Working Spaces slider and form validation all pass. There is no horizontal overflow on mobile, and reduced motion is fine. No console errors.
- **Service pages (desktop and mobile):** no overflow, the form preselects the right project type, FAQs open, keyboard tab order is logical, and content stays visible under reduced motion.
- **GA4 (tested with a fake local ID, requests to Google stubbed):** nothing loads before consent. Queued events are sent only after "Allow". `form_submit` fires only after a successful send (not after a failed one). No personal data reaches GA, and "No thanks" loads nothing.
- **Lighthouse:** see the table below. Local runs against `next start` give lab data only. Re-run PageSpeed Insights on the live URLs after deployment.

### Lighthouse 13.8.0 (local `next start`, headless Chrome, single runs, 16 Dec 2026)

| Page | Mobile perf | Desktop perf | A11y | Best practices | SEO | Mobile LCP | CLS |
|---|---|---|---|---|---|---|---|
| `/` | 95 | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| `/interior-designers-nagpur` | 99 | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| `/residential-interiors-nagpur` | 96 | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| `/office-interiors-nagpur` | 96 | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| `/wooden-flooring-nagpur` | 98 | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| `/custom-furniture-nagpur` | 96 | 100 | 100 | 100 | 100 | 0.9 s | 0 |

**These mobile scores are lower than the morning's 100 because the machine was busier, not because of the changes.** I ran a same-session comparison: three more homepage runs of the new build scored 96, 96 and 98 (TBT 170–250 ms). In the same conditions, the **live site running the old code** scored **84** (TBT 340 ms). Every page is well inside the targets (LCP ≤ 2.5 s, CLS ≤ 0.1). INP needs field data, which comes from Search Console's Core Web Vitals report once there is enough traffic. **Re-run PageSpeed Insights on the live URLs after deployment** for comparable numbers.

## Owner decisions (16 December 2026, after the implementation above)

| Decision | Applied |
|---|---|
| Phone **+91 7219591231** is the verified business number | Shown in the homepage contact section, every service page's enquiry section and the footer as a `tel:` link. Added to the structured data as `telephone`. `phone_click` is now trackable |
| Don't use the word "architecture": the studio is not COA-registered | Removed from the tagline, footer, social image, hub-page copy, `package.json` and README. The business is described as an **interior design studio** everywhere |
| The "how we work" statements flagged for review are fine | No change |
| Service area: **Nagpur only** | "Nagpur and nearby cities" is replaced everywhere by Nagpur. The hub page's "Where we work" section and the "Do you work outside Nagpur?" FAQ now say so plainly |
