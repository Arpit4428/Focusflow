import React from 'react';
import { useFocusTimer } from '../../hooks/useFocusTimer';
import { VeyroBrandMark } from '../common/AcousticLens';
import { Play, Pause, Square, ExternalLink } from 'lucide-react';

interface PipFloatingTimerProps {
  onClose: () => void;
  onFocusOpener: () => void;
}

export const PipFloatingTimer: React.FC<PipFloatingTimerProps> = ({ onClose, onFocusOpener }) => {
  const {
    status,
    formattedTime,
    selectedSubjectName,
    selectedSubjectColor,
    pause,
    resume,
    stopAndSave,
  } = useFocusTimer();

  const isRunning = status === 'RUNNING';
  const isPaused = status === 'PAUSED';

  const handleTogglePlayPause = () => {
    if (isRunning) {
      pause();
    } else {
      resume();
    }
  };

  const handleEndSession = async () => {
    try {
      await stopAndSave();
    } finally {
      onClose();
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        padding: '16px 20px',
        boxSizing: 'border-box',
        backgroundColor: 'var(--design-canvas)',
        color: 'var(--design-ink)',
        fontFamily: 'var(--design-font-sans)',
        userSelect: 'none',
      }}
    >
      {/* ── Top Bar: Veyro Identity & Status Badge ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        {/* Brand identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <VeyroBrandMark size={16} variant="star" />
          <span
            style={{
              fontFamily: 'var(--design-font-display)',
              fontSize: '18px',
              lineHeight: 1,
              color: 'var(--design-ink)',
            }}
          >
            Veyro
          </span>
        </div>

        {/* Status & Subject Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', maxWidth: '180px', overflow: 'hidden' }}>
          {selectedSubjectName && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '2px 7px',
                borderRadius: 'var(--radius-badge)',
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                fontSize: '10.5px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: selectedSubjectColor || 'var(--accent-olive)',
                  flexShrink: 0,
                }}
              />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {selectedSubjectName}
              </span>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px',
              borderRadius: 'var(--design-control-radius)',
              backgroundColor: isRunning ? 'var(--design-accent-subtle)' : 'var(--design-surface-alt)',
              border: '1px solid var(--design-border)',
              fontFamily: 'var(--design-font-mono)',
              fontSize: '10px',
              fontWeight: 500,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: isRunning ? 'var(--design-accent)' : 'var(--design-ink-muted)',
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: isRunning ? 'var(--design-accent)' : 'var(--design-ink-muted)',
              }}
            />
            <span>{isRunning ? 'Focus' : 'Paused'}</span>
          </div>
        </div>
      </div>

      {/* ── Centerpiece: Large Elegant Digital Countdown ── */}
      <div style={{ textAlign: 'center', margin: 'auto 0' }}>
        <div
          style={{
            fontFamily: 'var(--font-digits)',
            fontVariantNumeric: 'tabular-nums',
            fontFeatureSettings: '"tnum" 1',
            fontSize: '44px',
            fontWeight: 600,
            letterSpacing: '-0.025em',
            color: isRunning ? 'var(--text-primary)' : isPaused ? 'var(--accent-amber)' : 'var(--text-primary)',
            lineHeight: 1.1,
            transition: 'color 0.2s ease',
          }}
        >
          {formattedTime}
        </div>
      </div>

      {/* ── Bottom Controls ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          paddingTop: '6px',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {/* Pause / Resume Button */}
          <button
            type="button"
            onClick={handleTogglePlayPause}
            className={isRunning ? 'btn btn-outline' : 'btn btn-primary'}
            style={{
              padding: '5px 12px',
              fontSize: '12px',
              borderRadius: 'var(--radius-btn)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            {isRunning ? (
              <>
                <Pause size={12} strokeWidth={2.2} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={12} fill="currentColor" strokeWidth={0} />
                <span>Resume</span>
              </>
            )}
          </button>

          {/* End Session Button */}
          <button
            type="button"
            onClick={handleEndSession}
            className="btn btn-outline"
            style={{
              padding: '5px 11px',
              fontSize: '12px',
              borderRadius: 'var(--radius-btn)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
            title="End and save session"
          >
            <Square size={11} fill="currentColor" />
            <span>End</span>
          </button>
        </div>

        {/* Return to App Button */}
        <button
          type="button"
          onClick={onFocusOpener}
          className="btn btn-ghost"
          style={{
            padding: '5px 8px',
            fontSize: '11px',
            color: 'var(--text-muted)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
          title="Switch to Veyro tab"
        >
          <ExternalLink size={12} />
          <span>App</span>
        </button>
      </div>
    </div>
  );
};
