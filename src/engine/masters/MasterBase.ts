// ============================================================
// src/engine/masters/MasterBase.ts
// Abstract base class for all BackBeat Trainer masters
// ============================================================

export type MasterId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
export type Judgment = 'early' | 'just' | 'late' | 'miss';

export interface JudgmentResult {
  judgment: Judgment;
  offsetMs: number;
  /** i18n key e.g. 'masters.A.feedback.just' */
  feedbackKey: string;
}

export interface MasterConfig {
  id: MasterId;
  /** i18n key for display name e.g. 'masters.A.name' */
  nameKey: string;
  /** i18n key for philosophy quote e.g. 'masters.A.philosophy' */
  philosophyKey: string;
  /** i18n key for subtitle e.g. 'masters.A.subtitle' */
  subtitleKey: string;
  colorPrimary: string;   // CSS color
  colorSecondary: string; // CSS color
  glowColor: string;      // rgba string for glow
  bgColor: string;        // CSS background color
  isAvailable: boolean;
  /** Inclusive lower bound for "just" window (ms, negative = early) */
  justWindowStart: number;
  /** Inclusive upper bound for "just" window (ms, positive = late) */
  justWindowEnd: number;
}

export interface JustZone {
  startMs: number;
  endMs: number;
}

export abstract class MasterBase {
  abstract readonly config: MasterConfig;

  /**
   * Whether this master overrides the normal beat schedule
   * (e.g. MasterD_Void suppresses most clicks).
   */
  abstract readonly modifiesSchedule: boolean;

  /**
   * Core judgment method.
   * offsetMs: signed offset from the target beat grid position
   *   negative = hit was early, positive = hit was late
   * swingRatio: 0 (straight) → 1 (full shuffle), used by some masters
   */
  judge(offsetMs: number, _swingRatio?: number): JudgmentResult {
    const { justWindowStart, justWindowEnd, id } = this.config;
    let judgment: Judgment;

    if (offsetMs >= justWindowStart && offsetMs <= justWindowEnd) {
      judgment = 'just';
    } else if (offsetMs < justWindowStart) {
      judgment = 'early';
    } else {
      // offsetMs > justWindowEnd
      judgment = 'late';
    }

    return {
      judgment,
      offsetMs,
      feedbackKey: `masters.${id}.feedback.${judgment}`,
    };
  }

  /** Returns the "just" zone in ms. Overridden by dynamic masters (e.g. MasterE). */
  getJustZone(_swingRatio?: number): JustZone {
    return {
      startMs: this.config.justWindowStart,
      endMs: this.config.justWindowEnd,
    };
  }

  /**
   * Returns a set of CSS custom property overrides for this master's theme.
   * Consumers should apply these to the root element or a scoped container.
   */
  getCSSVars(): Record<string, string> {
    return {
      '--master-color': this.config.colorPrimary,
      '--master-color-secondary': this.config.colorSecondary,
      '--master-glow': `0 0 20px ${this.config.glowColor}`,
      '--master-bg': this.config.bgColor,
    };
  }
}
