# Fiora Spaces

An interactive **interior design exhibition** for Fiora Spaces (Nagpur, India): large images,
minimal words, natural geometry and thoughtful movement.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger + ScrollToPlugin
· `next/font` (Fraunces + Manrope). One animation library only (GSAP) — no element is driven by two.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
npm run lint · npm run typecheck
```

---

## The experience

Entrance → **01 Living Spaces** → **02 Working Spaces** → **03 Materials** → **04 Design Explorations** → **05 About** → **06 Contact**

| Pattern | Where | How it works |
| --- | --- | --- |
| **Enter** | Entrance | “Enter experience” opens the framed photograph to the edges, blooms a ring of golden-angle seeds across it, then glides to Living Spaces. Scroll also drifts the image away. |
| **Threshold** | start of each chapter | A CSS-`sticky` stage; as you scroll, a small window onto the next space opens (clip-path + scale, scrubbed) until the photograph fills the screen and the title arrives. Never traps scrolling. |
| **Horizontal exploration** | Living, Materials | Native scroll-snap sequence. Swipe / trackpad / mouse-drag / ← → / Home / End / buttons. Vertical page scroll is never captured. |
| **Spatial slider** | Working Spaces | One large frame; mask-reveal + layered image movement between spaces. Swipe, ← →, index rail, buttons. |
| **Image expansion** | every image | Click any photograph: it grows from its thumbnail to fill the viewport (FLIP, transform-only), with prev/next, swipe, Esc, focus trap, focus return. |
| **Natural geometry** | everywhere, subtly | `NaturalGeometry` draws seeds at the golden angle (137.5°, Vogel’s model) in SVG — entrance bloom, threshold connectors, progress rosette, brand mark, favicon, OG image. No literal flowers. |
| **Navigation** | always | Floating wordmark (back to start), Explore / About / Contact, a progress rosette that fills with scroll and a full-screen menu on mobile. |

**Mobile is its own experience:** full-bleed portrait thresholds, swipe sequences, a full-screen menu with large touch targets,
no pinned horizontal scrolling, lighter reveals (parallax is desktop-only).
**Reduced motion:** all choreography is skipped (`gsap.matchMedia`), tall scroll tracks collapse to a single screen and every
image/title is simply visible; the enter button jumps straight to Living Spaces.
**No-JS:** all content and images render server-side and are visible.

Animations are initialised lazily — only when an element is within ~1 screen of the viewport (`whenNear` in `src/lib/gsap.ts`) —
and every timeline/ScrollTrigger is created inside `gsap.matchMedia()` and reverted on unmount.

## Project structure

```
src/
  app/                 layout.tsx (fonts, metadata, JSON-LD) · page.tsx · api/enquiry/route.ts
                       icon.svg · opengraph-image.tsx · robots.ts · sitemap.ts
  components/
    experience/        Entrance · LivingSpaces · WorkingSpaces · Materials · DesignExplorations · AboutFiora · Contact · Exhibition · Footer
    navigation/        ExhibitionNavigation · ExperienceProgress (progress rosette)
    animations/        SectionTransition · HorizontalGallery · SpatialSlider · ImageExpansion · ImageReveal(Reveal) · Parallax · NaturalGeometry
    ui/                Button · ImageFrame · MinimalCaption · EnquiryForm · EnquiryLink · Wordmark
  data/                site.ts · images.ts · experiences.ts · projects.ts   ← all copy + imagery lives here
  hooks/               useReducedMotion · useIsomorphicLayoutEffect
  lib/                 gsap.ts (plugin registration, matchMedia queries, whenNear) · animations.ts (scrollToId) · utils.ts (phyllotaxis)
public/images/         hero · residential · commercial · materials · concepts · details · brand
scripts/               generate-placeholders.mjs
```

Colour tokens (Tailwind theme in `globals.css`): `ivory #F7F4ED` · `sand #E7DDCE` · `charcoal #39372F` · `olive #61530E` · `sunflower #F5AE02`.
Yellow is used only for buttons, indicators and small highlights.

## Replacing the placeholder imagery

All current images are **generated illustrations**, labelled “Design Concept / Material Study / Spatial Exploration”
so the site never passes them off as completed work. To use real photography:

1. Export WebP (or AVIF/JPG) at ~2400 px wide for landscape, ~1600×2000 for portrait. Keep files under ~400 kB — Next.js
   re-optimises and serves responsive sizes automatically.
2. Save over the existing file in `public/images/<folder>/` **or** add a new file and edit its entry in
   [`src/data/images.ts`](src/data/images.ts) (`src`, `alt`, `width`, `height`, `caption`, `label`, `tone`). `width`/`height`
   only reserve space (no layout shift); `tone` is the colour shown while loading.
3. Write meaningful `alt` text. Change `label` to `"Completed Project"` **only** for genuinely completed, client-approved work.
4. To add or reorder images in a sequence, edit the arrays in [`src/data/experiences.ts`](src/data/experiences.ts). The galleries adapt to any count.
5. Once the site shows real work, set `showConceptNote: false` in `src/data/site.ts` to remove the footer disclaimer.

**Completed projects:** add them to `completedProjects` in [`src/data/projects.ts`](src/data/projects.ts). A “Completed work” sequence appears
in Design Explorations automatically; while the array is empty nothing is shown. No project, client, testimonial, location or statistic has been invented.

Regenerate the placeholders any time with `npm run images:placeholders`.

## Typography

