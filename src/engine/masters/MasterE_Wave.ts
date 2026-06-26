// ============================================================
// src/engine/masters/MasterE_Wave.ts
// The Wave — swing-relative timing, dynamic just zone
// ============================================================

import {
  MasterBase,
  type MasterConfig,
  type JudgmentResult,
  type JustZone,
} from './MasterBase';

/**
 * MasterE_Wave accepts hits relative to the swung beat position.
 *
 * Swing context:
 *   In a swung groove, "even" 8th-note subdivisions are shifted so that
 *   the "& " of each beat lands later than the mathematical midpoint.
 *   The scheduling engine is responsible for computing the swung target
 *   time and passing the hit's offset *from that swung position* as offsetMs.
 *
 *   swingRatio: 0 = straight, 1 = full triplet shuffle (2:1 ratio)
 *
 * Just window (±12ms) is symmetrical around the swung position.
 * At higher swing ratios the just zone widens slightly (±2ms per 0.25 ratio)
 * to account for the looser feel of heavily swung music.
 */
export class MasterE_Wave extends MasterBase {
  readonly modifiesSchedule = false;

  readonly config: MasterConfig = {
    id: 'E',
    nameKey: 'masters.E.name',
    philosophyKey: 'masters.E.philosophy',
    subtitleKey: 'masters.E.subtitle',
    colorPrimary: '#00FFFF',
    colorSecondary: '#00AAAA',
    glowColor: 'rgba(0, 255, 255, 0.6)',
    bgColor: '#000A0A',
    isAvailable: true,
    // Base offsets from the swung position — dynamic, see getJustZone()
    justWindowStart: -12,
    justWindowEnd: 12,
  };

  /**
   * Returns the dynamic just zone, slightly widened for higher swing ratios.
   * At swingRatio=0: ±12ms
   * At swingRatio=1: ±14ms
   */
  override getJustZone(swingRatio = 0): JustZone {
    const base = 12;
    // Widen by up to ±2ms as swing increases
    const expansion = Math.round(swingRatio * 2);
    return {
      startMs: -(base + expansion),
      endMs: base + expansion,
    };
  }

  /**
   * Judge a hit relative to the swung beat position.
   * offsetMs should already be computed relative to the swung target.
   */
  override judge(offsetMs: number, swingRatio = 0): JudgmentResult {
    const zone = this.getJustZone(swingRatio);
    let judgment: JudgmentResult['judgment'];

    if (offsetMs >= zone.startMs && offsetMs <= zone.endMs) {
      judgment = 'just';
    } else if (offsetMs < zone.startMs) {
      judgment = 'early';
    } else {
      judgment = 'late';
    }

    return {
      judgment,
      offsetMs,
      feedbackKey: `masters.E.feedback.${judgment}`,
    };
  }
}
