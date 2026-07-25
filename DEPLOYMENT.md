# Deployment: Vercel + Railway

I can't deploy this to your actual Vercel/Railway accounts from here — that needs your credentials. Here's exactly what to run.

## 1. Push to GitHub

```bash
cd leaddesk-mini
git init
git add .
git commit -m "LeadDesk Mini"
gh repo create leaddesk-mini --public --source=. --push
```
(or create the repo on github.com and `git remote add origin <url> && git push -u origin main`)

## 2. Provision Postgres on Railway

1. [railway.app](https://railway.app) → New Project → **Provision PostgreSQL**
2. Open the Postgres service → **Variables** tab → copy `DATABASE_URL`

Railway's default connection string works fine for this project's scale. (At real production traffic on serverless, you'd want PgBouncer/connection pooling in front of it — not needed here.)

## 3. Create a Clerk application

1. [clerk.com](https://clerk.com) → Create application
2. **API Keys** tab → copy the publishable key and secret key
3. Leave redirect URLs on Clerk's defaults for now — no changes needed for a standard setup

## 4. Deploy to Vercel

1. [vercel.com/new](https://vercel.com/new) → import the GitHub repo
2. Vercel auto-detects Next.js. Override the **Build Command** (Project Settings → General) to `npm run vercel-build` — this runs `prisma migrate deploy` before building, so schema changes apply automatically on every deploy instead of needing a manual step
3. Add environment variables (Project Settings → Environment Variables):

   | Key | Value |
   |---|---|
   | `DATABASE_URL` | Railway connection string from step 2 |
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | From step 3 |
   | `CLERK_SECRET_KEY` | From step 3 |
   | `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
   | `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
   | `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/admin` |
   | `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/admin` |

4. Deploy

## 5. Seed sample data (optional)

The `vercel-build` command already ran `prisma migrate deploy` during the deploy in step 4, so the schema is live. If you want sample leads for the demo, run this once from your machine with the Railway `DATABASE_URL` in your `.env`:

```bash
npm run db:seed
```

## 6. Verify

- Visit the Vercel URL → submit the landing page form
- Visit `<url>/admin` → sign up for a Clerk account → confirm the lead you just submitted shows up
- Check the footer credit line is present and links to digitalheroesco.com (required by the brief)

## For the submission

The task requires confirming this "works from a fresh browser with no local state" — after deploying, test in an incognito window to be sure nothing is silently depending on your logged-in session.
