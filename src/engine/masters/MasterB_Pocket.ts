// ============================================================
// src/engine/masters/MasterB_Pocket.ts
// Deep Pocket — sits behind the beat (+8ms to +20ms)
// ============================================================

import { MasterBase, type MasterConfig } from './MasterBase';

export class MasterB_Pocket extends MasterBase {
  readonly modifiesSchedule = false;

  readonly config: MasterConfig = {
    id: 'B',
    nameKey: 'masters.B.name',
    philosophyKey: 'masters.B.philosophy',
    subtitleKey: 'masters.B.subtitle',
    colorPrimary: '#8B00FF',
    colorSecondary: '#5500AA',
    glowColor: 'rgba(139, 0, 255, 0.6)',
    bgColor: '#050010',
    isAvailable: true,
    // Deep pocket: slightly behind the beat is "just"
    justWindowStart: 8,
    justWindowEnd: 20,
  };
}
