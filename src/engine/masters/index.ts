// ============================================================
// src/engine/masters/index.ts
// Master registry — single source of truth for all masters
// ============================================================

import { MasterA_Grid } from './MasterA_Grid';
import { MasterB_Pocket } from './MasterB_Pocket';
import { MasterC_Driver } from './MasterC_Driver';
import { MasterD_Void } from './MasterD_Void';
import { MasterE_Wave } from './MasterE_Wave';
import { MasterF_Echo } from './MasterF_Echo';
import { MasterG_Chaos } from './MasterG_Chaos';
import { MasterH_Mirror } from './MasterH_Mirror';
import type { MasterId } from './MasterBase';
import type { MasterBase as MasterBaseType } from './MasterBase';

// Re-export everything from MasterBase for convenience
export type {
  MasterId,
  Judgment,
  JudgmentResult,
  MasterConfig,
  JustZone,
} from './MasterBase';
export { MasterBase } from './MasterBase';

// Re-export individual master classes
export { MasterA_Grid } from './MasterA_Grid';
export { MasterB_Pocket } from './MasterB_Pocket';
export { MasterC_Driver } from './MasterC_Driver';
export { MasterD_Void } from './MasterD_Void';
export { MasterE_Wave } from './MasterE_Wave';
export { MasterF_Echo } from './MasterF_Echo';
export { MasterG_Chaos } from './MasterG_Chaos';
export { MasterH_Mirror } from './MasterH_Mirror';

// ── Registry ─────────────────────────────────────────────────

/**
 * Singleton instances of each master.
 * Always use getMaster() or MASTER_REGISTRY for access — do not instantiate
 * masters directly in component code.
 */
export const MASTER_REGISTRY: Record<MasterId, MasterBaseType> = {
  A: new MasterA_Grid(),
  B: new MasterB_Pocket(),
  C: new MasterC_Driver(),
  D: new MasterD_Void(),
  E: new MasterE_Wave(),
  F: new MasterF_Echo(),
  G: new MasterG_Chaos(),
  H: new MasterH_Mirror(),
};

/**
 * Get a master instance by ID.
 * @throws Never — all 8 IDs are guaranteed to be present in the registry.
 */
export function getMaster(id: MasterId): MasterBaseType {
  return MASTER_REGISTRY[id];
}

/**
 * Get all master instances in A–H order.
 */
export function getAllMasters(): MasterBaseType[] {
  return (Object.keys(MASTER_REGISTRY) as MasterId[])
    .sort()
    .map((id) => MASTER_REGISTRY[id]);
}

/**
 * Get only masters that are currently available for play.
 */
export function getAvailableMasters(): MasterBaseType[] {
  return getAllMasters().filter((m) => m.config.isAvailable);
}

/**
 * Convenience: get the CSS variable map for a given master ID.
 */
export function getMasterCSSVars(id: MasterId): Record<string, string> {
  return getMaster(id).getCSSVars();
}
