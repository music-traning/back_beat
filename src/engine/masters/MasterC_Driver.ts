// ============================================================
// src/engine/masters/MasterC_Driver.ts
// The Driver — pushes ahead of the beat (-12ms to -3ms)
// ============================================================

import { MasterBase, type MasterConfig } from './MasterBase';

export class MasterC_Driver extends MasterBase {
  readonly modifiesSchedule = false;

  readonly config: MasterConfig = {
    id: 'C',
    nameKey: 'masters.C.name',
    philosophyKey: 'masters.C.philosophy',
    subtitleKey: 'masters.C.subtitle',
    colorPrimary: '#FF2222',
    colorSecondary: '#AA0000',
    glowColor: 'rgba(255, 34, 34, 0.6)',
    bgColor: '#100000',
    isAvailable: true,
    // Driver pushes: slightly ahead of the beat is "just"
    justWindowStart: -12,
    justWindowEnd: -3,
  };
}
