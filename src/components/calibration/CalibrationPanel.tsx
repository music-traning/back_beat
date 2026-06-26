import { useTranslation } from '@/i18n/react';
import { useAppStore } from '@/store/useAppStore';
import styles from './CalibrationPanel.module.css';

export default function CalibrationPanel() {
  const { t } = useTranslation();
  const { calibration, setCalibration } = useAppStore();
  const offsetMs = calibration.manualOffsetMs;

  const setOffset = (v: number) => setCalibration({ manualOffsetMs: v });

  const valueClass =
    offsetMs > 0 ? styles.valuePositive
    : offsetMs < 0 ? styles.valueNegative
    : styles.valueZero;

  const hintText = (() => {
    if (offsetMs === 0) return t('calibration.noOffset');
    if (offsetMs > 0) return t('calibration.offsetDelaying').replace('{{ms}}', String(Math.abs(offsetMs)));
    return t('calibration.offsetAdvancing').replace('{{ms}}', String(Math.abs(offsetMs)));
  })();

  return (
    <div className={styles.panel}>
      <h2 className={styles.heading}>{t('calibration.manual')}</h2>

      <p className={styles.description}>
        {t('calibration.manualDesc')}
        <br /><br />
        <strong>{t('calibration.manualPositive')}</strong>
        <br />
        <strong>{t('calibration.manualNegative')}</strong>
        <br /><br />
        <em>{t('calibration.manualRange')}</em>
      </p>

      {/* Current value display */}
      <div className={`${styles.currentValue} ${valueClass}`}>
        {offsetMs > 0 ? '+' : ''}{offsetMs} ms
      </div>

      {/* Slider */}
      <div className={styles.inputRow}>
        <span className={styles.inputLabel}>{t('calibration.offset')}</span>
        <input
          type="range"
          className={styles.sliderTrack}
          min={-200}
          max={200}
          step={1}
          value={offsetMs}
          onChange={(e) => setOffset(Number(e.target.value))}
          style={{
            accentColor: offsetMs > 0 ? '#2255aa' : offsetMs < 0 ? '#aa2233' : '#888',
          }}
          aria-label={t('calibration.manualOffset')}
        />
        <input
          type="number"
          className={styles.numberInput}
          min={-200}
          max={200}
          value={offsetMs}
          onChange={(e) => setOffset(Number(e.target.value))}
          aria-label={t('calibration.manualOffset')}
        />
      </div>

      <p className={styles.hint}>{hintText}</p>

      <button
        className={styles.resetBtn}
        onClick={() => setOffset(0)}
        disabled={offsetMs === 0}
      >
        {t('calibration.resetTo0')}
      </button>
    </div>
  );
}
