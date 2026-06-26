import { useMemo } from 'react';
import type { Judgment } from '@/engine/masters/MasterBase';
import styles from './BeatCircle.module.css';

export interface HitMarker {
  angle: number;       // 0-360 degrees
  judgment: Judgment;
  id: string;
  opacity: number;     // 0-1, fades over time
}

export interface BeatCircleProps {
  isPlaying: boolean;
  currentBeat: number;       // 1-4
  bpm: number;
  isCountingIn: boolean;
  blindMode: boolean;
  hits: HitMarker[];
  justZoneStart: number;     // angle in degrees (0-360)
  justZoneEnd: number;
  masterColor: string;
  footBeat: 'backbeat' | 'downbeat';
}

// SVG helpers
const CX = 200;
const CY = 200;
const RING_R = 160;
const DOT_R = 10;
const FOOT_MARKER_R = 140;

function degreesToXY(deg: number, r: number): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

function describeArc(startDeg: number, endDeg: number, r: number): string {
  // Normalize
  let start = ((startDeg % 360) + 360) % 360;
  let end = ((endDeg % 360) + 360) % 360;
  if (end <= start) end += 360;

  const startPos = degreesToXY(start, r);
  const endPos = degreesToXY(end, r);
  const span = end - start;
  const largeArc = span > 180 ? 1 : 0;

  return `M ${startPos.x} ${startPos.y} A ${r} ${r} 0 ${largeArc} 1 ${endPos.x} ${endPos.y}`;
}

const JUDGMENT_COLORS: Record<Judgment, string> = {
  just: '#00FF88',
  early: '#FFD700',
  late: '#4488FF',
  miss: '#555566',
};

const FOOT_BEAT_ANGLES = {
  backbeat: [144, 324],   // beats 2 & 4
  downbeat: [0, 180],     // beats 1 & 3 (0 = top = beat 1, 180 = beat 3)
};

export default function BeatCircle({
  isPlaying,
  currentBeat,
  bpm,
  isCountingIn,
  blindMode,
  hits,
  justZoneStart,
  justZoneEnd,
  masterColor,
  footBeat,
}: BeatCircleProps) {
  if (blindMode) {
    return <div style={{ width: '100%', maxWidth: 440, aspectRatio: '1', margin: '0 auto' }} />;
  }

  // Angle of the beat position dot: beat 1 at top (0°), 2 at 90°, 3 at 180°, 4 at 270°
  const beatAngle = ((currentBeat - 1) / 4) * 360;
  const dotPos = degreesToXY(beatAngle, RING_R);

  const justArcPath = useMemo(
    () => describeArc(justZoneStart, justZoneEnd, RING_R + 8),
    [justZoneStart, justZoneEnd]
  );

  const footAngles = FOOT_BEAT_ANGLES[footBeat];

  // Circumference for dash array
  const circumference = 2 * Math.PI * RING_R;
  // Inner faint ring
  const innerCircumference = 2 * Math.PI * 120;

  return (
    <div className={styles.wrapper}>
      <svg
        viewBox="0 0 400 400"
        className={`${styles.svg} ${isPlaying ? styles.svgPlaying : ''}`}
        aria-label={`Beat circle, beat ${currentBeat} of 4, ${bpm} BPM`}
        role="img"
      >
        <defs>
          <radialGradient id="bgGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={masterColor} stopOpacity="0.04" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>

          <filter id="glow-strong">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="glow-soft">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background fill */}
        <circle cx={CX} cy={CY} r={RING_R + 20} fill="url(#bgGrad)" />

        {/* Inner faint guide ring */}
        <circle
          cx={CX}
          cy={CY}
          r={120}
          fill="none"
          stroke={masterColor}
          strokeWidth={0.5}
          strokeOpacity={0.15}
          strokeDasharray={`${innerCircumference / 16} ${innerCircumference / 16}`}
        />

        {/* Quarter tick marks */}
        {[0, 90, 180, 270].map((deg, i) => {
          const outer = degreesToXY(deg, RING_R + 18);
          const inner = degreesToXY(deg, RING_R - 6);
          return (
            <line
              key={i}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={masterColor}
              strokeWidth={2.5}
              strokeOpacity={0.5}
            />
          );
        })}

        {/* Main ring */}
        <circle
          cx={CX}
          cy={CY}
          r={RING_R}
          fill="none"
          stroke={masterColor}
          strokeWidth={2}
          strokeOpacity={0.35}
          strokeDasharray={`${circumference / 32} ${circumference / 32}`}
        />

        {/* Just zone arc (outer) */}
        <path
          d={justArcPath}
          className={styles.justZoneArc}
          stroke={masterColor}
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          filter="url(#glow-soft)"
        />

        {/* Foot beat markers */}
        {footAngles.map((angle, i) => {
          const pos = degreesToXY(angle, FOOT_MARKER_R);
          return (
            <g key={i} className={styles.footMarker}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r={5}
                fill={masterColor}
                opacity={0.5}
              />
              <circle
                cx={pos.x}
                cy={pos.y}
                r={9}
                fill="none"
                stroke={masterColor}
                strokeWidth={1}
                opacity={0.3}
              />
            </g>
          );
        })}

        {/* Hit markers */}
        {hits.map((hit) => {
          const pos = degreesToXY(hit.angle, RING_R);
          const color = JUDGMENT_COLORS[hit.judgment];
          return (
            <g key={hit.id} className={styles.hitMarker} style={{ opacity: hit.opacity }}>
              <circle cx={pos.x} cy={pos.y} r={7} fill={color} opacity={0.85} />
              <circle
                cx={pos.x}
                cy={pos.y}
                r={12}
                fill="none"
                stroke={color}
                strokeWidth={1.5}
                opacity={0.4}
              />
            </g>
          );
        })}

        {/* Beat position dot */}
        {isPlaying && (
          <g filter="url(#glow-strong)" className={styles.beatDot}>
            <circle cx={dotPos.x} cy={dotPos.y} r={DOT_R + 4} fill={masterColor} opacity={0.2} />
            <circle cx={dotPos.x} cy={dotPos.y} r={DOT_R} fill="#ffffff" />
            <circle cx={dotPos.x} cy={dotPos.y} r={DOT_R - 3} fill={masterColor} />
          </g>
        )}

        {/* Center display */}
        <g className={styles.centerGroup}>
          {/* BPM */}
          <text
            x={CX}
            y={CY + 46}
            className={styles.bpmLabel}
            style={{ fill: 'var(--text-secondary)' }}
          >
            {bpm} BPM
          </text>

          {/* Beat number */}
          <text
            x={CX}
            y={CY + 4}
            className={`${styles.beatNumber} ${isCountingIn ? styles.beatNumberFlash : ''}`}
            style={{ fill: masterColor, filter: `drop-shadow(0 0 10px ${masterColor})` }}
          >
            {isCountingIn ? currentBeat : (isPlaying ? currentBeat : '—')}
          </text>

          {/* Count-in indicator */}
          {isCountingIn && (
            <text
              x={CX}
              y={CY - 58}
              fontSize={13}
              textAnchor="middle"
              fill="#FFD700"
              fontFamily="var(--font-display)"
              letterSpacing="0.15em"
              opacity={0.9}
            >
              COUNT IN
            </text>
          )}
        </g>
      </svg>
    </div>
  );
}
