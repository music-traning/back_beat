// ============================================================
// src/engine/masters/MasterD_Void.ts
// The Void — sparse click track, tests internal clock
// modifiesSchedule = true (suppresses most clicks)
// ============================================================

import { MasterBase, type MasterConfig, type JudgmentResult } from './MasterBase';

export class MasterD_Void extends MasterBase {
  /**
   * MasterD suppresses most metronome clicks.
   * The scheduling layer checks this flag and applies void-specific logic.
   */
  readonly modifiesSchedule = true;

  readonly config: MasterConfig = {
    id: 'D',
    nameKey: 'masters.D.name',
    philosophyKey: 'masters.D.philosophy',
    subtitleKey: 'masters.D.subtitle',
    colorPrimary: '#444444',
    colorSecondary: '#222222',
    glowColor: 'rgba(68, 68, 68, 0.5)',
    bgColor: '#060606',
    isAvailable: true,
    // Standard just window used when an individual hit is evaluated
    // (e.g. on the rare click that does sound)
    justWindowStart: -15,
    justWindowEnd: 15,
  };

  /**
   * Evaluates consistency of the user's internal pulse by comparing
   * the average inter-hit interval to the target BPM interval.
   *
   * @param hits      Array of hit objects with timestamps (ms, monotonic)
   * @param targetBpm The BPM the metronome is set to
   * @returns JudgmentResult based on how close the average interval is to target
   */
  judgeVoid(
    hits: Array<{ timestamp: number }>,
    targetBpm: number,
  ): JudgmentResult {
    const targetIntervalMs = (60 / targetBpm) * 1000;

    if (hits.length < 2) {
      // Not enough data to judge interval consistency
      return {
        judgment: 'miss',
        offsetMs: 0,
        feedbackKey: 'masters.D.feedback.miss',
      };
    }

    // Compute all inter-hit intervals
    const intervals: number[] = [];
    for (let i = 1; i < hits.length; i++) {
      intervals.push(hits[i].timestamp - hits[i - 1].timestamp);
    }

    // Average interval
    const avgInterval =
      intervals.reduce((sum, iv) => sum + iv, 0) / intervals.length;

    // Deviation from the target interval (positive = slow/late, negative = fast/early)
    const deviation = avgInterval - targetIntervalMs;

    // Re-use base judge() with the deviation as offsetMs
    // Just window: ±15ms from target interval
    return this.judge(deviation);
  }
}
