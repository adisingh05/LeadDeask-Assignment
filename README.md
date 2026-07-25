# LeadDesk Mini

A small lead-capture product built for the Digital Heroes Full Stack Development internship task: a public landing page that captures leads, and an authenticated admin dashboard to manage them.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Prisma · PostgreSQL · Clerk · React Hook Form · Zod · TanStack Query

---

## Setup

```bash
git clone <your-repo-url>
cd leaddesk-mini
npm install
```

`npm install` triggers `prisma generate` automatically via `postinstall`.

Copy the env template and fill in real values:

```bash
cp .env.local.example .env.local
```

You'll need:
- A Postgres connection string (Railway, Supabase, Neon, or local) → `DATABASE_URL`
- A Clerk application → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (create one free at [clerk.com](https://clerk.com))

Then run the migration and seed some sample data:

```bash
npx prisma migrate dev --name init
npm run db:seed
```

Start the dev server:

```bash
npm run dev
```

- Landing page: `http://localhost:3000`
- Admin (requires sign-in): `http://localhost:3000/admin`

---

## Data model

One table, deliberately. This is a lead-capture MVP, not a CRM — adding contacts/companies/deals tables would be speculative complexity the brief doesn't ask for.

```prisma
model Lead {
  id          String     @id @default(cuid())
  name        String
  email       String
  budgetRange String
  message     String
  status      LeadStatus @default(NEW)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  @@index([status])
  @@index([createdAt])
  @@index([email])
}

enum LeadStatus {
  NEW
  CONTACTED
  CLOSED
}
```

**Design decisions:**

1. **`cuid()` instead of an auto-incrementing integer ID.** This is a public-facing form — sequential IDs leak how many leads you've received to anyone who submits the form and looks at the response. `cuid()` costs nothing and closes that off.

2. **Budget range as a fixed enum-like set of strings** (`<$1k`, `$1k–5k`, `$5k–20k`, `$20k+`), not free text. The brief didn't specify the format, so this is the one assumption I made explicit: a closed set gives cleaner filtering and reporting on the admin side, and is realistic for how a lead-qual form actually works in practice. It's stored as a plain `String` rather than a second enum, since displaying it doesn't require the same type-safety guarantees status does (nothing branches on its value, unlike status which drives visual states).

3. **Indexes on `status`, `createdAt`, and `email`** — the three fields the admin table actually queries on (status filter, default sort, and search). Not indexing speculatively; these three are used by the `GET /api/leads` query today.

---

## Auth approach

**Clerk**, via `@clerk/nextjs`, with protection enforced at three layers:

1. **Middleware** (`src/middleware.ts`) — `clerkMiddleware` calls `auth.protect()` on any request under `/admin` or `/api/leads` (except `POST`, the public landing-page form submission — the one case where two HTTP methods on the same path need different treatment, since Clerk's route matcher only matches on path, not method).

2. **Admin layout** (`src/app/admin/layout.tsx`) — a direct server-side `auth()` check that redirects to `/sign-in` if there's no `userId`. This is the one that actually matters: Clerk's own dev server surfaced a deprecation warning during testing that `createRouteMatcher`-based middleware auth is being phased out in favor of exactly this — a resource-based check at each protected page — because middleware path-matching can diverge from how Next.js actually routes requests and leave something reachable. Middleware still runs too (it's not wrong, just not sufficient on its own going forward).

3. **Route handlers** (`src/app/api/leads/route.ts`, `[id]/route.ts`) — `GET` and `PATCH` also call `auth()` directly and return `401` if there's no `userId`, so the API is safe to call from anywhere without depending on middleware or a specific page being correctly wired.

No hardcoded credentials, no custom session handling — Clerk owns the session token, refresh, and the sign-in/sign-up UI (`/sign-in`, `/sign-up`), which means there's no auth code in this repo that could itself be a vulnerability.

**Test credentials:** create your own account via `/sign-up` — Clerk's free tier handles this with no extra setup. There's no seeded admin account, since seeding a real login into a repo is a bad habit even for a training task.

---

## API contract

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/leads` | Public | Landing page form submission |
| `GET` | `/api/leads?search=&status=&page=&limit=` | Admin | Paginated, searchable, filterable lead list |
| `PATCH` | `/api/leads/:id` | Admin | Update a lead's status |

Full request/response shapes are in the route handlers themselves (`src/app/api/leads/`) — kept close to the code rather than duplicated here where they'd drift.

---

## What I'd do with another day

- Rate-limit `POST /api/leads` (it's the one public, unauthenticated write in the system)
- Add optimistic UI updates to the status dropdown instead of waiting on the mutation + refetch
- Cursor-based pagination instead of offset — fine at this scale, wouldn't be at real volume
