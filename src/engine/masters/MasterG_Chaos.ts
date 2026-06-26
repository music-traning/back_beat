// ============================================================
// src/engine/masters/MasterG_Chaos.ts
// Chaos — fluctuating tempo, tests moment-to-moment feel
// (Coming Soon — isAvailable: false)
// ============================================================

import { MasterBase, type MasterConfig } from './MasterBase';

export class MasterG_Chaos extends MasterBase {
  readonly modifiesSchedule = false;

  readonly config: MasterConfig = {
    id: 'G',
    nameKey: 'masters.G.name',
    philosophyKey: 'masters.G.philosophy',
    subtitleKey: 'masters.G.subtitle',
    colorPrimary: '#888888',
    colorSecondary: '#555555',
    glowColor: 'rgba(136, 136, 136, 0.4)',
    bgColor: '#080808',
    isAvailable: false,
    // Placeholder window — chaos logic randomises the target, TBD
    justWindowStart: -20,
    justWindowEnd: 20,
  };
}
