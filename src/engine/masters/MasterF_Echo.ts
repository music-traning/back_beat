// ============================================================
// src/engine/masters/MasterF_Echo.ts
// Echo — analyzes your own playing and reflects it back
// (Coming Soon — isAvailable: false)
// ============================================================

import { MasterBase, type MasterConfig } from './MasterBase';

export class MasterF_Echo extends MasterBase {
  readonly modifiesSchedule = false;

  readonly config: MasterConfig = {
    id: 'F',
    nameKey: 'masters.F.name',
    philosophyKey: 'masters.F.philosophy',
    subtitleKey: 'masters.F.subtitle',
    colorPrimary: '#AAAAAA',
    colorSecondary: '#777777',
    glowColor: 'rgba(170, 170, 170, 0.4)',
    bgColor: '#0A0A0A',
    isAvailable: false,
    // Placeholder window — actual logic TBD when implemented
    justWindowStart: -10,
    justWindowEnd: 10,
  };
}
