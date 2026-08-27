'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { type Tour } from '@/lib/tours';
import { fetchTours, persistTours } from '@/lib/tourStore';

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tours, setTours] = useState<Tour[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Tour | null>(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/tours', { cache: 'no-store' });
      const json = await res.json();
      setTours(json.tours || []);
      setSource(json.supabase ? 'Supabase' : 'Local defaults (Supabase not configured)');
    } catch {
      const list = await fetchTours();
      setTours(list);
      setSource('Fallback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (sessionStorage.getItem('bst_admin') === '1') {
      setAuthed(true);
      const savedPw = sessionStorage.getItem('bst_admin_pw') || '';
      if (savedPw) setPassword(savedPw);
      load();
    }
  }, []);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    // Soft check: real auth is on PUT; we store password for save calls
    sessionStorage.setItem('bst_admin', '1');
    sessionStorage.setItem('bst_admin_pw', password);
    setAuthed(true);
    setError('');
    await load();
  };

  const startEdit = (tour: Tour) => {
    setEditingId(tour.id);
    setDraft(JSON.parse(JSON.stringify(tour)));
    setSavedMsg('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft(null);
  };

  const saveDraft = async () => {
    if (!draft) return;
    const pw = sessionStorage.getItem('bst_admin_pw') || password;
    const next = tours.map((t) =>
      t.id === draft.id
        ? {
            ...draft,
            price: draft.price.startsWith('$')
              ? draft.price
              : `$${Number(draft.priceNum).toLocaleString()}`,
            date: draft.availableDates[0] || draft.date,
          }
        : t
    );

    setLoading(true);
    setSavedMsg('');
    const result = await persistTours(next, pw);
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Save failed');
      setSavedMsg('');
      return;
    }

    setTours(next);
    setEditingId(null);
    setDraft(null);
    setError('');
    setSavedMsg('Saved to Supabase — live for all visitors.');
    window.dispatchEvent(new Event('bst-tours-updated'));
  };

  const handleSeed = async () => {
    if (!confirm('Upsert current list to Supabase? (Creates rows if empty)')) return;
    const pw = sessionStorage.getItem('bst_admin_pw') || password;
    setLoading(true);
    const result = await persistTours(tours, pw);
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Seed failed');
    } else {
      setSavedMsg('Tours synced to Supabase.');
      setError('');
      await load();
    }
  };

  const updateDraftField = (field: keyof Tour, value: string | number | string[]) => {
    if (!draft) return;
    setDraft({ ...draft, [field]: value });
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-safari-cream flex items-center justify-center px-5">
        <form onSubmit={login} className="organic-card p-8 w-full max-w-sm space-y-4">
          <h1 className="font-display text-2xl text-safari-forest">Admin</h1>
          <p className="text-sm text-safari-olive">
            Sign in to edit expeditions. Saves go to Supabase when configured.
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full px-4 py-3 rounded-xl border border-safari-sand bg-white text-sm"
            autoFocus
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button type="submit" className="btn-primary w-full">
            Sign in
          </button>
          <Link href="/" className="block text-center text-xs text-safari-olive hover:text-safari-forest">
            ← Back to site
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-safari-cream text-safari-forest">
      <header className="border-b border-safari-sand bg-white/80 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-semibold">Blue Springs Admin</h1>
            <p className="text-[11px] text-safari-olive">{source}</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={handleSeed}
              disabled={loading}
              className="text-safari-olive hover:text-safari-forest text-xs"
            >
              Sync to Supabase
            </button>
            <button
              type="button"
              onClick={() => load()}
              disabled={loading}
              className="text-safari-olive hover:text-safari-forest text-xs"
            >
              Refresh
            </button>
            <Link href="/" className="btn-secondary text-xs py-2 px-4">
              View site
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-6">
        <p className="text-sm text-safari-olive">
          Password is checked on each save via the API. Set{' '}
          <code className="text-xs bg-white px-1 rounded">ADMIN_PASSWORD</code> and Supabase keys
          in Vercel env vars.
        </p>
        {error && (
          <div className="text-sm bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3">
            {error}
          </div>
        )}
        {savedMsg && (
          <div className="text-sm bg-safari-leaf/15 border border-safari-leaf/30 text-safari-moss rounded-xl px-4 py-3">
            {savedMsg}
          </div>
        )}
        {loading && <p className="text-xs text-safari-clay">Loading…</p>}

        {tours.map((tour) => (
          <div key={tour.id} className="organic-card p-5 sm:p-6">
            {editingId === tour.id && draft ? (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-safari-olive block mb-1">Title</label>
                    <input
                      className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm"
                      value={draft.title}
                      onChange={(e) => updateDraftField('title', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-safari-olive block mb-1">Location</label>
                    <input
                      className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm"
                      value={draft.location}
                      onChange={(e) => updateDraftField('location', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-safari-olive block mb-1">Price (number)</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm"
                      value={draft.priceNum}
                      onChange={(e) => updateDraftField('priceNum', Number(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-safari-olive block mb-1">Seats left</label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm"
                      value={draft.seatsLeft ?? 0}
                      onChange={(e) => updateDraftField('seatsLeft', Number(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-safari-olive block mb-1">Duration</label>
                    <input
                      className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm"
                      value={draft.duration}
                      onChange={(e) => updateDraftField('duration', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-safari-olive block mb-1">Difficulty</label>
                    <input
                      className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm"
                      value={draft.difficulty}
                      onChange={(e) => updateDraftField('difficulty', e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-safari-olive block mb-1">
                    Available dates (YYYY-MM-DD, comma-separated)
                  </label>
                  <input
                    className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm font-mono"
                    value={draft.availableDates.join(', ')}
                    onChange={(e) =>
                      updateDraftField(
                        'availableDates',
                        e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      )
                    }
                  />
                </div>
                <div>
                  <label className="text-xs text-safari-olive block mb-1">Summary</label>
                  <textarea
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl border border-safari-sand text-sm"
                    value={draft.summary}
                    onChange={(e) => updateDraftField('summary', e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={saveDraft}
                    disabled={loading}
                    className="btn-primary text-xs"
                  >
                    Save to Supabase
                  </button>
                  <button type="button" onClick={cancelEdit} className="btn-secondary text-xs">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-safari-forest">{tour.title}</p>
                  <p className="text-xs text-safari-olive mt-1">
                    {tour.location} · {tour.price} · {tour.seatsLeft ?? '—'} seats ·{' '}
                    {tour.availableDates?.length ?? 0} dates
                  </p>
                  <p className="text-[11px] text-safari-clay mt-1 font-mono">
                    {(tour.availableDates || []).slice(0, 4).join(' · ')}
                    {(tour.availableDates || []).length > 4 ? '…' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startEdit(tour)}
                  className="btn-secondary text-xs shrink-0"
                >
                  Edit
                </button>
              </div>
            )}
          </div>
        ))}
      </main>
    </div>
  );
}
