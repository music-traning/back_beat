// ============================================================
// src/storage/recordsStorage.ts
// IndexedDB-backed persistence for session records
// ============================================================

import { get, set, del } from 'idb-keyval';
import type { SessionRecord, HitRecord } from '@/engine/types';

const SESSIONS_KEY = 'backbeat-sessions';

// ── CRUD ─────────────────────────────────────────────────────

/**
 * Load all saved sessions from IndexedDB.
 * Returns an empty array if nothing has been saved yet.
 */
export async function loadSessions(): Promise<SessionRecord[]> {
  const data = await get<SessionRecord[]>(SESSIONS_KEY);
  return data ?? [];
}

/**
 * Persist the full sessions array to IndexedDB.
 * Overwrites whatever was previously stored.
 */
export async function saveSessions(sessions: SessionRecord[]): Promise<void> {
  await set(SESSIONS_KEY, sessions);
}

/**
 * Delete all session records from IndexedDB.
 */
export async function clearSessions(): Promise<void> {
  await del(SESSIONS_KEY);
}

// ── Statistics helpers ────────────────────────────────────────

export interface SessionComputedStats {
  /** Fraction of hits judged "just" (0–1). */
  justRate: number;
  /**
   * Average signed offset of "early" hits (typically negative, ms).
   * 0 if there are no early hits.
   */
  earlyBias: number;
  /**
   * Average signed offset of "late" hits (typically positive, ms).
   * 0 if there are no late hits.
   */
  lateBias: number;
  /** Total hits recorded in this session. */
  totalHits: number;
}

/**
 * Compute summary statistics for a set of hit records.
 *
 * @param hits       The HitRecord array from a session
 * @param _targetBpm BPM (reserved for future weighted analysis)
 */
export function computeSessionStats(
  hits: HitRecord[],
  _targetBpm: number,
): SessionComputedStats {
  if (hits.length === 0) {
    return { justRate: 0, earlyBias: 0, lateBias: 0, totalHits: 0 };
  }

  const justHits = hits.filter((h) => h.judgment === 'just');
  const earlyHits = hits.filter((h) => h.judgment === 'early');
  const lateHits = hits.filter((h) => h.judgment === 'late');

  const justRate = justHits.length / hits.length;

  const earlyBias =
    earlyHits.length > 0
      ? earlyHits.reduce((sum, h) => sum + h.offsetMs, 0) / earlyHits.length
      : 0;

  const lateBias =
    lateHits.length > 0
      ? lateHits.reduce((sum, h) => sum + h.offsetMs, 0) / lateHits.length
      : 0;

  return {
    justRate,
    earlyBias,
    lateBias,
    totalHits: hits.length,
  };
}
