# Housekept

A small app for tracking a shared kitchen-cleaning rotation. It shows who's on duty today, a full week view, and an admin panel (behind login) for swapping days and renaming people.

## Stack

- [TanStack Router](https://tanstack.com/router) (React 19) as a client-only SPA — no server runtime required
- [TanStack DB](https://tanstack.com/db) with `@supabase-labs/tanstack-db` for reactive, live-updating data collections
- [Supabase](https://supabase.com/) for the Postgres backend and auth, called directly from the browser. Locally this runs via [`@supabase/lite`](https://www.npmjs.com/package/@supabase/lite)'s Vite plugin, mounted on the same origin as the dev server — no separate backend process to run
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Biome](https://biomejs.dev/) for linting and formatting
- [Vitest](https://vitest.dev/) for tests

## Prerequisites

- Node.js
- npm

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example env file and fill in your Supabase credentials:

   ```bash
   cp .env.example .env
   ```

   | Variable                   | Description                            |
   | --------------------------- | --------------------------------------- |
   | `VITE_SUPABASE_URL`         | URL of your **production** Supabase instance |
   | `VITE_SUPABASE_ANON_KEY`    | Anon/public API key for that instance   |

   These are inlined into the client bundle at build time (the `VITE_` prefix is required for Vite to expose them to browser code) — this is safe because it's the public anon key, not a secret; access control is enforced by Postgres Row Level Security (see [Authentication](#authentication) below), not by hiding the key. **Local development doesn't use these** — see below.

## Development

```bash
npm run dev
```

That's it — no separate database process to start. The `@supabase/lite` Vite plugin (configured in `vite.config.ts`) mounts a local Supabase-compatible API directly on the dev server's own origin, applying `supabase/schemas/schema.sql` (including the Row Level Security policies) and `supabase/seed.sql` automatically on boot and on every schema change. `src/db-collections/supabase.ts` points the Supabase client at `window.location.origin` in dev, so it always finds the right port with no config needed — and since it's the same origin as the app, there's no cross-origin request involved either.

The app will be available at `http://localhost:3000` (Vite will pick another port automatically if it's in use).

A seeded admin login is available at `/login`:

- Email: `admin@example.com`
- Password: `password123`

> `npm run preview` (see below) doesn't run this plugin — it only mounts under `vite`/`vite dev`. For local testing of a production build, run `npx lite dev` in a separate terminal to serve the local database on its own port (`http://localhost:55321`, per `supabase/config.toml`), and point `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` at it before building.

## Building for production

```bash
npm run build
```

This produces a static site in `dist/` — plain HTML/JS/CSS, no server process. Deploy the `dist/` folder to any static host (Cloudflare Pages, Netlify, Vercel static, S3 + CDN, GitHub Pages, etc.) that's configured to serve `index.html` for unknown routes (an SPA fallback/rewrite rule is needed for client-side routes like `/admin` or `/schedule?week=...` to work on a hard refresh or direct link — e.g. Netlify's `_redirects` file with `/* /index.html 200`).

Point `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` at your real Supabase project before building for production.

You can preview a production build locally with:

```bash
npm run preview
```

(see the note in [Development](#development) above about running `lite dev` separately for local preview testing, since the Vite plugin doesn't mount under `preview`)

## Testing

```bash
npm run test
```

## Linting & formatting

```bash
npm run lint
npm run format
npm run check
```

## Project structure

- `src/routes/` — pages (`/`, `/schedule`, `/admin`, `/login`), using TanStack Router's file-based routing
- `src/lib/` — client-side helpers: `auth.ts` (Supabase session login/logout), `schedule.ts` (`useLiveQuery`-backed hooks for the schedule/people data)
- `src/db-collections/` — TanStack DB collection definitions backed by Supabase tables
- `supabase/schemas/schema.sql` — database schema (`people`, `cleaning_schedule` tables) and Row Level Security policies
- `supabase/seed.sql` — seed data (people + a year of rotation assignments)

## Authentication

Admin routes are protected client-side: signing in at `/login` calls `supabase.auth.signInWithPassword` directly from the browser, and `@supabase/supabase-js` persists the resulting session in `localStorage`. The `/admin` route's `beforeLoad` hook checks for a valid session before rendering and redirects to `/login` if none exists.

That client-side check is a UX convenience, not the security boundary — the actual access control is enforced by Postgres Row Level Security policies on the `people` and `cleaning_schedule` tables (see `supabase/schemas/schema.sql`): anyone can read, but only an authenticated Supabase user can write.

## Realtime (optional)

Collections in `src/db-collections/index.ts` don't subscribe to realtime updates by default — mutations still update reactively for the user who made them, and other views pick up changes on their next mount/navigation. To make edits show up live across open tabs/devices, set `realtime: true` on a collection's `supabaseCollectionOptions(...)` call and enable the table for realtime once:

```sql
alter publication supabase_realtime add table "public"."people";
alter publication supabase_realtime add table "public"."cleaning_schedule";
```
