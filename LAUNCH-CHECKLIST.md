# Gastech: launch checklist

What is finished in the code, and what only a person with the client's accounts can do.
Nothing below needs more development. Each step says who does it and how to check it worked.

## 1. Environment variables (on whichever host runs the live site)

The Vercel copy (`gas-tech-website.vercel.app`) is for internal review only; the live host is not decided yet. The site needs a host that runs a Node server (`npm ci && npm run build && npm start`), because the enquiry form is a server route. Set these as environment variables of that server process (the host's panel, Docker env, or a private file the process reads). All are listed in `.env.example`.

| Variable | What it does | Needed for launch |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The real address, e.g. `https://gastechcombustions.in`. Drives canonical links, sitemap, robots, JSON-LD and the social preview image. Until it is set these all point at the wrong host. | Yes |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (+ `SMTP_PORT`, default 587) | Emails each enquiry to sales@ or technical@ through the company's own mailbox. Works on any host. `ENQUIRY_FROM` is optional here (it defaults to `SMTP_USER`). See section 4. | One delivery route |
| `ENQUIRY_WEBHOOK_URL` (+ `ENQUIRY_WEBHOOK_TOKEN`) | The ERP / CRM. Each enquiry is POSTed as JSON (fields: `source, receivedAt, to, type, product, sourceUrl, fullName, company, email, phone, message`). | One delivery route |
| `RESEND_API_KEY` + `ENQUIRY_FROM` | The same email through Resend instead (see section 4 for the DNS records). | One delivery route |
| `ENQUIRY_DRY_RUN=1` | Review-session mode: nothing is sent, the visitor still sees "thank you". **Remove before launch.** | No |
| `NEXT_PUBLIC_SENTRY_DSN` | Turns on error reporting (section 3). | Recommended |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Upload readable stack traces at build time. | Recommended |

**The form now refuses honestly.** If no delivery route is set in production, the form shows "not switched on yet, please email sales@..." instead of "thank you" and dropping the lead. Use `ENQUIRY_DRY_RUN=1` only while the client is reviewing.

## 2. Domain and DNS (Cloudflare)

What was checked on 2027-01-02 from public DNS:

- `gastechcombustions.in` is **already on Cloudflare** (name servers `jean.ns.cloudflare.com` and `nero.ns.cloudflare.com`), with the web records proxied (orange cloud). The old site currently answers **HTTP 530** (Cloudflare: origin cannot be reached), so nothing live is lost by switching it.
- Mail is **Microsoft 365** (`MX gastechcombustions-in.mail.protection.outlook.com`). **Do not touch MX records.**
- SPF is `v=spf1 include:spf.protection.outlook.com -all`. DMARC is `p=quarantine`. A Brevo verification TXT record exists.
- No Microsoft DKIM selector (`selector1._domainkey`) was found. Worth enabling in the Microsoft 365 admin centre so client mail is signed.

Steps (client gives access to Cloudflare; see items 5 to 8 in the client document). Steps 1 to 3 are written for Vercel and will change with the real host: use the host's own instructions for which records to create, and keep the rest.

1. In Vercel: Project > Settings > Domains > add `gastechcombustions.in` and `www.gastechcombustions.in` (make one redirect to the other). Vercel then shows the exact DNS records to create. Historically: `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`; use what the dashboard shows.
2. In Cloudflare > DNS: replace the existing `@` and `www` web records with those. Leave MX, SPF and every other TXT alone.
3. Proxy status: **DNS only (grey cloud)** is the simplest and what Vercel recommends. Keep the orange cloud only if you want Cloudflare's firewall in front; then also do step 5.
4. Set `NEXT_PUBLIC_SITE_URL`, redeploy, and run the checks in section 5.
5. If proxied (orange cloud), in Cloudflare set:
   - SSL/TLS mode **Full (strict)**; **Always Use HTTPS** on.
   - Turn **off**: Rocket Loader, Auto Minify, Email Address Obfuscation, Mirage, Polish, Web Analytics auto-inject. Rocket Loader breaks the page scripts; email obfuscation rewrites the `mailto:` links; the analytics script is blocked by the site's security policy.
   - Caching: default is fine (HTML is not cached; images and fonts respect the site's one-day header). After replacing a photo under the same file name, purge that URL.
   - Security > WAF > Rate limiting: one rule, path `/api/enquiry/`, method POST, about 5 requests per 10 minutes per IP. This is the real spam wall; the in-code limiter is only a brake.
     (The in-code brake reads the visitor address from Cloudflare's `cf-connecting-ip` header when the proxy is on, and from the standard `x-forwarded-for` header otherwise, so it also works in both modes.)
   - Optional: Turnstile (free) on the enquiry form if spam appears. Not built; say so and it is a small addition.

## 3. Sentry (error monitoring)

Already wired and **off until a DSN is set**. It costs nothing on a normal page view: the browser part is only downloaded when an error actually happens. It sends errors only: no tracing, no session replay, no cookies, no headers, no request bodies (the enquiry form carries personal data), no query strings. See `lib/sentry-privacy.ts`.

Client account steps:

1. Create a Sentry organisation and a project of type **Next.js**.
2. Copy the project **DSN** into the host's environment as `NEXT_PUBLIC_SENTRY_DSN` (it must be present when the site is built).
3. For readable stack traces: create an **Organization token** in Sentry, then set `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` in the build environment. Without them the site still reports errors, just with minified stack traces.
4. In the Sentry project settings turn on **Prevent Storing of IP Addresses**, and add an alert rule that emails the right person on a new issue.
5. Redeploy. The security policy allows Sentry's address automatically once the DSN is set.
   Events are labelled `production` unless `NEXT_PUBLIC_SENTRY_ENV` says otherwise.
6. Check it: open the live site, open the browser console and run `setTimeout(() => { throw new Error("sentry test") })`. The error should appear in Sentry within a minute.
7. Add one sentence to the privacy policy that technical errors are recorded for support (client to approve the wording).

## 4. Email delivery

Three routes exist; use any of them together.

- **Email through the company mailbox (SMTP)**: set `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (and `SMTP_PORT` if it is not 587; 465 uses TLS from the start). Sent from the mailbox to sales@ or technical@, with the visitor's address as Reply-To. Tested end to end against a local mail server on 2027-01-02; nothing has been sent through a real mailbox yet. For **Microsoft 365** (`smtp.office365.com`, port 587): a tenant admin must enable *Authenticated SMTP* for that one mailbox (Microsoft 365 admin centre > Users > the mailbox > Mail > Manage email apps), and the password must work without a multi-factor prompt (an app password, or a mailbox excluded from the policy). The sender has to be that mailbox or one it may "Send as". Because the mail goes out through Microsoft 365 itself, no DNS change is needed and the domain's SPF and DMARC already cover it. Microsoft is phasing out password logins for SMTP and has said it will announce the final date in the second half of 2027, and some tenants switch it off by default, so if the client's admin refuses it use the ERP webhook or Resend. Any ordinary mail host (`localhost:25` on the server, or the hosting provider's SMTP) also works: set `SMTP_REQUIRE_TLS=0` only for a server on the same machine that has no TLS.
- **ERP webhook**: give the ERP team the JSON shape in section 1. Any 2xx reply counts as delivered.
- **Email through Resend**: create a Resend account, add the domain, and create the DNS records Resend shows in Cloudflare. Because DMARC is `quarantine`, **send from a subdomain** (for example `website@send.gastechcombustions.in`) or complete Resend's DKIM and SPF records, or the copies will land in spam. Only one SPF record may exist per domain: merge, never add a second. Set `ENQUIRY_FROM` to the verified address.
- The client already has a Brevo verification record. If they prefer Brevo, swapping Resend for Brevo's API is a small change in `lib/enquiry.ts`.

## 5. After the domain is live: checks

Run these and confirm each. Nothing should be skipped.

1. `https://gastechcombustions.in/` loads over HTTPS; `http://` and `www` redirect to the chosen address in one step.
2. View source of the home page: `<link rel="canonical">` and `og:image` show `gastechcombustions.in`, not the vercel.app review address.
3. `https://gastechcombustions.in/sitemap.xml`, `/robots.txt` and `/llms.txt` show the real domain.
4. Send a real enquiry from the contact page and from a product page. Confirm it reaches the ERP and/or the mailbox, and that a wrong email address shows a clear error.
5. Send a test mail to and from the client's normal mailbox: mail must still work.
6. Google Search Console: add the domain, submit the sitemap, and use "URL inspection" on the home page.
7. Google Business Profile and the LinkedIn page use the same name, address and phone as the site.
8. Run `npm test` (enquiry rules and redirect list) after any change to them.
9. Before the first real deploy run `npm audit fix` in a copy, rebuild and re-check the site: the lock file holds the tested versions (Next 15.5.29) and newer patch versions (15.5.31) exist. The remaining audit warnings are in build tools (postcss inside Next, glob inside the Sentry build plugin) and need attacker-supplied files, which this site has none of.

## 6. Still needs the client (content, not code)

Phone number, social links and the map pin; logos and permission for brand images; Electrogas spelling and "port valves"; Gasvigil datasheet and the "automatic shutoff" claim; "leading manufacturer" and "importer and exporter" proof; workshop photo ownership; product numbers. Tracked in `REMINDERS.md` and the client document.
