import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient, createBrowserClient, isSupabaseConfigured } from '@/lib/supabase';
import { defaultTours, type Tour } from '@/lib/tours';

export const dynamic = 'force-dynamic';

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'bluesprings';
}

async function readFromSupabase(): Promise<Tour[] | null> {
  const client = createServiceClient() || createBrowserClient();
  if (!client) return null;

  const { data, error } = await client
    .from('tours')
    .select('id, data')
    .order('id', { ascending: true });

  if (error) {
    console.error('[api/tours] read error', error.message);
    return null;
  }
  if (!data || data.length === 0) return null;

  return data.map((row) => {
    const tour = row.data as Tour;
    return { ...tour, id: row.id };
  });
}

async function writeToSupabase(tours: Tour[]): Promise<{ ok: boolean; error?: string }> {
  const client = createServiceClient();
  if (!client) {
    return {
      ok: false,
      error: 'Supabase service role not configured. Set SUPABASE_SERVICE_ROLE_KEY.',
    };
  }

  const rows = tours.map((t) => ({
    id: t.id,
    data: t,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await client.from('tours').upsert(rows, { onConflict: 'id' });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

/** Seed default tours into empty table */
async function seedIfEmpty(): Promise<Tour[]> {
  if (!isSupabaseConfigured()) return defaultTours;

  const existing = await readFromSupabase();
  if (existing && existing.length > 0) return existing;

  const client = createServiceClient();
  if (!client) return defaultTours;

  const rows = defaultTours.map((t) => ({
    id: t.id,
    data: t,
    updated_at: new Date().toISOString(),
  }));
  const { error } = await client.from('tours').upsert(rows, { onConflict: 'id' });
  if (error) {
    console.error('[api/tours] seed error', error.message);
    return defaultTours;
  }
  return defaultTours;
}

/** Shared source of truth for current tour data — used by GET here and by
 *  the chat route, so both surfaces answer from the same live data instead
 *  of two independently-maintained copies. */
export async function getToursForContext(): Promise<Tour[]> {
  try {
    if (!isSupabaseConfigured()) return defaultTours;
    return await seedIfEmpty();
  } catch (e) {
    console.error('[api/tours] getToursForContext error', e);
    return defaultTours;
  }
}

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        tours: defaultTours,
        source: 'defaults',
        supabase: false,
      });
    }

    const tours = await seedIfEmpty();
    return NextResponse.json({
      tours,
      source: 'supabase',
      supabase: true,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ tours: defaultTours, source: 'defaults', supabase: false });
  }
}

export async function PUT(req: NextRequest) {
  const password = req.headers.get('x-admin-password') || '';
  if (password !== getAdminPassword()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { tours?: Tour[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!Array.isArray(body.tours) || body.tours.length === 0) {
    return NextResponse.json({ error: 'tours array required' }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.',
      },
      { status: 503 }
    );
  }

  const result = await writeToSupabase(body.tours);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ ok: true, count: body.tours.length });
}
