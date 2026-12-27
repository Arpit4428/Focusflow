import React from 'react';

interface CalibratedLoaderProps {
  message?: string;
  fullScreen?: boolean;
  compact?: boolean;
}

export const CalibratedLoader: React.FC<CalibratedLoaderProps> = ({
  message = 'Calibrating Veyro Studio...',
  fullScreen = false,
  compact = false,
}) => {
  const dialSize = compact ? 76 : 118;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? '14px' : '22px',
        minHeight: fullScreen ? '100vh' : compact ? '180px' : '280px',
        width: '100%',
        padding: compact ? '24px 16px' : '48px 20px',
        backgroundColor: fullScreen ? 'var(--design-canvas)' : 'transparent',
        color: 'var(--design-ink)',
      }}
    >
      {/* Orbital Calibrated Motion Ring */}
      <div
        style={{
          position: 'relative',
          width: `${dialSize}px`,
          height: `${dialSize}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Outer rotating calibration ticks */}
        <svg
          viewBox="0 0 120 120"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            animation: 'veyroOrbitCw 10s linear infinite',
          }}
          aria-hidden="true"
        >
          {Array.from({ length: 24 }, (_, i) => {
            const rad = ((i * 15 - 90) * Math.PI) / 180;
            const isMajor = i % 6 === 0;
            const r1 = 52;
            const r2 = isMajor ? 58 : 55.5;
            return (
              <line
                key={i}
                x1={60 + Math.cos(rad) * r1}
                y1={60 + Math.sin(rad) * r1}
                x2={60 + Math.cos(rad) * r2}
                y2={60 + Math.sin(rad) * r2}
                stroke={isMajor ? 'var(--design-accent)' : 'var(--design-ink)'}
                strokeOpacity={isMajor ? 0.85 : 0.25}
                strokeWidth={isMajor ? 1.5 : 1}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Counter-rotating dotted guide circle */}
        <svg
          viewBox="0 0 120 120"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            animation: 'veyroOrbitCcw 14s linear infinite',
          }}
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r="44"
            fill="none"
            stroke="var(--design-border-strong)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
        </svg>

        {/* Active sweeping Terracotta arc */}
        <svg
          viewBox="0 0 120 120"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            animation: 'spin 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite',
          }}
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r="35"
            fill="none"
            stroke="var(--design-border)"
            strokeWidth="2"
          />
          <circle
            cx="60"
            cy="60"
            r="35"
            fill="none"
            stroke="var(--design-accent)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="220"
            strokeDashoffset="145"
          />
        </svg>

        {/* Breathing center focal point */}
        <div
          style={{
            width: compact ? '8px' : '11px',
            height: compact ? '8px' : '11px',
            borderRadius: '50%',
            backgroundColor: 'var(--design-accent)',
            animation: 'pulseDot 1.8s ease-in-out infinite',
          }}
        />
      </div>

      {/* Studio Lockup & Moving Baseline Wave */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        {fullScreen && (
          <div
            style={{
              fontFamily: 'var(--design-font-display)',
              fontSize: '28px',
              lineHeight: 1,
              letterSpacing: 'var(--design-display-tracking)',
              color: 'var(--design-ink)',
            }}
          >
            Veyro
          </div>
        )}

        {/* Flowing mini wave trace */}
        <svg
          width="110"
          height="16"
          viewBox="0 0 110 16"
          style={{ overflow: 'hidden', opacity: 0.85 }}
          aria-hidden="true"
        >
          <g style={{ animation: 'veyroWaveDrift 2.2s linear infinite' }}>
            <path
              d="M 0 8 Q 13.75 1 27.5 8 T 55 8 T 82.5 8 T 110 8 T 137.5 8 T 165 8 T 192.5 8 T 220 8"
              fill="none"
              stroke="var(--design-accent)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <span
          className="text-meta"
          style={{
            fontSize: '11px',
            letterSpacing: '0.09em',
            color: 'var(--design-ink-muted)',
          }}
        >
          {message}
        </span>
      </div>
    </div>
  );
};
