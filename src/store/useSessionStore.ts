// ============================================================
// src/store/useSessionStore.ts
// Session & history state — persisted via IndexedDB
// ============================================================

import { create } from 'zustand';
import type { MasterId, HitRecord, SessionRecord } from '@/engine/types';
import {
  loadSessions as loadSessionsFromDB,
  saveSessions as saveSessionsToDB,
  clearSessions as clearSessionsFromDB,
  computeSessionStats,
} from '@/storage/recordsStorage';

// ── Utility ───────────────────────────────────────────────────

/** Generate a simple unique ID (no external deps). */
function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Format epoch ms as 'YYYY-MM-DD' for display. */
function epochToDateString(epochMs: number): string {
  return new Date(epochMs).toISOString().split('T')[0];
}

// ── Types ─────────────────────────────────────────────────────

interface ActiveSession {
  id: string;
  masterId: MasterId;
  bpm: number;
  swingRatio: number;
  startTime: number; // epoch ms
}

// Chart data shapes
export interface JustRatePoint {
  date: string;
  justRate: number;
  masterId: MasterId;
}

export interface BpmHeatmapPoint {
  bpmRange: string;
  masterId: MasterId;
  justRate: number;
  count: number;
}

export interface MasterStats {
  avgEarlyBias: number;
  avgJustRate: number;
  totalSessions: number;
}

export interface SessionStoreState {
  // ── Data ─────────────────────────────────────────────────────
  sessions: SessionRecord[];
  currentSession: ActiveSession | null;
  currentHits: HitRecord[];
  /** True once the initial load from IndexedDB has completed. */
  isLoaded: boolean;

  // ── Actions ──────────────────────────────────────────────────

  /** Begin a new session. Replaces any in-flight session without saving it. */
  startSession: (masterId: MasterId, bpm: number, swingRatio: number) => void;

  /** Append a hit record to the current session's hit list. */
  recordHit: (hit: HitRecord) => void;

  /**
   * End the current session, compute stats, persist to IndexedDB,
   * and add the session to the in-memory list.
   */
  endSession: () => Promise<void>;

  /** Load all sessions from IndexedDB into memory. */
  loadSessions: () => Promise<void>;

  /** Delete all sessions from IndexedDB and clear in-memory state. */
  clearAllSessions: () => Promise<void>;

  // ── Selectors ────────────────────────────────────────────────

  /**
   * Returns the just-rate history (one point per session).
   * Optionally filtered by masterId.
   */
  getJustRateHistory: (masterId?: MasterId) => JustRatePoint[];

  /**
   * Returns a heatmap of just-rate grouped by BPM range and master.
   * BPM ranges: 40-59, 60-79, 80-99, 100-119, 120-139, 140-159, 160+
   */
  getBpmHeatmap: () => BpmHeatmapPoint[];

  /** Aggregate stats for a specific master across all their sessions. */
  getMasterStats: (masterId: MasterId) => MasterStats;
}

// ── BPM range helper ──────────────────────────────────────────

function bpmToRange(bpm: number): string {
  const ranges = [
    { max: 59, label: '40-59' },
    { max: 79, label: '60-79' },
    { max: 99, label: '80-99' },
    { max: 119, label: '100-119' },
    { max: 139, label: '120-139' },
    { max: 159, label: '140-159' },
  ];
  for (const r of ranges) {
    if (bpm <= r.max) return r.label;
  }
  return '160+';
}

// ── Store ─────────────────────────────────────────────────────

export const useSessionStore = create<SessionStoreState>()((set, get) => ({
  // ── Initial state ────────────────────────────────────────────
  sessions: [],
  currentSession: null,
  currentHits: [],
  isLoaded: false,

  // ── Actions ──────────────────────────────────────────────────

  startSession: (masterId, bpm, swingRatio) => {
    set({
      currentSession: {
        id: generateId(),
        masterId,
        bpm,
        swingRatio,
        startTime: Date.now(),
      },
      currentHits: [],
    });
  },

  recordHit: (hit) => {
    set((state) => ({
      currentHits: [...state.currentHits, hit],
    }));
  },

  endSession: async () => {
    const { currentSession, currentHits, sessions } = get();
    if (!currentSession) return;

    const endTime = Date.now();
    const stats = computeSessionStats(currentHits, currentSession.bpm);

    const record: SessionRecord = {
      id: currentSession.id,
      date: epochToDateString(currentSession.startTime),
      masterId: currentSession.masterId,
      bpm: currentSession.bpm,
      swingRatio: currentSession.swingRatio,
      startTime: currentSession.startTime,
      endTime,
      durationMs: endTime - currentSession.startTime,
      hits: currentHits,
      justRate: stats.justRate,
      earlyBias: stats.earlyBias,
      lateBias: stats.lateBias,
    };

    const updatedSessions = [...sessions, record];

    // Persist to IndexedDB first, then update in-memory state
    await saveSessionsToDB(updatedSessions);

    set({
      sessions: updatedSessions,
      currentSession: null,
      currentHits: [],
    });
  },

  loadSessions: async () => {
    const data = await loadSessionsFromDB();
    set({ sessions: data, isLoaded: true });
  },

  clearAllSessions: async () => {
    await clearSessionsFromDB();
    set({ sessions: [], currentSession: null, currentHits: [] });
  },

  // ── Selectors ────────────────────────────────────────────────

  getJustRateHistory: (masterId) => {
    const { sessions } = get();
    const filtered = masterId
      ? sessions.filter((s) => s.masterId === masterId)
      : sessions;

    return filtered.map((s) => ({
      date: s.date,
      justRate: s.justRate,
      masterId: s.masterId,
    }));
  },

  getBpmHeatmap: () => {
    const { sessions } = get();

    // Accumulate totals per (bpmRange, masterId)
    const map = new Map<string, { totalJustRate: number; count: number; masterId: MasterId }>();

    for (const session of sessions) {
      const bpmRange = bpmToRange(session.bpm);
      const key = `${bpmRange}::${session.masterId}`;
      const existing = map.get(key);
      if (existing) {
        existing.totalJustRate += session.justRate;
        existing.count += 1;
      } else {
        map.set(key, {
          totalJustRate: session.justRate,
          count: 1,
          masterId: session.masterId,
        });
      }
    }

    const result: BpmHeatmapPoint[] = [];
    for (const [key, value] of map) {
      const bpmRange = key.split('::')[0];
      result.push({
        bpmRange,
        masterId: value.masterId,
        justRate: value.totalJustRate / value.count,
        count: value.count,
      });
    }

    return result;
  },

  getMasterStats: (masterId) => {
    const { sessions } = get();
    const masterSessions = sessions.filter((s) => s.masterId === masterId);

    if (masterSessions.length === 0) {
      return { avgEarlyBias: 0, avgJustRate: 0, totalSessions: 0 };
    }

    const avgJustRate =
      masterSessions.reduce((sum, s) => sum + s.justRate, 0) / masterSessions.length;

    const avgEarlyBias =
      masterSessions.reduce((sum, s) => sum + s.earlyBias, 0) / masterSessions.length;

    return {
      avgEarlyBias,
      avgJustRate,
      totalSessions: masterSessions.length,
    };
  },
}));
