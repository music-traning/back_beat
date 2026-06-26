import { useTranslation } from '@/i18n/react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import styles from './JustRateChart.module.css';

const MASTER_COLORS: Record<string, string> = {
  A: '#00BFFF',
  B: '#8B00FF',
  C: '#FF2222',
  D: '#888888',
  E: '#00FFFF',
  F: '#AAAAAA',
  G: '#777777',
  H: '#FF88FF',
};

interface DataPoint {
  date: string;
  justRate: number;
  masterId: string;
}

interface ChartRow {
  date: string;
  [key: string]: number | string;
}

interface JustRateChartProps {
  data: DataPoint[];
}

export default function JustRateChart({ data }: JustRateChartProps) {
  const { t } = useTranslation();

  if (!data || data.length === 0) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.title}>{t('records.charts.justHistory')}</div>
        <div className={styles.emptyState}>{t('records.noData')}</div>
      </div>
    );
  }

  // Pivot: group by date, one column per master
  const masterIds = [...new Set(data.map((d) => d.masterId))].sort();
  const dateMap = new Map<string, ChartRow>();

  data.forEach((d) => {
    if (!dateMap.has(d.date)) {
      dateMap.set(d.date, { date: d.date });
    }
    const row = dateMap.get(d.date)!;
    row[d.masterId] = Math.round(d.justRate * 100);
  });

  const chartData = [...dateMap.values()].sort((a, b) =>
    String(a.date).localeCompare(String(b.date))
  );

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.title}>{t('records.charts.justHistory')}</div>
      <div className={styles.chartArea}>
        <ResponsiveContainer width="100%" height="100%" minHeight={200}>
          <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fill: '#8888aa', fontSize: 10, fontFamily: 'Orbitron, sans-serif' }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: '#8888aa', fontSize: 10, fontFamily: 'Orbitron, sans-serif' }}
              axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: '#10101a',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 8,
                fontFamily: 'Inter, sans-serif',
                fontSize: 12,
              }}
              labelStyle={{ color: '#e8e8f0', fontFamily: 'Orbitron, sans-serif', fontSize: 10 }}
              formatter={(value) => [`${value ?? 0}%`, ''] as [string, string]}
              labelFormatter={(label) => formatDate(String(label))}
            />
            <Legend
              wrapperStyle={{ paddingTop: 8 }}
              formatter={(value) => (
                <span style={{ color: '#8888aa', fontFamily: 'Orbitron', fontSize: 10 }}>
                  {value}
                </span>
              )}
            />
            {masterIds.map((id) => (
              <Line
                key={id}
                type="monotone"
                dataKey={id}
                name={`Master ${id}`}
                stroke={MASTER_COLORS[id] ?? '#ffffff'}
                strokeWidth={2}
                dot={{ fill: MASTER_COLORS[id] ?? '#fff', r: 3 }}
                activeDot={{ r: 5, strokeWidth: 0 }}
                connectNulls
                style={{ filter: `drop-shadow(0 0 4px ${MASTER_COLORS[id] ?? '#fff'})` }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className={styles.legend}>
        {masterIds.map((id) => (
          <div key={id} className={styles.legendItem}>
            <div
              className={styles.legendDot}
              style={{
                background: MASTER_COLORS[id] ?? '#fff',
                boxShadow: `0 0 6px ${MASTER_COLORS[id] ?? '#fff'}`,
              }}
            />
            Master {id}
          </div>
        ))}
      </div>
    </div>
  );
}
