# Resend Test Contact Form

A minimal Next.js App Router contact form for testing email delivery with Resend.

## Setup

```bash
npm install
npm install resend
cp .env.example .env.local
```

Set `RESEND_API_KEY` in `.env.local`. Optionally set `RESEND_FROM_EMAIL` and `RESEND_TO_EMAIL`. The API route uses Resend's test addresses when these variables are omitted.

Run locally:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel

Install the Vercel CLI and deploy:

```bash
npm install -g vercel
vercel
```

Add `RESEND_API_KEY`, and optionally `RESEND_FROM_EMAIL` and `RESEND_TO_EMAIL`, as environment variables in the Vercel project settings. Then deploy with:

```bash
vercel --prod
```
