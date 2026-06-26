import { useId } from 'react';
import { useTranslation } from '@/i18n/react';
import { useMetronomeStore } from '@/store/useMetronomeStore';
import type { FootBeat } from '@/engine/types';
import styles from './ModeToggle.module.css';

export default function ModeToggle() {
  const { t } = useTranslation();
  const { blindMode, setBlindMode, footBeat, setFootBeat } = useMetronomeStore();
  const blindId = useId();

  const FOOT_OPTIONS: { value: FootBeat; label: string }[] = [
    { value: 'backbeat', label: t('controls.footBeat.backbeat') },
    { value: 'downbeat', label: t('controls.footBeat.downbeat') },
  ];

  return (
    <div className={styles.wrapper}>
      {/* Blind mode toggle */}
      <div className={styles.row}>
        <span className={styles.rowLabel}>{t('controls.blindMode')}</span>
        <label className={styles.toggle} htmlFor={blindId}>
          <input
            id={blindId}
            type="checkbox"
            className={styles.toggleInput}
            checked={blindMode}
            onChange={(e) => setBlindMode(e.target.checked)}
            aria-label={t('controls.blindMode')}
          />
          <span className={styles.toggleSlider} />
        </label>
      </div>

      {blindMode && (
        <p className={styles.blindWarning}>
          ⚠ {t('controls.blindModeDesc')}
        </p>
      )}

      {/* Foot beat radio */}
      <div className={styles.row}>
        <span className={styles.rowLabel}>{t('controls.footBeat.label')}</span>
        <div className={styles.radioGroup} role="group" aria-label={t('controls.footBeat.label')}>
          {FOOT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              className={`${styles.radioBtn} ${footBeat === opt.value ? styles.radioBtnActive : ''}`}
              onClick={() => setFootBeat(opt.value)}
              aria-pressed={footBeat === opt.value}
            >
              {opt.value === 'backbeat' ? '2&4' : '1&3'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
