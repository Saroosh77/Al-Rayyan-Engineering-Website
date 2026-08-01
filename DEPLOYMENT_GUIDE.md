# Al-Rayyan Engineering — Owner Deployment Guide

This guide publishes the website under the company's own domain, Cloudflare account, GitHub repository and email-delivery account.

## 1. Accounts you need

Create these accounts under an email address controlled by the company:

1. A domain registrar account containing the purchased domain.
2. A free Cloudflare account for DNS, the website, HTTPS and Turnstile.
3. A private GitHub repository for source code and automatic updates.
4. A Resend account for contact-form email delivery.

Do not send passwords, API tokens or secret keys to another person. Add them only to the account dashboards or local secret prompts described below.

## 2. Put the domain on Cloudflare

1. In Cloudflare, choose **Add a domain** and enter the purchased root domain, such as `alrayyanengineering.com`.
2. Select the Free plan.
3. Cloudflare will give you two nameservers.
4. Open the registrar where you bought the domain and replace its nameservers with the two Cloudflare nameservers.
5. Wait until Cloudflare shows the zone as **Active**.

If the root or `www` hostname already has a CNAME or another website record, remove that conflicting record before the first deployment. Cloudflare Workers Custom Domains will create the required records and HTTPS certificates.

## 3. Configure this project

From the project folder, run:

```bash
npm ci
npm run setup:domain -- alrayyanengineering.com
```

Use your actual domain instead of the example. This command adds both custom domains:

- `alrayyanengineering.com` — the main website
- `www.alrayyanengineering.com` — permanently redirects to the main website

Open `site.config.json` and replace every remaining placeholder:

```json
{
  "domain": "alrayyanengineering.com",
  "contact": {
    "email": "info@alrayyanengineering.com",
    "phoneLabel": "+92 300 1234567",
    "phoneHref": "+923001234567",
    "whatsappHref": "https://wa.me/923001234567",
    "address": "Complete office address, Karachi, Pakistan"
  },
  "emailDelivery": {
    "to": "the-inbox-that-receives-enquiries@example.com",
    "from": "Al-Rayyan Engineering Website <website@alrayyanengineering.com>"
  },
  "turnstileSiteKey": "your-production-turnstile-site-key"
}
```

`contact.email` is shown publicly. `emailDelivery.to` is the inbox that receives form messages; it can be the same address or a different one. `emailDelivery.from` must use a domain verified in Resend.

## 4. Set up the protected contact form

### Cloudflare Turnstile

1. Open the Cloudflare dashboard and go to **Turnstile**.
2. Add a widget for the root domain and `www` domain.
3. Choose the managed widget mode.
4. Copy the **site key** into `site.config.json` as `turnstileSiteKey`.
5. Keep the **secret key** private; it is added in step 6.

The visible widget is only the first layer. The website also validates every token on the server, rejects cross-site posts, limits form sizes and ages, validates all fields, and uses a hidden spam field.

### Resend email delivery

1. In Resend, add and verify a sending domain. A subdomain such as `mail.alrayyanengineering.com` is a good choice.
2. Add the DNS records shown by Resend to Cloudflare DNS.
3. Wait until Resend marks the domain as verified.
4. Create a Resend API key.
5. Set `emailDelivery.from` to an address on the verified domain, for example `Al-Rayyan Engineering Website <website@mail.alrayyanengineering.com>`.

The form sends plain-text and HTML versions of each enquiry and sets the customer's address as **Reply-To**.

## 5. Test locally

Copy the example secrets file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set your Resend API key. The included Turnstile values are official testing keys for localhost only.

```dotenv
RESEND_API_KEY=re_your_real_key
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
TURNSTILE_SITE_KEY=1x00000000000000000000AA
```

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173`, submit the form, and confirm the message reaches `emailDelivery.to`. Delete `.env.local` before sharing the folder; it is already excluded from Git.

## 6. First manual Cloudflare deployment

Authenticate from the project folder:

```bash
npm run cloudflare -- login
```

Store the two production secrets in Cloudflare. Wrangler asks for each value without saving it in the source code:

```bash
npm run cloudflare -- secret put RESEND_API_KEY
npm run cloudflare -- secret put TURNSTILE_SECRET_KEY
```

Check the configuration:

```bash
npm run verify:config
```

Publish the complete website with one command:

```bash
npm run deploy
```

Cloudflare will build the Worker, attach both custom domains and issue HTTPS certificates. The worker redirects every `www` request to the root domain with status `308` while preserving the path and query string.

## 7. Automatic GitHub deployments

Create a private GitHub repository and push this folder to its `main` branch. Then open **Repository Settings → Secrets and variables → Actions** and add these repository secrets:

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token allowed to edit Workers for this account and the selected domain |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID shown in the Cloudflare dashboard |
| `RESEND_API_KEY` | Resend API key |
| `TURNSTILE_SECRET_KEY` | Production Turnstile secret key |

The included `.github/workflows/deploy.yml` automatically:

1. Installs exact locked dependencies.
2. Rejects placeholder production settings.
3. Builds and tests page rendering, redirects, headers and form security.
4. Uploads the two protected Worker secrets.
5. Deploys the tested version to Cloudflare.

After this setup, every push to `main` publishes automatically. GitHub also shows a **Run workflow** button for manual publishing.

## 8. Replace photos and republish

Replace the matching files in `public/images/` without changing their filenames. Inspect them locally, then publish:

```bash
npm test
npm run deploy
```

With GitHub automation, commit and push the photo changes instead; the workflow publishes them automatically.

If a real project photo has a different extension, either convert it to the existing extension or update the matching `image` path in `app/page.tsx`.

## 9. Security and HTTPS

The Worker applies these protections to every response:

- Content Security Policy restricted to the website and Cloudflare Turnstile
- HTTPS-only browser policy through HSTS
- Clickjacking protection
- MIME-sniffing protection
- Restricted browser permissions
- Strict referrer policy
- Same-origin contact submissions
- Server-side Turnstile validation
- Input length, type and timing checks
- Hidden spam honeypot

Cloudflare manages and renews the HTTPS certificates. Do not commit `.env.local`, API keys or Turnstile secret keys.

## 10. Final checks

After publishing, confirm:

- The root domain opens with a padlock.
- `www` redirects to the root domain.
- Navigation works on a phone and desktop.
- Phone and WhatsApp buttons open the correct number.
- The form sends a test enquiry to the chosen inbox.
- Replying to the received email addresses the customer.
- All demonstration photos replaced with approved company photos are correctly cropped.

If a deployment fails, open the failed GitHub workflow. Configuration problems are reported before the website is changed, so the previous working deployment remains available.
