import { useTranslation } from '@/i18n/react';
import { useNavigate } from 'react-router-dom';
import MasterSelector from '@/components/masters/MasterSelector';
import styles from './MasterSelectPage.module.css';

export default function MasterSelectPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/');
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t('nav.masters')}</h1>
        <p className={styles.subtitle}>{t('help.masterSelect.title')}</p>
      </div>

      {/* MasterSelector manages its own selection via useAppStore */}
      <MasterSelector />

      <div className={styles.footer}>
        <button className={styles.startBtn} onClick={handleStart}>
          {t('controls.start')} ↁE        </button>
      </div>
    </div>
  );
}
