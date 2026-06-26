// ============================================================
// src/store/useMetronomeStore.ts
// Runtime metronome state — NOT persisted (resets on page load)
// ============================================================

import { create } from 'zustand';
import type { Judgment, MuteMode, FootBeat } from '@/engine/types';

// ── Types ─────────────────────────────────────────────────────

/** Snapshot of the last recorded hit, used to drive feedback UI. */
export interface LastHitRecord {
  judgment: Judgment;
  offsetMs: number;
  feedbackKey: string;
  /** performance.now() timestamp for animation sequencing */
  timestamp: number;
}

export interface MetronomeStoreState {
  // ── Transport ────────────────────────────────────────────────
  isPlaying: boolean;
  /** Current BPM. Clamped to [40, 240]. */
  bpm: number;
  /** 0 = straight, 1 = full triplet shuffle. */
  swingRatio: number;
  muteMode: MuteMode;
  /** Number of count-in bars before the session starts (0–2). */
  countInBars: number;

  // ── Beat tracking ─────────────────────────────────────────────
  /** Current beat within the bar: 1–4. */
  currentBeat: number;
  /** Current bar index (0-based, counting only after count-in). */
  currentBar: number;
  /** True while the count-in bars are playing. */
  isCountingIn: boolean;

  // ── User options ──────────────────────────────────────────────
  /** Blind mode: suppress all visual timing feedback. */
  blindMode: boolean;
  /** Which beat the user keeps with their foot. */
  footBeat: FootBeat;

  // ── Microphone ───────────────────────────────────────────────
  /** True when mic input is active. */
  micActive: boolean;
  /** Amplitude threshold (0–1) for detecting a hit via microphone. */
  micThreshold: number;

  // ── Feedback ─────────────────────────────────────────────────
  /** Most recent hit judgment, or null before any hit this session. */
  lastHit: LastHitRecord | null;

  // ── Actions ──────────────────────────────────────────────────
  setPlaying: (v: boolean) => void;
  setBpm: (v: number) => void;
  setSwingRatio: (v: number) => void;
  setMuteMode: (m: MuteMode) => void;
  setCountInBars: (n: number) => void;
  setBeat: (beat: number, bar: number) => void;
  setCountingIn: (v: boolean) => void;
  setBlindMode: (v: boolean) => void;
  setFootBeat: (v: FootBeat) => void;
  setMicActive: (v: boolean) => void;
  setMicThreshold: (v: number) => void;
  /**
   * Record a new hit judgment. Updates lastHit with the current timestamp.
   * Called by the judgment engine immediately after evaluating a user input.
   */
  recordHit: (judgment: Judgment, offsetMs: number, feedbackKey: string) => void;
  /** Clear lastHit (e.g. when session stops). */
  clearLastHit: () => void;
}

// ── Store ─────────────────────────────────────────────────────

export const useMetronomeStore = create<MetronomeStoreState>()((set) => ({
  // ── Initial state ────────────────────────────────────────────
  isPlaying: false,
  bpm: 80,
  swingRatio: 0,
  muteMode: 'off',
  countInBars: 1,

  currentBeat: 1,
  currentBar: 0,
  isCountingIn: false,

  blindMode: false,
  footBeat: 'backbeat',

  micActive: false,
  micThreshold: 0.12,

  lastHit: null,

  // ── Actions ──────────────────────────────────────────────────

  setPlaying: (v) => set({ isPlaying: v }),

  setBpm: (v) => set({ bpm: Math.max(40, Math.min(240, Math.round(v))) }),

  setSwingRatio: (v) => set({ swingRatio: Math.max(0, Math.min(1, v)) }),

  setMuteMode: (m) => set({ muteMode: m }),

  setCountInBars: (n) =>
    set({ countInBars: Math.max(0, Math.min(2, Math.round(n))) }),

  setBeat: (beat, bar) => set({ currentBeat: beat, currentBar: bar }),

  setCountingIn: (v) => set({ isCountingIn: v }),

  setBlindMode: (v) => set({ blindMode: v }),

  setFootBeat: (v) => set({ footBeat: v }),

  setMicActive: (v) => set({ micActive: v }),

  setMicThreshold: (v) =>
    set({ micThreshold: Math.max(0, Math.min(1, v)) }),

  recordHit: (judgment, offsetMs, feedbackKey) =>
    set({
      lastHit: {
        judgment,
        offsetMs,
        feedbackKey,
        timestamp: performance.now(),
      },
    }),

  clearLastHit: () => set({ lastHit: null }),
}));