Fraunces (headlines) and Manrope (interface) are loaded through `next/font/google`, which downloads and self-hosts them at build
time (no runtime request to Google). No brand font files were supplied. To use licensed local files instead, put the `.woff2` files in
`src/fonts/` and swap the two constructors in `src/app/layout.tsx` for `next/font/local`, keeping the `--font-fraunces` / `--font-manrope` variable names.

## Enquiry form

The form posts to `/api/enquiry`, which validates server-side (plus a honeypot and a small per-instance rate limit) and then hands
the message to the first provider that is fully configured:

* **SMTP** (e.g. a Hostinger mailbox) — `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ENQUIRY_TO_EMAIL`
* **Resend** — `RESEND_API_KEY`, `ENQUIRY_TO_EMAIL`, `ENQUIRY_FROM_EMAIL`
* **Webhook** — `ENQUIRY_WEBHOOK_URL` (Formspree, Make, Zapier, n8n …)

For this site enquiries go to `info@fioraspaces.com` (`ENQUIRY_TO_EMAIL`), sent through that mailbox's SMTP; the setup notes are in `.env.example`.

The visitor sees “Thank you” **only** when the provider accepted the message. With nothing configured the API answers `503 not_configured`
and the UI states plainly that the message was **not** sent — it never pretends. See `.env.example`.

Contact details live in `src/data/site.ts`. The owner-confirmed email (`info@fioraspaces.com`), phone (`+91 7219591231`) and
Instagram profile are the defaults (an env variable can override them). WhatsApp is shown only if `NEXT_PUBLIC_WHATSAPP_NUMBER`
is set. There is no public studio address, and none is published. The service area is Nagpur only.

## SEO

- **Pages:** the immersive homepage plus five service pages — `/interior-designers-nagpur`, `/residential-interiors-nagpur`,
  `/office-interiors-nagpur`, `/wooden-flooring-nagpur`, `/custom-furniture-nagpur`. Their copy is in `src/data/services.ts`
  (one object per page) and the layout is `src/components/content/ServicePage.tsx`.
- **Metadata:** every page calls `pageMetadata()` (`src/lib/seo.ts`): unique title/description, self-referencing canonical,
  Open Graph/Twitter, plus a per-route generated `opengraph-image`.
- **Structured data:** site-wide `ProfessionalService` + `WebSite` (layout); `WebPage` + `BreadcrumbList` + `Service` on each service
  page; `BlogPosting` on journal articles. Confirmed facts only (name, email, verified phone, Instagram, Nagpur) — no street address, hours, ratings or reviews.
- **Sitemap / robots:** `src/app/sitemap.ts` lists canonical pages with real `lastModified` dates (change `updated` in
  `services.ts` / `homeUpdated` in `site.ts` when content genuinely changes). `robots.ts` allows everything except `/api/`.
- **Journal:** `src/data/journal.ts` holds published articles only. While it is empty `/journal` returns 404 and is not linked or
  listed anywhere. Topics and outlines: `SEO_CONTENT_ROADMAP.md`.
- **Analytics:** GA4 loads only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set **and** the visitor allows it (`GA4_SETUP.md`).
- **Links:** internal links are plain anchors (full page loads) on purpose, so the homepage's scroll animations always start clean
  and no hidden copy of a previous page stays in the DOM.
- Docs: `SEO_AUDIT.md`, `SEO_KEYWORD_STRATEGY.md`, `SEARCH_CONSOLE_SETUP.md`, `GA4_SETUP.md`, `LOCAL_SEO_SETUP.md`,
  `SEO_CONTENT_ROADMAP.md`, `SEO_MONTHLY_REPORT_TEMPLATE.md`.

## Git & GitHub

This directory is already its own Git repository (nothing is shared with any previous project). A remote has **not** been created or
connected. When you are ready:

```bash
# with the GitHub CLI
gh repo create fiora-spaces --private --source=. --remote=origin --push

# or manually: create an empty repo named fiora-spaces on github.com, then
git remote add origin git@github.com:<your-user-or-org>/fiora-spaces.git
git branch -M main
git push -u origin main
```

## Deploy on Vercel

1. Push the repo to GitHub (above), then **Vercel → Add New → Project → Import** `fiora-spaces`. Framework preset: *Next.js* (auto-detected; no `vercel.json` needed). Build command `next build`, Node 20+.
2. **Settings → Environment Variables** (Production, and Preview if you want): `NEXT_PUBLIC_SITE_URL`, the enquiry provider variables, and any public contact details from `.env.example`.
3. Deploy. Add your domain under **Settings → Domains**, then set `NEXT_PUBLIC_SITE_URL` to it and redeploy so canonical/OG/sitemap URLs are correct.
4. Submit a test enquiry on the live site and confirm it arrives.

CLI alternative: `npx vercel` (preview) · `npx vercel --prod`.

## Quality notes

Lighthouse (production build, headless Chrome): **mobile** Performance 99–100, Accessibility 100, Best Practices 100, SEO 100 ·
**desktop** 100 / 100 / 100 / 100, CLS 0. Exercised in headless Chrome: enter transition, nav and menu, gallery (buttons + arrow keys), slider (rail + arrow keys), image viewer
(open, navigate, Esc, scroll-lock), form validation and the not-configured submit path, `prefers-reduced-motion`, 390 px / 1440 px layouts
(no horizontal overflow) and a clean console. Not yet tested: real devices/Safari, and delivery against a live Resend/webhook account.
