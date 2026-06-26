// ============================================================
// src/engine/masters.ts
// Re-exports from masters/index.ts for backward compatibility.
// Use @/engine/masters/index directly for new code.
// ============================================================

export {
  getMaster,
  getAllMasters,
  getAvailableMasters,
  getMasterCSSVars,
  MASTER_REGISTRY,
  MasterBase,
} from './masters/index';

export type {
  MasterId,
  Judgment,
  JudgmentResult,
  MasterConfig,
  JustZone,
} from './masters/MasterBase';
