# Google Analytics 4 — Setup for fioraspaces.com

## What is already built

The integration is in the code and **switched off**. It needs one real value from the owner: the GA4 measurement ID.

| Behaviour | Detail |
|---|---|
| Off by default | Without `NEXT_GA_MEASUREMENT_ID` there is no analytics code, no banner and no request to Google. The value must look like `G-XXXXXXXXXX`, otherwise it is ignored |
| Consent first | With an ID set, visitors see a small notice and choose **Allow** or **No thanks**. Google's script loads only after **Allow**. The choice is remembered in the browser, and "Analytics preferences" in the footer reopens it |
| No personal data | Events never include names, emails, phone numbers, cities or the enquiry text |
| One page view per page | Sent automatically by Google's tag when it starts on each page (every internal link is a full page load). The site sends no page view of its own, so nothing is counted twice |

Code: `src/lib/analytics.ts` (consent and `track()`), `src/components/analytics/Analytics.tsx` (loader, banner, page views, link clicks).

### Events

| Event | When it fires | Parameters |
|---|---|---|
| `page_view` | Every page load, after consent (sent by Google's tag itself) | GA's standard page location, title and referrer |
| `service_page_view` | Opening one of the five service pages | `service` (the page slug, e.g. `wooden-flooring-nagpur`) |
| `form_start` | First interaction with an enquiry form | `form_name`, `page_path` |
| `form_submit` | **Only after the server confirms the enquiry was delivered.** It does not fire on a failed submission or a validation error | `form_name`, `project_type`, `page_path` |
| `email_click` | Clicking an email link | `link_area` (`footer`, `contact`, `service-enquiry`, `page`), `page_path` |
| `phone_click` | Clicking the phone number (+91 7219591231) | same as above |

Events that happen before the visitor decides (for example a `service_page_view`) are held in memory, sent if they choose **Allow**, and discarded if they choose **No thanks**.

This was verified locally with a test ID, with all requests to Google blocked. The results are in `SEO_AUDIT.md` → "Local verification results".

## Owner steps

### 1. Create the property
1. Go to https://analytics.google.com/ and sign in with the business Google account (ideally the same one that owns Search Console).
2. **Admin** (gear icon, bottom left) → **Create** → **Account**. Name it "Fiora Spaces" and choose the data-sharing settings you're comfortable with.
3. Create a **Property**: name "fioraspaces.com", reporting time zone **India (GMT+05:30)**, currency **Indian Rupee**.
4. Fill in the business details (industry: *Home & Garden* or the closest match; size) → objectives (e.g. *Generate leads*) → **Create**.

### 2. Create the web data stream and get the measurement ID
1. Choose platform **Web**.
2. Website URL `https://www.fioraspaces.com`, stream name "Fiora Spaces website".
3. In **Enhanced measurement**, turn off **Page views → "Page changes based on browser history events"** (the site sends its own page views) and **Form interactions** (the site sends `form_start` and `form_submit` itself; Google's automatic version would count failed submissions too). Leave scrolls and outbound clicks on if you want them.
4. **Create stream**. Copy the **Measurement ID** at the top right, which looks like `G-XXXXXXXXXX`.

### 3. Configure the environment variable

Measurement IDs are public, not secret. Even so, they belong in configuration, not in code.

- **Vercel (production):** Project → **Settings → Environment Variables** → add `NEXT_GA_MEASUREMENT_ID` = your ID, environment **Production** (add *Preview* only if you want preview traffic counted). Then **redeploy** (Deployments → ⋯ → Redeploy). The server reads the value when the pages are built, so changing the variable without a redeploy has no effect.
- **Local (optional):** add the same line to `.env.local` and restart `next dev`. Usually you want local visits *not* counted, so you can leave it unset locally.

### 4. Mark conversions and add custom dimensions
1. Admin → **Events**. Once `form_submit` has fired at least once (it can take up to 24 hours to appear), switch on **Mark as key event**. This is your enquiry conversion.
2. Admin → **Custom definitions** → **Create custom dimension**, event-scoped, for each of `service`, `project_type`, `link_area` and `form_name`. Without these the parameters are collected but can't be used in reports.
3. Admin → **Data retention** → set event data retention to **14 months**.

### 5. Test in DebugView
1. Install the **Google Analytics Debugger** Chrome extension and turn it on.
2. Open https://www.fioraspaces.com/wooden-flooring-nagpur and click **Allow** on the notice.
3. In GA: Admin → **DebugView**. Within a few seconds you should see `page_view` and `service_page_view`.
4. Click into the enquiry form: you should see `form_start`. Click the email address: `email_click`. Click the phone number: `phone_click`.
5. To test `form_submit`, send a real test enquiry (it will arrive in the info@fioraspaces.com inbox). The event appears only after the message is actually delivered.

### 6. Check real-time traffic
**Reports → Realtime**: open the site on your phone (choose **Allow**) and you should appear within about 30 seconds.

## Privacy

- India's Digital Personal Data Protection Act, 2023 applies to personal data of visitors in India. Analytics cookies are why the site asks first.
- **Recommended before turning GA on:** add a short privacy notice page explaining that the enquiry form's details are used only to reply, and that Google Analytics is used if the visitor allows it. The site has no privacy page yet. Its wording should come from the owner, ideally reviewed by someone qualified.
- Don't send any form content to GA. The code already prevents this, so keep it that way if events are added.

## Not done, and why

- **No measurement ID was invented or committed.** Analytics stays inactive until the owner adds a real one.
- **Google Tag Manager isn't used.** One GA4 property doesn't need it, and adding both would risk double tracking.
