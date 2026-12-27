import React, { useId } from 'react';

export interface InstrumentField {
  id: string;
  code: string;
  name: string;
  frequencyLabel: string;
  description: string;
  focusDefault: number;
  waveCycles: number;
  coreOffsetX: number;
  coreOffsetY: number;
}

export const INSTRUMENT_FIELDS: InstrumentField[] = [
  {
    id: 'clarity',
    code: 'FIELD 01',
    name: 'Clarity',
    frequencyLabel: '46 kHz',
    description: 'A warm center with a calm, diffused outer focus field.',
    focusDefault: 65,
    waveCycles: 2.5,
    coreOffsetX: 46,
    coreOffsetY: 54,
  },
  {
    id: 'deep-work',
    code: 'FIELD 02',
    name: 'Diffusion',
    frequencyLabel: '62 kHz',
    description: 'Expanded peripheral stillness for sustained problem sets.',
    focusDefault: 78,
    waveCycles: 3.2,
    coreOffsetX: 54,
    coreOffsetY: 48,
  },
  {
    id: 'refraction',
    code: 'FIELD 03',
    name: 'Refraction',
    frequencyLabel: '84 kHz',
    description: 'Tight focal convergence for timed reading and recall.',
    focusDefault: 52,
    waveCycles: 4.0,
    coreOffsetX: 43,
    coreOffsetY: 46,
  },
  {
    id: 'resonance',
    code: 'FIELD 04',
    name: 'Resonance',
    frequencyLabel: '32 kHz',
    description: 'Low-cadence harmonic intervals for evening review.',
    focusDefault: 88,
    waveCycles: 1.8,
    coreOffsetX: 50,
    coreOffsetY: 58,
  },
];

interface AcousticLensProps {
  size?: number | string;
  focusIntensity?: number; // 0 to 100
  fieldIndex?: number;
  showDegreeLabels?: boolean;
  progressRatio?: number; // Optional 0..1 active arc around track
  animate?: boolean;
  children?: React.ReactNode;
}

