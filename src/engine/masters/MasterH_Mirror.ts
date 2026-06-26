// ============================================================
// src/engine/masters/MasterH_Mirror.ts
// The Mirror — judges you against your own habits
// (Coming Soon — isAvailable: false)
// ============================================================

import { MasterBase, type MasterConfig } from './MasterBase';

export class MasterH_Mirror extends MasterBase {
  readonly modifiesSchedule = false;

  readonly config: MasterConfig = {
    id: 'H',
    nameKey: 'masters.H.name',
    philosophyKey: 'masters.H.philosophy',
    subtitleKey: 'masters.H.subtitle',
    colorPrimary: '#FF88FF',
    colorSecondary: '#AA44AA',
    glowColor: 'rgba(255, 136, 255, 0.5)',
    bgColor: '#0A000A',
    isAvailable: false,
    // Placeholder — The Mirror adapts its just zone to the user's historical bias
    justWindowStart: -10,
    justWindowEnd: 10,
  };
}
