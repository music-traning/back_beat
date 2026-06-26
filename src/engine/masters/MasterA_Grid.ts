// ============================================================
// src/engine/masters/MasterA_Grid.ts
// The Grid — precise mathematical timing (±5ms window)
// ============================================================

import { MasterBase, type MasterConfig } from './MasterBase';

export class MasterA_Grid extends MasterBase {
  readonly modifiesSchedule = false;

  readonly config: MasterConfig = {
    id: 'A',
    nameKey: 'masters.A.name',
    philosophyKey: 'masters.A.philosophy',
    subtitleKey: 'masters.A.subtitle',
    colorPrimary: '#00BFFF',
    colorSecondary: '#0088CC',
    glowColor: 'rgba(0, 191, 255, 0.6)',
    bgColor: '#000810',
    isAvailable: true,
    // Tight symmetrical window — must hit within ±5ms of the grid
    justWindowStart: -5,
    justWindowEnd: 5,
  };
}
