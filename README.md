# Blue Springs Tours

Premium small-group expeditions across Kenya — safaris, mountain treks, and coastal escapes.

## Stack

- Next.js 14 (App Router)
- Tailwind CSS
- TypeScript
- Supabase (optional, for tour CMS)

## Quick start

```bash
npm install
cp .env.example .env.local   # optional — works with hardcoded defaults
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Admin: `/admin` (default password `bluesprings` unless `ADMIN_PASSWORD` is set).

## Environment

See `SUPABASE_SETUP.md` for connecting Supabase.

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_PASSWORD=
```

## Scripts

- `npm run dev` — development
- `npm run build` — production build
- `npm start` — production server
