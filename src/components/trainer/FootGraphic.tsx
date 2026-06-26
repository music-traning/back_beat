import { motion, AnimatePresence } from 'framer-motion';
import styles from './FootGraphic.module.css';

interface FootGraphicProps {
  currentBeat: number;    // 1-4
  isPlaying: boolean;
  blindMode: boolean;
  footBeat: 'backbeat' | 'downbeat';
}

const BACKBEAT_BEATS = new Set([2, 4]);
const DOWNBEAT_BEATS = new Set([1, 3]);

const springConfig = { type: 'spring' as const, stiffness: 600, damping: 18 };

export default function FootGraphic({ currentBeat, isPlaying, blindMode, footBeat }: FootGraphicProps) {
  if (blindMode) return null;

  const activeBeatSet = footBeat === 'backbeat' ? BACKBEAT_BEATS : DOWNBEAT_BEATS;
  const isActive = isPlaying && activeBeatSet.has(currentBeat);

  return (
    <div className={styles.wrapper} aria-hidden="true">
      {/* Left foot */}
      <div className={styles.foot}>
        <motion.div
          className={`${styles.footIcon} ${isActive ? styles.footIconActive : ''}`}
          animate={isActive ? { y: -10, scale: 1.2, rotate: -8 } : { y: 0, scale: 1, rotate: 0 }}
          transition={springConfig}
        >
          🦶
        </motion.div>
        <span className={`${styles.footLabel} ${isActive ? styles.footLabelActive : ''}`}>
          {footBeat === 'backbeat' ? '2 & 4' : '1 & 3'}
        </span>
      </div>

      {/* Beat indicator dots */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {[1, 2, 3, 4].map((b) => {
          const isThisBeat = isPlaying && currentBeat === b;
          const isFootBeat = activeBeatSet.has(b);
          return (
            <motion.div
              key={b}
              animate={{
                scale: isThisBeat ? 1.5 : 1,
                opacity: isThisBeat ? 1 : (isFootBeat ? 0.6 : 0.2),
              }}
              transition={{ type: 'spring', stiffness: 800, damping: 20 }}
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: isThisBeat
                  ? 'var(--master-color)'
                  : isFootBeat
                  ? 'var(--master-color)'
                  : 'var(--text-dim)',
                boxShadow: isThisBeat ? '0 0 8px var(--master-color)' : 'none',
              }}
            />
          );
        })}
      </div>

      {/* Right foot (mirror) */}
      <div className={styles.foot}>
        <motion.div
          className={`${styles.footIcon} ${isActive ? styles.footIconActive : ''}`}
          animate={isActive ? { y: -10, scale: 1.2, rotate: 8 } : { y: 0, scale: 1, rotate: 0 }}
          transition={{ ...springConfig, delay: 0.03 }}
          style={{ transform: 'scaleX(-1)' }}
        >
          🦶
        </motion.div>
        <span className={`${styles.footLabel} ${isActive ? styles.footLabelActive : ''}`}>
          {footBeat === 'backbeat' ? '2 & 4' : '1 & 3'}
        </span>
      </div>
    </div>
  );
}
