import { motion } from 'framer-motion';
import { useTranslation } from '@/i18n/react';
import styles from './MasterCard.module.css';

export interface MasterCardProps {
  id: string;
  nameKey: string;
  philosophyKey: string;
  subtitleKey: string;
  colorPrimary: string;
  isAvailable: boolean;
  justWindowStart: number;  // ms (negative = before beat)
  justWindowEnd: number;    // ms (positive = after beat)
  isSelected: boolean;
  difficulty: number;       // 1-5
  onSelect: () => void;
}

export default function MasterCard({
  id,
  nameKey,
  philosophyKey,
  subtitleKey,
  colorPrimary,
  isAvailable,
  justWindowStart,
  justWindowEnd,
  isSelected,
  difficulty,
  onSelect,
}: MasterCardProps) {
  const { t } = useTranslation();

  // Just window visualization: map ±200ms total range to 100%
  const totalRange = 400; // -200 to +200ms
  const windowWidth = (justWindowEnd - justWindowStart) / totalRange;
  const windowLeft = (justWindowStart + 200) / totalRange;

  const cardStyle = {
    '--card-color': colorPrimary,
    '--card-color-dim': `${colorPrimary}18`,
  } as React.CSSProperties;

  return (
    <motion.div
      className={`${styles.card} ${isSelected ? styles.cardSelected : ''} ${!isAvailable ? styles.cardUnavailable : ''}`}
      style={cardStyle}
      whileHover={
        isAvailable
          ? { y: -6, boxShadow: `0 12px 32px ${colorPrimary}40, 0 0 0 1px ${colorPrimary}` }
          : { y: -2 }
      }
      whileTap={isAvailable ? { scale: 0.97 } : {}}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      aria-pressed={isSelected}
      aria-label={`${t(nameKey)} master${isAvailable ? '' : ' - coming soon'}`}
    >
      {/* Coming soon overlay */}
      {!isAvailable && (
        <div className={styles.unavailableOverlay}>
          <span className={styles.comingSoonBadge}>{t('common.comingSoon')}</span>
        </div>
      )}

      {/* Header */}
      <div className={styles.cardHeader}>
        <span
          className={styles.colorDot}
          style={{
            background: colorPrimary,
            boxShadow: isSelected ? `0 0 8px ${colorPrimary}` : 'none',
          }}
        />
        <span className={styles.masterId}>{id}</span>
      </div>

      {/* Name */}
      <div>
        <div
          className={styles.masterName}
          style={isSelected ? { color: colorPrimary, textShadow: `0 0 12px ${colorPrimary}60` } : {}}
        >
          {t(nameKey)}
        </div>
        <div className={styles.masterSubtitle}>{t(subtitleKey)}</div>
      </div>

      {/* Philosophy */}
      <p className={styles.philosophy} style={{ borderColor: colorPrimary }}>
        {t(philosophyKey)}
      </p>

      {/* Just window */}
      <div className={styles.justWindow}>
        <span className={styles.justWindowLabel}>Just window</span>
        <div className={styles.justWindowTrack}>
          <div
            className={styles.justWindowFill}
            style={{
              left: `${windowLeft * 100}%`,
              width: `${windowWidth * 100}%`,
            }}
          />
        </div>
        <span className={styles.justWindowText}>
          {justWindowStart}ms ~ +{justWindowEnd}ms
        </span>
      </div>

      {/* Difficulty */}
      <div className={styles.difficulty}>
        <span className={styles.diffLabel}>{t('common.difficulty')}</span>
        {Array.from({ length: 5 }, (_, i) => (
          <span
            key={i}
            className={`${styles.diffDot} ${i < difficulty ? styles.diffDotFilled : ''}`}
            style={i < difficulty ? { boxShadow: `0 0 4px ${colorPrimary}` } : {}}
          />
        ))}
      </div>
    </motion.div>
  );
}
