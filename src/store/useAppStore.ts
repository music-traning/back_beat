// ============================================================
// src/store/useAppStore.ts
// Global app-level state — persisted to localStorage
// ============================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MasterId } from '@/engine/types';

// ── Types ─────────────────────────────────────────────────────

export interface CalibrationState {
  /** User-entered manual offset in ms (+ve compensates for late detection) */
  manualOffsetMs: number;
  /** Result of the auto-calibration measurement, or null if not yet run */
  autoMeasuredMs: number | null;
  /** If true, use autoMeasuredMs instead of manualOffsetMs */
  useAuto: boolean;
}

export interface AppState {
  // ── Preferences (persisted) ─────────────────────────────────
  language: 'ja' | 'en';
  selectedMasterId: MasterId;
  calibration: CalibrationState;

  // ── UI state ─────────────────────────────────────────────────
  helpModalOpen: boolean;
  helpContext: string;
  micError: string | null; // 追加: マイクに関するエラーメッセージ

  // ── Actions ──────────────────────────────────────────────────
  setLanguage: (lang: 'ja' | 'en') => void;
  setSelectedMaster: (id: MasterId) => void;
  /** Merge a partial calibration update */
  setCalibration: (c: Partial<CalibrationState>) => void;
  openHelp: (context: string) => void;
  closeHelp: () => void;
  setMicError: (msg: string | null) => void; // 追加: エラーをセットする関数

  // ── Computed ─────────────────────────────────────────────────
  /**
   * Returns the effective latency compensation offset in ms.
   * Prefers autoMeasuredMs when useAuto is true and a value exists;
   * falls back to manualOffsetMs.
   */
  getEffectiveOffset: () => number;
}

// ── Store ─────────────────────────────────────────────────────

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ── Initial state ────────────────────────────────────────
      language: 'ja',
      selectedMasterId: 'A',
      calibration: {
        manualOffsetMs: 0,
        autoMeasuredMs: null,
        useAuto: false,
      },
      helpModalOpen: false,
      helpContext: 'trainer',
      micError: null, // 追加: 初期状態はエラーなし

      // ── Actions ──────────────────────────────────────────────

      setLanguage: (lang) => set({ language: lang }),

      setSelectedMaster: (id) => set({ selectedMasterId: id }),

      setCalibration: (partial) =>
        set((state) => ({
          calibration: { ...state.calibration, ...partial },
        })),

      openHelp: (context) =>
        set({ helpModalOpen: true, helpContext: context }),

      closeHelp: () => set({ helpModalOpen: false }),

      setMicError: (msg) => set({ micError: msg }), // 追加: エラー更新処理

      // ── Computed ─────────────────────────────────────────────

      getEffectiveOffset: () => {
        const { calibration } = get();
        if (calibration.useAuto && calibration.autoMeasuredMs !== null) {
          return calibration.autoMeasuredMs;
        }
        return calibration.manualOffsetMs;
      },
    }),
    {
      name: 'backbeat-app-state',
      // Only persist user preferences — exclude transient UI state
      partialize: (state) => ({
        language: state.language,
        selectedMasterId: state.selectedMasterId,
        calibration: state.calibration,
        // ※micErrorはここに入れないことで、ページ更新時にエラー状態がリセットされるようにしています
      }),
    },
  ),
);