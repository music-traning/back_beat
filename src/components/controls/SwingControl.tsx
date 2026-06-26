import { useTranslation } from '@/i18n/react';
import { useMetronomeStore } from '@/store/useMetronomeStore';
import styles from './SwingControl.module.css';

// swingRatio is stored as 0–1 in the store.
// The UI shows 0–100 (percent) for readability.
// This helper converts back and forth.
const toPercent = (ratio: number) => Math.round(ratio * 100);
const toRatio  = (pct: number)   => pct / 100;

// Generate wave indicator heights based on swing ratio (0–1)
function getWaveBars(ratio: number): number[] {
  const bars = 12;
  return Array.from({ length: bars }, (_, i) => {
    const t = i / (bars - 1);
    const isSwingBeat = i % 2 === 1;
    const base = 0.3;
    const swingBoost = isSwingBeat ? ratio * 0.7 : 0;   // ratio already 0–1
    const wave = Math.abs(Math.sin(t * Math.PI * 2)) * 0.3;
    return base + swingBoost + wave;
  });
}

export default function SwingControl() {
  const { t } = useTranslation();
  const { swingRatio, setSwingRatio } = useMetronomeStore(); // 0–1

  const pct      = toPercent(swingRatio);   // 0–100 for display
  const waveBars = getWaveBars(swingRatio);

  // Snap buttons: values in PERCENT (0–100) for easy comparison
  const MARKERS = [
    { pct: 0,  label: t('controls.swingLabels.straight') },
    { pct: 50, label: t('controls.swingLabels.shuffle')  },
    { pct: 66, label: t('controls.swingLabels.triplet')  },
  ];

  const getLabel = (): string => {
    if (pct === 0)  return t('controls.swingLabels.straight');
    if (pct < 30)   return t('controls.swingLabels.lightSwing');
    if (pct < 60)   return t('controls.swingLabels.shuffle');
    return t('controls.swingLabels.triplet');
  };

  return (
    <div className={styles.wrapper}>
      <span className={styles.label}>{t('controls.swing')}</span>

      <div className={styles.valueRow}>
        <input
          type="range"
          className={styles.slider}
          min={0}
          max={100}
          step={1}
          value={pct}                                          // display: 0–100
          onChange={(e) => setSwingRatio(toRatio(Number(e.target.value)))}  // store: 0–1
          aria-label={t('controls.swing')}
        />
        <span className={styles.value}>{pct}%</span>
      </div>

      {/* Snap markers */}
      <div className={styles.markers}>
        {MARKERS.map((m) => (
          <button
            key={m.pct}
            className={`${styles.markerLabel} ${Math.abs(pct - m.pct) < 5 ? styles.markerLabelActive : ''}`}
            onClick={() => setSwingRatio(toRatio(m.pct))}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px' }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Wave visualizer */}
      <div className={styles.waveIndicator} aria-hidden="true">
        {waveBars.map((h, i) => (
          <div
            key={i}
            className={styles.waveBar}
            style={{ height: `${h * 100}%`, opacity: 0.3 + h * 0.7 }}
          />
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-display)', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
          {getLabel()}
        </span>
      </div>
    </div>
  );
}
