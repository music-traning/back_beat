import { useTranslation } from '@/i18n/react';
import { useMetronomeStore } from '@/store/useMetronomeStore';
import type { MuteMode } from '@/engine/types';
import styles from './MuteControl.module.css';

const MUTE_OPTIONS: { value: MuteMode; labelKey: string }[] = [
  { value: 'off',           labelKey: 'controls.muteMode.off' },
  { value: '4-1',           labelKey: 'controls.muteMode.4-1' },
  { value: 'backbeat-only', labelKey: 'controls.muteMode.backbeat-only' },
  { value: 'every-other',   labelKey: 'controls.muteMode.every-other' },
];

const COUNT_IN_OPTIONS = [0, 1, 2];

export default function MuteControl() {
  const { t } = useTranslation();
  const { muteMode, setMuteMode, countInBars, setCountInBars } = useMetronomeStore();

  const countInLabel = (bars: number) => {
    if (bars === 0) return t('controls.countIn.bars0');
    if (bars === 1) return t('controls.countIn.bars1');
    return t('controls.countIn.bars2');
  };

  return (
    <div className={styles.wrapper}>
      <span className={styles.label}>{t('controls.muteMode.label')}</span>

      {/* Mute mode segmented control */}
      <div className={styles.segGroup} role="group" aria-label={t('controls.muteMode.label')}>
        {MUTE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`${styles.segBtn} ${muteMode === opt.value ? styles.segBtnActive : ''}`}
            onClick={() => setMuteMode(opt.value)}
            aria-pressed={muteMode === opt.value}
          >
            {t(opt.labelKey as Parameters<typeof t>[0])}
          </button>
        ))}
      </div>

      {/* Count-in bars */}
      <div className={styles.countInRow}>
        <span className={styles.countInLabel}>{t('controls.countIn.label')}</span>
        <div className={styles.countInTabs} role="group" aria-label={t('controls.countIn.label')}>
          {COUNT_IN_OPTIONS.map((bars) => (
            <button
              key={bars}
              className={`${styles.countInTab} ${countInBars === bars ? styles.countInTabActive : ''}`}
              onClick={() => setCountInBars(bars)}
              aria-pressed={countInBars === bars}
            >
              {countInLabel(bars)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
