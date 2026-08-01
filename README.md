# Al-Rayyan Engineering Website

Independent production website for Al-Rayyan Engineering Private Limited. It runs in the company's own Cloudflare account and can use the company's own domain. It has no dependency on any hosted site builder.

## Included

- Responsive electrical, mechanical, civil and solar company website
- Cloudflare Workers deployment configuration
- One-command publishing with `npm run deploy`
- Automatic GitHub deployment on every push to `main`
- Root-domain and `www` custom-domain support
- Permanent `www` to root-domain redirect
- Automatic HTTPS through Cloudflare
- Security headers on every response
- Direct contact-form email delivery through Resend
- Cloudflare Turnstile, honeypot and server-side form validation
- Replaceable logo and project photographs
- Automated production tests

## Run locally

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173`.

For local contact-form testing, copy `.env.example` to `.env.local`, add a Resend API key, and keep the supplied Cloudflare test keys. Never commit `.env.local`.

## Configure the company details

Edit `site.config.json`. It contains the public domain, email, phone, WhatsApp, office address, recipient email, sender email, and public Turnstile site key.

After buying the domain, configure the root and `www` addresses automatically:

```bash
npm run setup:domain -- alrayyanengineering.com
```

Then replace the remaining placeholder values in `site.config.json`.

## Replace photos

Replace files in `public/images/` while keeping the same filenames:

| Website area | Filename | Recommended shape |
|---|---|---|
| Company logo | `al-rayyan-logo.jpg` | Square, at least 800 × 800 px |
| Main banner | `hero-utility.png` | Landscape, about 1536 × 1024 px |
| Electrical projects | `project-electrical.png` | Landscape, about 1536 × 1024 px |
| Solar projects | `project-solar.png` | Landscape, about 1536 × 1024 px |
| Civil/mechanical projects | `project-civil-mechanical.png` | Landscape, about 1536 × 1024 px |

Keep each web image below roughly 1–2 MB. After replacement, run `npm run dev` to inspect cropping on desktop and mobile.

## Verify and publish

```bash
npm test
npm run deploy
```

`npm run deploy` first checks that no production placeholder remains, builds the website, and publishes it through the company's Cloudflare account.

For first-time account, domain, email and GitHub setup, follow [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

## Main files

- `site.config.json` — domain and public contact configuration
- `app/page.tsx` — website content and sections
- `app/globals.css` — design and responsive styling
- `public/images/` — logo and project photography
- `worker/contact.ts` — protected contact-form delivery
- `worker/index.ts` — redirects, API routing and security headers
- `wrangler.jsonc` — Cloudflare deployment and custom domains
- `.github/workflows/deploy.yml` — automatic GitHub publishing
