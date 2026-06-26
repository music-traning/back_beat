import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/i18n/react';
import { useMetronomeStore } from '@/store/useMetronomeStore';
import styles from './TapTempo.module.css';

const MIN_TAPS = 3;
const MAX_TAPS = 8;
const RESET_MS = 2000;

function medianBpm(intervals: number[]): number {
  if (intervals.length === 0) return 0;
  const sorted = [...intervals].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianMs =
    sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  return Math.round(60000 / medianMs);
}

export default function TapTempo() {
  const { t } = useTranslation();
  const { setBpm } = useMetronomeStore();
  const tapsRef = useRef<number[]>([]);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tappedBpm, setTappedBpm] = useState<number | null>(null);

  const handleTap = useCallback(() => {
    const now = performance.now();
    const taps = tapsRef.current;

    // Clear existing reset timer
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

    // If last tap was > 2s ago, restart
    if (taps.length > 0 && now - taps[taps.length - 1] > RESET_MS) {
      tapsRef.current = [];
    }

    tapsRef.current.push(now);

    // Keep only last MAX_TAPS taps
    if (tapsRef.current.length > MAX_TAPS) {
      tapsRef.current = tapsRef.current.slice(-MAX_TAPS);
    }

    // Calculate intervals
    const currentTaps = tapsRef.current;
    if (currentTaps.length >= MIN_TAPS) {
      const intervals: number[] = [];
      for (let i = 1; i < currentTaps.length; i++) {
        intervals.push(currentTaps[i] - currentTaps[i - 1]);
      }
      const computed = medianBpm(intervals);
      if (computed >= 40 && computed <= 240) {
        setTappedBpm(computed);
        setBpm(computed);
      }
    } else {
      setTappedBpm(null);
    }

    // Schedule reset
    resetTimerRef.current = setTimeout(() => {
      tapsRef.current = [];
      setTappedBpm(null);
    }, RESET_MS);
  }, [setBpm]);

  return (
    <div className={styles.wrapper}>
      <motion.button
        className={styles.tapBtn}
        onPointerDown={handleTap}
        whileTap={{ scale: 0.88 }}
        transition={{ type: 'spring', stiffness: 700, damping: 18 }}
        aria-label="Tap to set tempo"
      >
        <span className={styles.tapBpm}>
          {tappedBpm !== null ? tappedBpm : t('controls.tapTempo')}
        </span>
        <span className={styles.tapLabel}>
          {tappedBpm !== null ? 'BPM' : 'TAP'}
        </span>
      </motion.button>
      <span className={styles.hint}>
        {tappedBpm !== null ? t('controls.tapApplied') : t('controls.tapHint')}
      </span>
    </div>
  );
}
