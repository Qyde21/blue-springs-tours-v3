'use client';

import { defaultTours, type Tour } from './tours';

export const ADMIN_PASSWORD =
  (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_ADMIN_HINT) || 'bluesprings';

/** Fetch tours from API (Supabase-backed when configured, else defaults). */
export async function fetchTours(): Promise<Tour[]> {
  try {
    const res = await fetch('/api/tours', { cache: 'no-store' });
    if (!res.ok) return defaultTours;
    const json = await res.json();
    if (Array.isArray(json.tours) && json.tours.length > 0) return json.tours as Tour[];
    return defaultTours;
  } catch {
    return defaultTours;
  }
}

/** Save full tour list via secured API (requires admin password). */
export async function persistTours(
  tours: Tour[],
  password: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/tours', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify({ tours }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: json.error || res.statusText };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Network error' };
  }
}

/** @deprecated localStorage helpers kept for offline fallback only */
const STORAGE_KEY = 'bst_tours_v1';

export function loadTours(): Tour[] {
  if (typeof window === 'undefined') return defaultTours;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultTours;
    const parsed = JSON.parse(raw) as Tour[];
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultTours;
    return parsed;
  } catch {
    return defaultTours;
  }
}

export function saveTours(tours: Tour[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tours));
  window.dispatchEvent(new Event('bst-tours-updated'));
}

export function resetTours(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event('bst-tours-updated'));
}
