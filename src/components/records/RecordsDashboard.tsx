import { useEffect, useState } from 'react';
import { useTranslation } from '@/i18n/react';
import { useSessionStore } from '@/store/useSessionStore';
import JustRateChart from './JustRateChart';
import HeatmapChart from './HeatmapChart';
import styles from './RecordsDashboard.module.css';

const MASTER_COLORS: Record<string, string> = {
  A: '#00BFFF', B: '#8B00FF', C: '#FF2222', D: '#888888', E: '#00FFFF',
  F: '#AAAAAA', G: '#777777', H: '#FF88FF',
};
const AVAILABLE_MASTERS = ['A', 'B', 'C', 'D', 'E'];

export default function RecordsDashboard() {
  const { t } = useTranslation();
  const { sessions, clearAllSessions, getJustRateHistory, getBpmHeatmap, getMasterStats } =
    useSessionStore();
  const [confirmClear, setConfirmClear] = useState(false);

  const totalSessions = sessions.length;
  const totalMs = sessions.reduce((acc, s) => acc + (s.durationMs ?? 0), 0);
  const totalMinutes = Math.floor(totalMs / 60000);
  const totalSeconds = Math.floor((totalMs % 60000) / 1000);

  const allHits = sessions.flatMap((s) => s.hits ?? []);
  const overallJustRate =
    allHits.length > 0
      ? allHits.filter((h) => h.judgment === 'just').length / allHits.length
      : 0;

  const justRateHistory = getJustRateHistory();
  const bpmHeatmap = getBpmHeatmap();

  const handleClear = async () => {
    if (confirmClear) {
      await clearAllSessions();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
    }
  };

  useEffect(() => {
    if (confirmClear) {
      const timer = setTimeout(() => setConfirmClear(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [confirmClear]);

  return (
    <div className={styles.dashboard}>
      {/* Summary Cards */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{totalSessions}</div>
          <div className={styles.statLabel}>{t('records.sessions')}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>
            {totalMinutes}
            <span className={styles.statUnit}>{t('records.minutes')}</span>
            {totalSeconds}
            <span className={styles.statUnit}>{t('records.seconds')}</span>
          </div>
          <div className={styles.statLabel}>{t('records.totalTime')}</div>
        </div>
        <div className={styles.statCard}>
          <div
            className={styles.statValue}
            style={{ color: 'var(--neon-just)', textShadow: '0 0 12px var(--neon-just)' }}
          >
            {Math.round(overallJustRate * 100)}
            <span className={styles.statUnit}>%</span>
          </div>
          <div className={styles.statLabel}>{t('records.justRate')}</div>
        </div>
      </div>

      {/* Charts */}
      {sessions.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🥁</div>
          <div className={styles.emptyText}>{t('records.noData')}</div>
        </div>
      ) : (
        <>
          <JustRateChart data={justRateHistory} />
          <HeatmapChart data={bpmHeatmap} />

          {/* Master Stats Table */}
          <div className={styles.masterStats}>
            <div className={styles.sectionTitle}>{t('records.charts.masterStats')}</div>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t('nav.masters')}</th>
                    <th>{t('records.justRate')}</th>
                    <th>{t('records.bias.early')}</th>
                    <th>{t('records.bias.late')}</th>
                    <th>{t('records.sessions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {AVAILABLE_MASTERS.map((id) => {
                    const stats = getMasterStats(id as 'A' | 'B' | 'C' | 'D' | 'E');
                    const color = MASTER_COLORS[id];
                    if (stats.totalSessions === 0) return null;
                    const biasLabel =
                      Math.abs(stats.avgEarlyBias) < 5
                        ? t('records.bias.balanced')
                        : stats.avgEarlyBias < 0
                        ? t('records.bias.early')
                        : t('records.bias.late');
                    return (
                      <tr key={id}>
                        <td>
                          <span className={styles.masterId} style={{ color }}>
                            {id}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: 'var(--neon-just)' }}>
                            {Math.round(stats.avgJustRate * 100)}%
                          </span>
                        </td>
                        <td className={styles.biasCell}>
                          {stats.avgEarlyBias.toFixed(1)}ms
                        </td>
                        <td className={styles.biasCell}>—</td>
                        <td>{stats.totalSessions}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Clear Data */}
      <div className={styles.clearSection}>
        <button
          className={`${styles.clearBtn} ${confirmClear ? styles.clearConfirm : ''}`}
          onClick={handleClear}
        >
          {confirmClear ? t('records.clearConfirm') : t('records.clearData')}
        </button>
      </div>
    </div>
  );
}
