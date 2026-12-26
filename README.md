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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Contact Form & Resend Setup

The contact terminal submits to `POST /api/contact` (`src/app/api/contact/route.ts`) using [Resend](https://resend.com/). It includes client- and server-side validation, HTML/header sanitization, a honeypot field, duplicate-submission suppression, and per-IP rate limiting.

### 1. Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

```env
RESEND_API_KEY=re_xxxxxxxxx
CONTACT_EMAIL=you@example.com
RESEND_FROM_EMAIL=
```

| Variable | Required | Description |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | Server-side API key from [Resend API Keys](https://resend.com/api-keys). Never prefixed with `NEXT_PUBLIC_`. |
| `CONTACT_EMAIL` | Yes | Destination inbox that receives contact form submissions. |
| `RESEND_FROM_EMAIL` | No | Verified sender address (e.g. `Portfolio Contact <contact@yourdomain.com>`). Defaults to `Portfolio Contact <onboarding@resend.dev>` during initial testing. |

> **Note:** On Resend's default `onboarding@resend.dev` sender, emails can only be delivered to the email address that owns your Resend account.

### 2. Production Domain & Sender Configuration

1. Open the [Resend Domains](https://resend.com/domains) dashboard and click **Add Domain** (e.g. `yourdomain.com` or a subdomain like `mail.yourdomain.com`).
2. Add the SPF (`TXT`), DKIM (`TXT`), and optional DMARC DNS records shown by Resend at your DNS provider.
3. Wait until the domain status changes to **Verified**.
4. Set `RESEND_FROM_EMAIL` in your hosting environment (e.g. `Portfolio Contact <contact@yourdomain.com>`).
5. Add `RESEND_API_KEY`, `CONTACT_EMAIL`, and `RESEND_FROM_EMAIL` to your deployment platform's Environment Variables (e.g. Vercel Project Settings → Environment Variables) and redeploy.

### 3. Rate Limiting Note

The built-in rate limiter (`src/lib/rate-limit.ts`) allows **5 messages per 15 minutes per IP** with a **10-second burst cooldown** and **60-second duplicate-payload suppression** in memory per Node.js instance. For multi-region serverless deployments, replace it with a shared store such as Upstash Redis or Vercel KV.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
