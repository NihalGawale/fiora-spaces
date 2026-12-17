# Google Search Console — Setup for fioraspaces.com

Search Console is how you see whether Google can crawl and index the site, which searches show it, and what goes wrong. **Only the owner can verify it.** It needs access to the domain's DNS, and no token can be prepared in advance.

> **Do these steps after the SEO changes are deployed.** Before that, the live site still has one page and the old sitemap.

## Before you start (already checked)

| Check | Status |
|---|---|
| Site served over HTTPS | Yes. `http://` redirects to `https://` and HSTS is on |
| One canonical hostname | `https://www.fioraspaces.com`. The apex and `http` versions redirect to it (308) |
| Sitemap | `https://www.fioraspaces.com/sitemap.xml`. After deployment it lists the homepage and the five service pages |
| robots.txt | `https://www.fioraspaces.com/robots.txt` allows everything except `/api/` and names the sitemap |
| Important pages indexable | No `noindex` on the homepage or service pages. Each has a self-referencing canonical |

## 1. Add and verify the property (Domain property, DNS TXT)

A **Domain property** covers `www`, the apex, `http` and `https` in one place, so it is preferred.

1. Open https://search.google.com/search-console/ and sign in with the Google account that should own the property. Use a business account the owner controls, not a personal account of a contractor.
2. **Add property** → choose **Domain** (the left option) → enter `fioraspaces.com` (no `www`, no `https://`) → **Continue**.
3. Google shows a **TXT record** that starts with `google-site-verification=`. Copy it. *(It is unique to your account. Never use a value from anywhere else.)*
4. Add it where the domain's DNS is managed:
   - If the domain uses **Hostinger nameservers**: hPanel → **Domains** → `fioraspaces.com` → **DNS / Nameservers** → **DNS records** → add a record of type **TXT**, name/host `@`, value = the copied text, TTL default.
   - If the domain uses **Vercel nameservers**: Vercel → your team → **Domains** → `fioraspaces.com` → add a **TXT** record with name `@` and the copied value.
   - Not sure which? Check which nameservers the domain uses in hPanel → Domains. Vercel's look like `ns1.vercel-dns.com`.
5. Wait for DNS to propagate. It is often minutes, but can take up to 48 hours.
6. Back in Search Console, click **Verify**. If it fails, wait and try again. **Leave the TXT record in place permanently**, because removing it un-verifies the property.

*Alternative (URL-prefix property):* if DNS access is impossible, a URL-prefix property for `https://www.fioraspaces.com/` can be verified with an HTML meta tag. Next supports it through `metadata.verification.google` in `src/app/layout.tsx`. Send the real token and it can be added. Don't paste a made-up value.

## 2. Submit the sitemap

1. Search Console → **Sitemaps** (left menu).
2. Under *Add a new sitemap*, enter `sitemap.xml` (the field already shows the domain) → **Submit**.
3. The status should become **Success**, with **6 discovered pages**. "Couldn't fetch" right after submitting is common; check again the next day.

Submit it once. You don't need to resubmit after every change, because Google re-reads it regularly. Resubmit only if you change its URL.

## 3. Inspect and request indexing (selectively)

For each URL below: paste it into the **search bar at the top** (URL Inspection) → wait for the result → if it says *URL is not on Google*, click **Test live URL** → if the live test passes, click **Request indexing**.

1. `https://www.fioraspaces.com/`
2. `https://www.fioraspaces.com/interior-designers-nagpur`
3. `https://www.fioraspaces.com/residential-interiors-nagpur`
4. `https://www.fioraspaces.com/office-interiors-nagpur`
5. `https://www.fioraspaces.com/wooden-flooring-nagpur`
6. `https://www.fioraspaces.com/custom-furniture-nagpur`

Things to check in the live test:
- **Page fetch: Successful** and **Indexing allowed: Yes**.
- **User-declared canonical** is the same URL.
- The screenshot ("View tested page") shows the real content.

Rules:
- Request indexing **once per URL**. Repeating it doesn't speed anything up, and there is a daily quota.
- **Requesting indexing does not guarantee indexing.** Google decides what to index and when, and new pages on a young site can take days to weeks.
- Only re-request after a *significant* content change to that page.

## 4. Monitor (monthly, or weekly in the first two months)

| Report | Where | What to look for |
|---|---|---|
| **Page indexing** | Indexing → Pages | The six URLs should move into *Indexed*. Read the reason for anything under *Why pages aren't indexed*. "Crawled – currently not indexed" on a new page usually just needs time and links. "Duplicate without user-selected canonical" or "Soft 404" would indicate a problem |
| **Sitemaps** | Indexing → Sitemaps | Status *Success*, discovered count = the pages in the sitemap |
| **Performance** | Performance → Search results | Queries, clicks, impressions, CTR and position, filtered to the *Page* or by *Country = India*. This is the real keyword data the keyword strategy is waiting for |
| **Core Web Vitals** | Experience → Core Web Vitals | Field data from real Chrome users. It appears only once there is enough traffic |
| **HTTPS** | Experience → HTTPS | All URLs should be HTTPS |
| **Enhancements** | e.g. Breadcrumbs | Structured-data errors. Breadcrumbs should show the five service pages as valid |
| **Manual actions / Security issues** | Security & manual actions | Should always say *No issues detected* |

Turn on email notifications in Settings → **Email preferences**, so indexing problems arrive in the inbox.

## 5. Add people without sharing the password

Settings → **Users and permissions** → **Add user** → their Google email → *Full* (for a developer or SEO) or *Restricted* (read-only). Keep the owner as **Owner**.

## What not to claim

- "Submitted" does not mean "indexed". Use the *Page indexing* report as evidence.
- Do not claim ranking improvements without *Performance* data showing them.
