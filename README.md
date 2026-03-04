## Startup Simulation — Option A

This repository implements the single-player, turn-based startup simulation described in the assignment. It uses **Next.js (App Router, TypeScript)** for the frontend and **Supabase** for authentication and persistence. Each quarter, the player chooses pricing and hiring decisions; the server runs the simulation model, stores results, and updates the UI with metrics and an office visualization.

## Stack

- **Frontend**: Next.js App Router, TypeScript, minimal Tailwind-style utility classes
- **Backend**: Next.js route handlers
- **Auth & DB**: Supabase (email/password auth, Postgres)

## Setup (≤5 commands)

1. Install dependencies:

```bash
npm install
```

2. Create a Supabase project and enable **Email/Password** auth.

3. Create a `.env.local` file based on `.env.example`:

```bash
cp .env.example .env.local
```

Fill in:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
- `SUPABASE_DB_URL`

4. Create the database schema in Supabase using `npm run db:apply`.

5. Run the dev server:

```bash
npm run dev
```

Then open `http://localhost:3000` and sign up to start a game.

## How it works

- **Auth & session persistence**: Supabase email/password auth. Sessions are stored in cookies; the `/game` page is a protected route that redirects unauthenticated users to `/auth/sign-in`. Game state is stored in the `games` table and survives reloads.
- **Simulation model**: Implemented as a pure module in [`lib/simulation.ts`](lib/simulation.ts). `advanceQuarter` applies the provided economic formulas (salary cost, product quality, demand, units, revenue, payroll, net income, cash, and one-time hiring cost). Win/lose logic is encapsulated here: cash ≤ 0 ends the game, and exceeding year 10 with positive cash triggers a win.
- **API design**: `POST /api/advance` validates decisions with Zod, loads the authenticated user’s active game, runs the simulation, persists the new state plus a `turns` history row, and returns a minimal JSON payload (`game`, `metrics`, last 4 `recentTurns`, and `cumulativeProfit`). The client never computes outcomes.
- **Dashboard & visualization**: `/game` shows current cash, revenue, net income, headcount by role, product quality, last 4 quarters in a compact table, and an office grid where blue desks are engineers, green desks are sales/admin, and outlined desks are empty capacity.
- **Win/lose states**: When cash reaches zero the UI shows a bankrupt state and disables further input. When the game surpasses year 10 with positive cash, the UI shows a win state highlighting cumulative profit.

## Data model

The schema in [`db/schema.sql`](db/schema.sql) defines:

- `profiles`: one row per authenticated user
- `games`: the current game state per user (year, quarter, cash, headcount, salary %, price, product quality, status)
- `turns`: per-quarter history used to render the dashboard and compute cumulative profit

For this assignment there is one active game per user; archived games and multi-save support were intentionally descoped.


## Tradeoffs and descopes

- Focused on a **single, clean vertical slice**: auth → game page → decision panel → `/api/advance` → dashboard/office update.
- Kept the office visualization intentionally simple (grid of desks with role-based coloring) rather than building a more elaborate animation system.
- Used basic table-based history instead of a charting library to avoid heavy dependencies and keep the UI readable.
