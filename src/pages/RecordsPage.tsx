import { useEffect } from 'react';
import { useTranslation } from '@/i18n/react';
import { useSessionStore } from '@/store/useSessionStore';
import RecordsDashboard from '@/components/records/RecordsDashboard';
import styles from './RecordsPage.module.css';

export default function RecordsPage() {
  const { t } = useTranslation();
  const { loadSessions, isLoaded } = useSessionStore();

  useEffect(() => {
    if (!isLoaded) {
      loadSessions();
    }
  }, [isLoaded, loadSessions]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>{t('records.title')}</h1>
        <p className={styles.subtitle}>
          {t('nav.records')}
        </p>
      </div>
      <div className={styles.content}>
        <RecordsDashboard />
      </div>
    </div>
  );
}