export const AcousticLens: React.FC<AcousticLensProps> = ({
  size = 440,
  focusIntensity = 65,
  fieldIndex = 0,
  showDegreeLabels = true,
  progressRatio,
  children,
}) => {
  const uid = useId().replace(/:/g, '');
  const clampedFocus = Math.max(15, Math.min(100, focusIntensity));
  const cx = 220;
  const cy = 220;

  // 72 precision calibration ticks around circumference (every 5 degrees)
  const outerTicks = React.useMemo(() => {
    return Array.from({ length: 72 }, (_, i) => {
      const deg = i * 5;
      const rad = ((deg - 90) * Math.PI) / 180;
      const isCardinal = i % 18 === 0;
      const isMajor = i % 6 === 0;
      const innerR = 180;
      const outerR = isCardinal ? 194 : isMajor ? 189 : 185;
      return {
        x1: cx + Math.cos(rad) * innerR,
        y1: cy + Math.sin(rad) * innerR,
        x2: cx + Math.cos(rad) * outerR,
        y2: cy + Math.sin(rad) * outerR,
        isCardinal,
        isMajor,
      };
    });
  }, []);

  // Main calibrated circular ring geometry
  const trackR = 160;
  const trackCirc = 2 * Math.PI * trackR;
  const hasExplicitProgress = typeof progressRatio === 'number';
  const activeRatio = hasExplicitProgress
    ? Math.max(0, Math.min(1, progressRatio))
    : clampedFocus / 100;
  const sweepDashOffset = trackCirc * (1 - activeRatio);
  const startAngleDeg = hasExplicitProgress ? -90 : -90 + fieldIndex * 48;

  // Endpoint indicator dot along the active arc
  const endAngleRad = ((startAngleDeg + activeRatio * 360) * Math.PI) / 180;
  const markerX = cx + Math.cos(endAngleRad) * trackR;
  const markerY = cy + Math.sin(endAngleRad) * trackR;

  return (
    <div
      style={{
        position: 'relative',
        width: typeof size === 'number' ? `${size}px` : size,
        maxWidth: '100%',
        aspectRatio: '1 / 1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto',
      }}
    >
      <svg
        viewBox="0 0 440 440"
        style={{
          width: '100%',
          height: '100%',
          overflow: 'visible',
          display: 'block',
        }}
        aria-hidden="true"
      >
        <defs>
          {/* Ultra-subtle flat ambient wash only (zero glaring specular orb) */}
          <radialGradient id={`dial-wash-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--design-accent)" stopOpacity="0.06" />
            <stop offset="72%" stopColor="var(--design-accent)" stopOpacity="0.015" />
            <stop offset="100%" stopColor="var(--design-surface)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Clean subtle flat center tint */}
        <circle cx={cx} cy={cy} r={146} fill={`url(#dial-wash-${uid})`} />

        {/* Outer calibration tick marks */}
        <g>
          {outerTicks.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isCardinal ? 'var(--design-accent)' : 'var(--design-ink)'}
              strokeOpacity={t.isCardinal ? 0.85 : t.isMajor ? 0.34 : 0.14}
              strokeWidth={t.isCardinal ? 1.5 : 1}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Cardinal Degree Readouts */}
        {showDegreeLabels && (
          <g
            style={{
              fontFamily: 'var(--design-font-mono)',
              fontSize: '10px',
              fill: 'var(--design-ink-muted)',
              letterSpacing: '0.06em',
            }}
          >
            <text x={cx} y={16} textAnchor="middle">00°</text>
            <text x={424} y={cy + 3} textAnchor="middle">90°</text>
            <text x={cx} y={432} textAnchor="middle">180°</text>
            <text x={16} y={cy + 3} textAnchor="middle">270°</text>
          </g>
        )}

        {/* Base Track Circle */}
        <circle
          cx={cx}
          cy={cy}
          r={trackR}
          fill="none"
          stroke="var(--design-border-strong)"
          strokeOpacity="0.55"
          strokeWidth={hasExplicitProgress ? 6 : 2}
        />

        {/* Inner Architectural Dotted Calibration Ring */}
        <circle
          cx={cx}
          cy={cy}
          r={140}
          fill="none"
          stroke="var(--design-border)"
          strokeWidth="1"
          strokeDasharray="2 7"
        />

        {/* Hairline Outer Orbit Ring */}
        <circle
          cx={cx}
          cy={cy}
          r={174}
          fill="none"
          stroke="var(--design-border)"
          strokeWidth="0.9"
        />

        {/* Active Terracotta Arc */}
        {activeRatio > 0.005 && (
          <>
            <circle
              cx={cx}
              cy={cy}
              r={trackR}
              fill="none"
              stroke="var(--design-accent)"
              strokeWidth={hasExplicitProgress ? 7 : 3.2}
              strokeLinecap="round"
              strokeDasharray={trackCirc}
              strokeDashoffset={sweepDashOffset}
              transform={`rotate(${startAngleDeg} ${cx} ${cy})`}
              style={{
                transition: 'stroke-dashoffset 520ms var(--design-ease), transform 520ms var(--design-ease)',
              }}
            />
            <circle
              cx={markerX}
              cy={markerY}
              r={hasExplicitProgress ? 5 : 4}
              fill="var(--design-surface)"
              stroke="var(--design-accent)"
              strokeWidth="2.5"
              style={{
                transition: 'cx 520ms var(--design-ease), cy 520ms var(--design-ease)',
              }}
            />
          </>
        )}
      </svg>

      {/* Center Overlay Slot */}
      {children && (
        <div
          style={{
            position: 'absolute',
            inset: '18%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

interface HarmonicWaveformProps {
  width?: number;
  height?: number;
  cycles?: number;
  amplitude?: number; // 0..1
  phase?: number;
}

export const HarmonicWaveform: React.FC<HarmonicWaveformProps> = ({
  width = 180,
  height = 44,
  cycles = 2.5,
  amplitude = 0.72,
  phase = 0,
}) => {
  const path = React.useMemo(() => {
    const midY = height / 2;
    const ampPx = (height * 0.36) * Math.max(0.15, Math.min(1, amplitude));
    const steps = 64;
    const coords: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * width;
      const envelope = Math.sin(t * Math.PI);
      const y = midY - Math.sin(t * Math.PI * 2 * cycles + phase) * ampPx * (0.55 + 0.45 * envelope);
      coords.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return coords.join(' ');
  }, [width, height, cycles, amplitude, phase]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', overflow: 'visible', maxWidth: '100%' }}
      aria-hidden="true"
    >
      <line
        x1={0}
        y1={height / 2}
        x2={width}
        y2={height / 2}
        stroke="var(--design-accent)"
        strokeOpacity="0.25"
        strokeWidth="1.2"
      />
      <path
        d={path}
        fill="none"
        stroke="var(--design-accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        style={{
          transition: 'd var(--design-duration) var(--design-ease)',
        }}
      />
    </svg>
  );
};

export const VeyroBrandMark: React.FC<{ size?: number; variant?: 'rings' | 'star' }> = ({
  size = 22,
}) => {
  // Unified minimal architectural focus dial monogram (clean, balanced at all sizes)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.45" />
      <path
        d="M12 2.75A9.25 9.25 0 1 1 5.45 18.54"
        stroke="var(--design-accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
    </svg>
  );
};
