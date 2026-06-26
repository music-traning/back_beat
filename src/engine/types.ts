// ============================================================
// src/engine/types.ts
// Canonical shared types for the BackBeat Trainer engine.
// ============================================================

export type MasterId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export type Judgment = 'early' | 'just' | 'late' | 'miss';

export type MuteMode = 'off' | '4-1' | 'backbeat-only' | 'every-other';

export type FootBeat = 'backbeat' | 'downbeat';

export interface JudgmentResult {
  judgment: Judgment;
  offsetMs: number;
  /** i18n key e.g. 'masters.A.feedback.just' */
  feedbackKey: string;
}

export interface HitRecord {
  timestamp: number;
  offsetMs: number;
  judgment: Judgment;
  /** Beat number 1-4 */
  beat: number;
  bpm: number;
  masterId: MasterId;
}

export interface SessionRecord {
  id: string;
  date: string;
  masterId: MasterId;
  bpm: number;
  swingRatio: number;
  startTime: number;
  endTime: number;
  durationMs: number;
  hits: HitRecord[];
  justRate: number;
  earlyBias: number;
  lateBias: number;
}

export interface MasterConfig {
  id: MasterId;
  nameKey: string;
  philosophyKey: string;
  subtitleKey: string;
  colorPrimary: string;
  colorSecondary: string;
  glowColor: string;
  bgColor: string;
  isAvailable: boolean;
  justWindowStart: number;
  justWindowEnd: number;
}

export interface JustZone {
  startMs: number;
  endMs: number;
}

export interface CalibrationSettings {
  manualOffsetMs: number;
  autoMeasuredMs: number | null;
  useAuto: boolean;
  effectiveOffsetMs: number;
}

export interface MetronomeConfig {
  bpm: number;
  swingRatio: number;
  muteMode: MuteMode;
  masterId: MasterId;
  countInBars: number;
  footBeat: FootBeat;
}

export type OnBeatCallback = (
  beat: 1 | 2 | 3 | 4,
  bar: number,
  scheduledTime: number,
  isMuted: boolean
) => void;
