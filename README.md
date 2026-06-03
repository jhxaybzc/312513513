# PinGuessr

A geography guessing game where you drop a pin on a world map to identify where real historical events took place.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v3
- **Map:** Mapbox GL JS via `react-map-gl`
- **Backend / Auth / DB:** Appwrite Cloud
- **Deployment:** Vercel

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required vars:
- `NEXT_PUBLIC_MAPBOX_TOKEN_URL` — your Cloudflare Worker URL that returns `{ token: "pk.xxx" }`
- `NEXT_PUBLIC_MAPBOX_STYLE` — your dark Mapbox style URL (remove labels/POIs)
- `NEXT_PUBLIC_APPWRITE_PROJECT_ID` — `6a1f3f39003d43618973`
- `NEXT_PUBLIC_APPWRITE_ENDPOINT` — `https://fra.cloud.appwrite.io/v1`
- `NEXT_PUBLIC_APPWRITE_DATABASE_ID` — `6a1f3f61001caf307b25`
- `NEXT_PUBLIC_APPWRITE_EVENTS_ID` — `events`
- `NEXT_PUBLIC_APPWRITE_SCORES_ID` — `6a1f42ec001f566064f1`
- `NEXT_PUBLIC_APPWRITE_CHALLENGES_ID` — `6a1f52220035b03a2a00`

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Appwrite Setup

The app expects these collections in Appwrite database `6a1f3f61001caf307b25`:

### `events` collection
Fields: `category`, `question`, `hint`, `lat`, `lng`, `place`, `difficulty`, `date`, `wikidataId`

Permissions: **Read = Any** (guests can fetch questions)

### `6a1f42ec001f566064f1` (scores) collection
Fields: `userId`, `eventId`, `distanceKm`, `points`, `timeSeconds`, `createdAt`

Permissions: **Read = Any, Create = Users**

### `6a1f52220035b03a2a00` (dailyChallenges) collection
Fields: `date`, `eventIds` (string array)

Permissions: **Read = Any**

### Auth

Enable **Email/Password** and **Google OAuth2** in Appwrite > Auth.

## Mapbox Setup

1. Create a **dark custom style** in Mapbox Studio — remove all labels, POIs, roads. Keep coastlines and country borders only.
2. Deploy the Cloudflare Worker that returns `{ token: "pk.xxx" }` (validates Origin header).
3. Set `NEXT_PUBLIC_MAPBOX_STYLE` and `NEXT_PUBLIC_MAPBOX_TOKEN_URL` in your env vars.

## Deploy to Vercel

```bash
vercel
```

Add all `NEXT_PUBLIC_*` vars in the Vercel dashboard under Settings > Environment Variables.

## Daily Challenges

Daily challenges are stored in the `dailyChallenges` collection with format:
```json
{ "date": "2026-06-03", "eventIds": ["id1", "id2", "id3", "id4", "id5"] }
```

You can set these up manually or via a cron job. The frontend checks for today's date and falls back to "No challenge today" if none exists.

## Scoring

- Max per round: **5,000 points**
- Distance penalty: `2 pts/km` (capped at 4,500)
- Time penalty: `0.5 pts/second` (capped at 300)  
- Hint penalty: **−500 pts** if used

## File Structure

```
src/
├── app/               # Next.js App Router pages
│   ├── page.tsx       # Landing (/)
│   ├── play/          # Game (/play)
│   ├── daily/         # Daily challenge (/daily)
│   ├── leaderboard/   # Leaderboard (/leaderboard)
│   └── profile/       # User profile (/profile)
├── components/        # Shared UI components
├── hooks/             # useAuth, useGame, useTimer
├── lib/               # Appwrite, Mapbox, scoring utils
└── types/             # TypeScript interfaces
```
