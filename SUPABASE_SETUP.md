# Connect Blue Springs Tours admin to Supabase

## 1. Create a Supabase project

1. Go to https://supabase.com → New project
2. Note the project URL and keys under **Project Settings → API**

## 2. Create the table

Open **SQL Editor** and run the contents of `supabase/schema.sql`:

```sql
create table if not exists public.tours (
  id integer primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.tours enable row level security;

create policy "Public can read tours"
  on public.tours for select
  using (true);
```

## 3. Environment variables

### Local — copy `.env.example` to `.env.local`

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ADMIN_PASSWORD=choose-a-strong-password
```

### Vercel

Project → Settings → Environment Variables → add the same four keys for Production (and Preview if you want).

Redeploy after saving.

## 4. Install & run

```bash
npm install
npm run dev
```

## 5. First sync

1. Open `/admin`
2. Sign in with `ADMIN_PASSWORD`
3. Click **Sync to Supabase** (or edit any tour and Save)

GET `/api/tours` will seed defaults automatically if the table is empty and the service role key is set.

## Security notes

- `SUPABASE_SERVICE_ROLE_KEY` must never be exposed to the browser (only server/API routes).
- Admin writes require header `x-admin-password` matching `ADMIN_PASSWORD`.
- Anon key is used for public reads; RLS allows SELECT only.
