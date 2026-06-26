import { Fragment } from 'react';
import { useTranslation } from '@/i18n/react';
import styles from './HeatmapChart.module.css';

const MASTER_COLORS: Record<string, string> = {
  A: '#00BFFF',
  B: '#8B00FF',
  C: '#FF2222',
  D: '#888888',
  E: '#00FFFF',
};

const BPM_RANGES = ['40-79', '80-99', '100-119', '120-159', '160+'];
const AVAILABLE_MASTERS = ['A', 'B', 'C', 'D', 'E'];

interface HeatmapData {
  bpmRange: string;
  masterId: string;
  justRate: number;
  count: number;
}

interface HeatmapChartProps {
  data: HeatmapData[];
}

function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [128, 128, 128];
}

export default function HeatmapChart({ data }: HeatmapChartProps) {
  const { t } = useTranslation();

  const getCell = (masterId: string, bpmRange: string) =>
    data.find((d) => d.masterId === masterId && d.bpmRange === bpmRange);

  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className={styles.wrapper}>
      <div className={styles.title}>{t('records.charts.bpmHeatmap')}</div>
      {data.length === 0 ? (
        <div className={styles.emptyState}>{t('records.noData')}</div>
      ) : (
        <div className={styles.grid}>
          {/* Corner */}
          <div className={styles.cornerCell} />
          {/* BPM Column Headers */}
          {BPM_RANGES.map((bpm) => (
            <div key={bpm} className={styles.colHeader}>
              {bpm}
            </div>
          ))}
          {/* Rows */}
          {AVAILABLE_MASTERS.map((masterId) => {
            const color = MASTER_COLORS[masterId] ?? '#888';
            const [r, g, b] = hexToRgb(color);
            return (
              <Fragment key={masterId}>
                <div className={styles.rowHeader} style={{ color }}>
                  {masterId}
                </div>
                {BPM_RANGES.map((bpmRange) => {
                  const cell = getCell(masterId, bpmRange);
                  const justRate = cell ? cell.justRate : 0;
                  const count = cell ? cell.count : 0;
                  const alpha = count > 0 ? 0.15 + (justRate * 0.85) : 0;
                  const sizeRatio = count > 0 ? 0.3 + (count / maxCount) * 0.7 : 0;
                  return (
                    <div key={`${masterId}-${bpmRange}`} className={styles.cell}>
                      {count > 0 && (
                        <div
                          className={styles.cellInner}
                          style={{
                            background: `rgba(${r},${g},${b},${alpha})`,
                            boxShadow: `0 0 ${justRate * 12}px rgba(${r},${g},${b},${justRate * 0.5})`,
                            transform: `scale(${sizeRatio})`,
                          }}
                          title={`Master ${masterId} @ ${bpmRange} BPM: ${Math.round(justRate * 100)}% Just (${count} sessions)`}
                        >
                          <span className={styles.cellPct}>
                            {Math.round(justRate * 100)}%
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </Fragment>
            );
          })}
        </div>
      )}
      <div className={styles.legend}>
        <span className={styles.legendLabel}>0%</span>
        <div className={styles.legendBar} />
        <span className={styles.legendLabel}>100% Just</span>
      </div>
    </div>
  );
}
