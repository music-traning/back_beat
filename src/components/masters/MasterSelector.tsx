import { useTranslation } from '@/i18n/react';
import { useAppStore } from '@/store/useAppStore';
import { getAllMasters, getMaster } from '@/engine/masters';
import type { MasterId } from '@/engine/types';
import MasterCard from './MasterCard';
import styles from './MasterSelector.module.css';

const DIFFICULTY: Record<string, number> = {
  A: 5, B: 3, C: 3, D: 4, E: 4, F: 4, G: 5, H: 5,
};

export default function MasterSelector() {
  const { t } = useTranslation();
  const { selectedMasterId, setSelectedMaster } = useAppStore();
  const allMasters = getAllMasters();
  const selectedMaster = getMaster(selectedMasterId);
  const selectedConfig = selectedMaster.config;

  const available = allMasters.filter((m) => m.config.isAvailable);
  const upcoming = allMasters.filter((m) => !m.config.isAvailable);

  return (
    <div className={styles.wrapper}>
      {/* Available masters */}
      <div>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>Masters</span>
          <div className={styles.sectionLine} />
        </div>
        <div className={styles.grid}>
          {available.map((master) => (
            <MasterCard
              key={master.config.id}
              id={master.config.id}
              nameKey={master.config.nameKey}
              philosophyKey={master.config.philosophyKey}
              subtitleKey={master.config.subtitleKey}
              colorPrimary={master.config.colorPrimary}
              isAvailable={master.config.isAvailable}
              justWindowStart={master.config.justWindowStart}
              justWindowEnd={master.config.justWindowEnd}
              isSelected={selectedMasterId === master.config.id}
              difficulty={DIFFICULTY[master.config.id] ?? 3}
              onSelect={() => setSelectedMaster(master.config.id as MasterId)}
            />
          ))}
        </div>
      </div>

      {/* Coming soon */}
      <div>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>Coming Soon</span>
          <div className={styles.sectionLine} />
        </div>
        <div className={styles.grid}>
          {upcoming.map((master) => (
            <MasterCard
              key={master.config.id}
              id={master.config.id}
              nameKey={master.config.nameKey}
              philosophyKey={master.config.philosophyKey}
              subtitleKey={master.config.subtitleKey}
              colorPrimary={master.config.colorPrimary}
              isAvailable={master.config.isAvailable}
              justWindowStart={master.config.justWindowStart}
              justWindowEnd={master.config.justWindowEnd}
              isSelected={false}
              difficulty={DIFFICULTY[master.config.id] ?? 3}
              onSelect={() => {/* show info for unavailable */}}
            />
          ))}
        </div>
      </div>

      {/* Selected master description panel */}
      <div
        className={styles.descPanel}
        style={{
          '--master-color': selectedConfig.colorPrimary,
          '--master-color-dim': `${selectedConfig.colorPrimary}30`,
        } as React.CSSProperties}
      >
        <div>
          <div className={styles.descTitle}>{t(selectedConfig.nameKey as Parameters<typeof t>[0])}</div>
          <div className={styles.descSubtitle}>{t(selectedConfig.subtitleKey as Parameters<typeof t>[0])}</div>
        </div>
        <blockquote className={styles.descPhilosophy}>
          "{t(selectedConfig.philosophyKey as Parameters<typeof t>[0])}"
        </blockquote>
        <div className={styles.descMeta}>
          <div className={styles.descMetaItem}>
            <span className={styles.descMetaLabel}>Just Window</span>
            <span className={styles.descMetaValue}>
              {selectedConfig.justWindowStart}ms ~ +{selectedConfig.justWindowEnd}ms
            </span>
          </div>
          <div className={styles.descMetaItem}>
            <span className={styles.descMetaLabel}>Total window</span>
            <span className={styles.descMetaValue}>
              {selectedConfig.justWindowEnd - selectedConfig.justWindowStart}ms
            </span>
          </div>
          <div className={styles.descMetaItem}>
            <span className={styles.descMetaLabel}>Difficulty</span>
            <span className={styles.descMetaValue}>
              {'★'.repeat(DIFFICULTY[selectedConfig.id] ?? 3)}
              {'☆'.repeat(5 - (DIFFICULTY[selectedConfig.id] ?? 3))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
