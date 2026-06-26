import { useTranslation } from '@/i18n/react';
import { useAppStore } from '@/store/useAppStore';
import CalibrationPanel from '@/components/calibration/CalibrationPanel';
import AutoCalibration from '@/components/calibration/AutoCalibration';
import styles from './CalibrationPage.module.css';

export default function CalibrationPage() {
  const { t } = useTranslation();
  const { calibration } = useAppStore();

  const effectiveOffset =
    calibration.useAuto && calibration.autoMeasuredMs !== null
      ? calibration.autoMeasuredMs
      : calibration.manualOffsetMs;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t('calibration.title')}</h1>
        <p className={styles.subtitle}>{t('calibration.subtitle')}</p>
      </div>

      {/* Effective offset indicator */}
      <div className={styles.effectiveCard}>
        <div className={styles.effectiveLabel}>{t('calibration.effectiveOffset')}</div>
        <div className={styles.effectiveValue}>
          {effectiveOffset > 0 ? '+' : ''}{effectiveOffset}
          <span className={styles.effectiveUnit}>ms</span>
        </div>
        {calibration.useAuto && calibration.autoMeasuredMs !== null && (
          <div className={styles.effectiveBadge}>{t('calibration.useAuto')}</div>
        )}
      </div>

      <div className={styles.panels}>
        {/* These components manage their own state via useAppStore internally */}
        <CalibrationPanel />
        <AutoCalibration />
      </div>
    </div>
  );
}
