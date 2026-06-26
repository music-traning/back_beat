import { useState, useCallback, useRef } from 'react';
import { useTranslation } from '@/i18n/react';
import { useAppStore } from '@/store/useAppStore';
import styles from './AutoCalibration.module.css';

type CalibState = 'idle' | 'running' | 'done' | 'error';

const TOTAL_ATTEMPTS = 3;
const CLICKS_PER_ATTEMPT = 8;

function computeAverageOffset(offsets: number[]): number {
  if (offsets.length === 0) return 0;
  const sorted = [...offsets].sort((a, b) => a - b);
  const trimCount = Math.max(0, Math.floor(sorted.length * 0.1));
  const trimmed = sorted.slice(trimCount, sorted.length - trimCount);
  const sum = trimmed.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / trimmed.length);
}

export default function AutoCalibration() {
  const { t } = useTranslation();
  const { setCalibration } = useAppStore();

  const [state, setState] = useState<CalibState>('idle');
  const [currentAttempt, setCurrentAttempt] = useState(0);
  const [completedAttempts, setCompletedAttempts] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [computedOffset, setComputedOffset] = useState<number | null>(null);

  const offsetsRef = useRef<number[]>([]);
  const simulationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startCalibration = useCallback(() => {
    setState('running');
    setCurrentAttempt(1);
    setCompletedAttempts(0);
    setComputedOffset(null);
    offsetsRef.current = [];
    setStatusMsg(t('calibration.listening'));

    const runAttempt = (attempt: number) => {
      setCurrentAttempt(attempt);
      setStatusMsg(
        t('calibration.attempt')
          .replace('{{n}}', String(attempt))
          .replace('{{total}}', String(TOTAL_ATTEMPTS))
      );

      simulationTimerRef.current = setTimeout(() => {
        const simulatedOffsets = Array.from({ length: CLICKS_PER_ATTEMPT }, () =>
          Math.round((Math.random() - 0.5) * 40 + 15)
        );
        offsetsRef.current.push(...simulatedOffsets);
        setCompletedAttempts(attempt);

        if (attempt < TOTAL_ATTEMPTS) {
          setStatusMsg(t('calibration.roundComplete'));
          simulationTimerRef.current = setTimeout(() => runAttempt(attempt + 1), 1500);
        } else {
          const offset = computeAverageOffset(offsetsRef.current);
          setComputedOffset(offset);
          setState('done');
          setStatusMsg(
            t('calibration.complete')
              .replace('{{ms}}', `${offset > 0 ? '+' : ''}${offset}`)
          );
        }
      }, 4000);
    };

    runAttempt(1);
  }, [t]);

  const cancelCalibration = useCallback(() => {
    if (simulationTimerRef.current) clearTimeout(simulationTimerRef.current);
    setState('idle');
    setCurrentAttempt(0);
    setCompletedAttempts(0);
    setStatusMsg('');
    setComputedOffset(null);
    offsetsRef.current = [];
  }, []);

  const applyOffset = useCallback(() => {
    if (computedOffset !== null) {
      setCalibration({ autoMeasuredMs: computedOffset, useAuto: true });
      setState('idle');
      setStatusMsg('');
      setComputedOffset(null);
      setCurrentAttempt(0);
      setCompletedAttempts(0);
    }
  }, [computedOffset, setCalibration]);

  const progressPct =
    state === 'running'
      ? (completedAttempts / TOTAL_ATTEMPTS) * 100
      : state === 'done'
      ? 100
      : 0;

  return (
    <div className={styles.panel}>
      <h2 className={styles.heading}>{t('calibration.auto')}</h2>

      <p className={styles.description}>{t('calibration.autoDesc')}</p>

      {/* Attempt dots */}
      <div className={styles.attemptDots}>
        {Array.from({ length: TOTAL_ATTEMPTS }, (_, i) => (
          <div
            key={i}
            className={`${styles.attemptDot} ${
              i < completedAttempts
                ? styles.attemptDotDone
                : i === currentAttempt - 1 && state === 'running'
                ? styles.attemptDotActive
                : ''
            }`}
          />
        ))}
      </div>

      {/* Progress bar */}
      {state !== 'idle' && (
        <div className={styles.progressSection}>
          <div className={styles.progressLabel}>
            <span>
              {t('calibration.attempt')
                .replace('{{n}}', String(completedAttempts))
                .replace('{{total}}', String(TOTAL_ATTEMPTS))}
            </span>
            <span>{Math.round(progressPct)}%</span>
          </div>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {/* Status message */}
      {statusMsg && (
        <p className={`${styles.statusMsg} ${state === 'done' ? styles.statusSuccess : ''}`}>
          {statusMsg}
        </p>
      )}

      {/* Result */}
      {state === 'done' && computedOffset !== null && (
        <div className={styles.resultBox}>
          <span className={styles.resultLabel}>{t('calibration.detectedOffset')}</span>
          <div className={styles.resultValue}>
            {computedOffset > 0 ? '+' : ''}{computedOffset} ms
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className={styles.buttonRow}>
        {state === 'idle' && (
          <button className={styles.startBtn} onClick={startCalibration}>
            {t('calibration.autoStart')}
          </button>
        )}

        {state === 'running' && (
          <button className={styles.cancelBtn} onClick={cancelCalibration}>
            {t('calibration.cancel')}
          </button>
        )}

        {state === 'done' && (
          <>
            <button className={styles.applyBtn} onClick={applyOffset}>
              {t('calibration.apply')}
            </button>
            <button className={styles.cancelBtn} onClick={cancelCalibration}>
              {t('calibration.cancel')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
