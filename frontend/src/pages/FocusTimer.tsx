import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFocusTimer } from '../hooks/useFocusTimer';
import { subjectService } from '../services/subjectService';
import { sessionService } from '../services/sessionService';
import { FocusHistoryList } from '../components/focus/FocusHistoryList';
import { CalibratedLoader } from '../components/common/CalibratedLoader';
import {
  AcousticLens,
  HarmonicWaveform,
  INSTRUMENT_FIELDS,
} from '../components/common/AcousticLens';
import type { Subject } from '../types/subject';
import type { FocusSession } from '../types/session';
import type { ApiError } from '../types/auth';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Clock,
  AlertCircle,
  BookOpen,
  ExternalLink,
  Info,
} from 'lucide-react';

export const FocusTimer: React.FC = () => {
  const navigate = useNavigate();

  const {
    status,
    elapsedSeconds,
    formattedTime,
    selectedSubjectId,
    selectedSubjectName,
    selectedSubjectColor,
    setSelectedSubject,
    start,
    pause,
    resume,
    stopAndSave,
    reset,
    isPipSupported,
    isPipActive,
    openPip,
    closePip,
  } = useFocusTimer();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [todaySessions, setTodaySessions] = useState<FocusSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [todaySeconds, setTodaySeconds] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Interactive Optics calibration state (pure visual preview accompanying live timer)
  const [fieldIndex, setFieldIndex] = useState(0);
  const [focusCalibration, setFocusCalibration] = useState(65);

  const activeField = INSTRUMENT_FIELDS[fieldIndex];

  const fetchSubjects = useCallback(async () => {
    setLoadingSubjects(true);
    try {
      const data = await subjectService.getSubjects();
      setSubjects(data);
      if (data.length > 0 && !selectedSubjectId && status === 'IDLE') {
        setSelectedSubject(data[0].id, data[0].name, data[0].color || '');
      }
    } catch {
      // ignore error
    } finally {
      setLoadingSubjects(false);
    }
  }, [selectedSubjectId, status, setSelectedSubject]);

  const fetchTodaySessions = useCallback(async () => {
    setLoadingSessions(true);
    try {
      const all = await sessionService.getSessions();
      const todayStr = new Date().toISOString().slice(0, 10);
      const todayList = all.filter((s) => s.startedAt.slice(0, 10) === todayStr);
      setTodaySessions(todayList);
      setTodaySeconds(todayList.reduce((acc, s) => acc + s.duration, 0));
    } catch {
      // ignore
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
    fetchTodaySessions();
  }, [fetchSubjects, fetchTodaySessions]);

  useEffect(() => {
    if (status === 'COMPLETED') {
      fetchTodaySessions();
    }
  }, [status, fetchTodaySessions]);

  const formatSecondsHuman = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m`;
    return `${sec}s`;
  };

  const handleStart = () => {
    if (!selectedSubjectId) {
      setFeedback({ type: 'error', message: 'Please select a subject before starting a focus session.' });
      return;
    }

    setFeedback(null);
    const result = start();
    if (!result.success && result.error) {
      setFeedback({ type: 'error', message: result.error });
    }
  };

  const handleStop = async () => {
    setFeedback(null);
    try {
      const completed = await stopAndSave();
      if (completed && completed.durationSeconds >= 1) {
        setFeedback({
          type: 'success',
          message: `Focus session recorded: ${formatSecondsHuman(completed.durationSeconds)}! Great work.`,
        });
      } else {
        setFeedback({ type: 'success', message: 'Focus session ended.' });
      }
      await fetchTodaySessions();
    } catch (err) {
      const apiErr = err as ApiError;
      setFeedback({ type: 'error', message: apiErr.message || 'Failed to save session.' });
    }
  };

  const handleReset = () => {
    reset();
    setFeedback(null);
    fetchTodaySessions();
  };

  const handleDeleteSession = async (id: string) => {
    await sessionService.deleteSession(id);
    setTodaySessions((prev) => prev.filter((s) => s.id !== id));
  };

  const isIdle = status === 'IDLE';
  const isRunning = status === 'RUNNING';
  const isPaused = status === 'PAUSED';
  const isCompleted = status === 'COMPLETED';
  const isActive = isRunning || isPaused;

  // Progress arc gently cycles every 60 seconds while elapsed stopwatch ticks
  const minuteCycleRatio = isRunning || isPaused ? (elapsedSeconds % 60) / 60 : undefined;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* ── Top Lab Header matching Reference Board 03 (Optics Lab) ── */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '20px',
          borderBottom: '1px solid var(--design-border)',
        }}
      >
        <div>
          <div className="text-meta" style={{ marginBottom: '4px' }}>03 / Deep Work Studio</div>
          <h1
            className="title-hero"
            style={{
              margin: 0,
              fontSize: 'calc(clamp(32px, 4.4vw, 50px) * var(--design-display-scale))',
            }}
          >
            Focus lab
          </h1>
        </div>

        {/* Segmented Field Preset Selector */}
        <div
          role="tablist"
          aria-label="Optical studio modes"
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            gap: '4px',
            padding: '4px',
            borderRadius: 'var(--design-control-radius)',
            backgroundColor: 'var(--design-surface-alt)',
            border: '1px solid var(--design-border)',
          }}
        >
          {INSTRUMENT_FIELDS.map((field, idx) => {
            const selected = idx === fieldIndex;
            return (
              <button
                key={field.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setFieldIndex(idx);
                  setFocusCalibration(field.focusDefault);
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--design-control-radius)',
                  fontSize: '13px',
                  fontWeight: 500,
                  backgroundColor: selected ? 'var(--design-accent)' : 'transparent',
                  color: selected ? 'var(--design-accent-ink)' : 'var(--design-ink-muted)',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {field.name}
              </button>
            );
          })}
        </div>
      </header>

      {feedback && (
        <div className={`alert-banner alert-${feedback.type === 'success' ? 'success' : 'danger'}`} style={{ margin: 0 }}>
          <AlertCircle size={15} />
          <span>{feedback.message}</span>
          <button onClick={() => setFeedback(null)} style={{ marginLeft: 'auto', background: 'none', color: 'inherit', opacity: 0.7 }}>×</button>
        </div>
      )}

      {/* ── Asymmetric Lab Split: Wide Lens Canvas + Right Telemetry Panel ── */}
      <section
        className="focus-lab-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.32fr) minmax(300px, 1fr)',
          gap: '24px',
          alignItems: 'stretch',
        }}
      >
        {/* Left Wide Lens Stopwatch Card */}
        <div
          className="hairline-panel"
          style={{
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
            minHeight: '460px',
          }}
        >
          {/* Status Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              paddingBottom: '16px',
              borderBottom: '1px solid var(--design-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: isRunning
                    ? 'var(--design-accent)'
                    : isPaused
                      ? 'var(--design-amber)'
                      : isCompleted
                        ? 'var(--design-olive)'
                        : 'var(--text-dim)',
                  animation: isRunning ? 'pulseDot 1.5s ease-in-out infinite' : 'none',
                }}
              />
              <span
                className="font-mono"
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  color: isRunning ? 'var(--design-accent)' : 'var(--design-ink-muted)',
                }}
              >
                {isRunning
                  ? 'Session Running'
                  : isPaused
                    ? 'Session Paused'
                    : isCompleted
                      ? 'Session Completed'
                      : 'Ready to Focus'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {selectedSubjectName && (
                <span className="badge badge-subject">
                  <span
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '50%',
                      backgroundColor: selectedSubjectColor || 'var(--design-accent)',
                    }}
                  />
                  <span>{selectedSubjectName}</span>
                </span>
              )}

              {isPipSupported && isActive && (
                <button
                  type="button"
                  onClick={isPipActive ? closePip : openPip}
                  className="btn btn-outline"
                  style={{ padding: '4px 12px', fontSize: '11px', height: '28px' }}
                >
                  <ExternalLink size={12} />
                  <span>{isPipActive ? 'Floating' : 'Pop Out'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Centered Calibrated Focus Dial + Elapsed Stopwatch */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 0' }}>
            <AcousticLens
              size="clamp(270px, 32vw, 370px)"
              focusIntensity={focusCalibration}
              fieldIndex={fieldIndex}
              showDegreeLabels
              progressRatio={minuteCycleRatio}
            >
              <div
                className="font-mono"
                style={{
                  fontSize: '10.5px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--design-ink-muted)',
                  marginBottom: '6px',
                }}
              >
                {isRunning ? 'ELAPSED FLOW' : isPaused ? 'PAUSED' : 'STOPWATCH'}
              </div>

              <div
                className="font-digits"
                style={{
                  fontSize: 'clamp(34px, 4.4vw, 54px)',
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                  color: isPaused ? 'var(--design-accent)' : 'var(--design-ink)',
                }}
              >
                {formattedTime}
              </div>
            </AcousticLens>
          </div>
        </div>

        {/* Right Controls, Subject Selection & Live Instrument Wave */}
        <div
          className="hairline-panel"
          style={{
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          {/* Field Readout & Calibration Slider */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <div className="text-meta" style={{ marginBottom: '8px' }}>
                {activeField.code} · {activeField.frequencyLabel}
              </div>
              <p style={{ fontSize: '14.5px', color: 'var(--design-ink)', lineHeight: 1.55 }}>
                {activeField.description}
              </p>
            </div>

            {/* Calibration Slider + Wave Preview matching Board 03 */}
            <div
              style={{
                padding: '18px',
                borderRadius: '20px',
                backgroundColor: 'var(--design-canvas)',
                border: '1px solid var(--design-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="lens-focus-slider" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--design-ink)' }}>
                  Ambient Focus Density
                </label>
                <span className="font-mono" style={{ fontSize: '12px', color: 'var(--design-ink-muted)' }}>
                  {focusCalibration}%
                </span>
              </div>

              <input
                id="lens-focus-slider"
                type="range"
                min={20}
                max={100}
                value={focusCalibration}
                onChange={(e) => setFocusCalibration(Number(e.target.value))}
                className="instrument-range"
              />

              <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '6px' }}>
                <HarmonicWaveform
                  width={260}
                  height={44}
                  cycles={activeField.waveCycles}
                  amplitude={focusCalibration / 100}
                  phase={isRunning ? (elapsedSeconds * 0.45) : 0}
                />
              </div>
            </div>

            {/* Subject Selector (when IDLE) */}
            {isIdle && (
              <div>
                <label className="form-label" style={{ marginBottom: '10px' }}>
                  Select Subject to Focus On
                </label>
                {loadingSubjects ? (
                  <p style={{ color: 'var(--design-ink-muted)', fontSize: '13px' }}>Loading subjects...</p>
                ) : subjects.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '18px',
                      border: '1px dashed var(--design-border-strong)',
                      borderRadius: 'var(--design-radius)',
                    }}
                  >
                    <p style={{ color: 'var(--design-ink-muted)', fontSize: '13px', marginBottom: '10px' }}>No subjects yet.</p>
                    <button onClick={() => navigate('/subjects')} className="btn btn-outline" style={{ fontSize: '12.5px', padding: '7px 16px' }}>
                      <BookOpen size={13} />
                      <span>Create a Subject</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {subjects.map((sub) => {
                      const isSelected = selectedSubjectId === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSelectedSubject(sub.id, sub.name, sub.color || '')}
                          className={`subject-select-btn ${isSelected ? 'is-selected' : ''}`}
                        >
                          <span
                            style={{
                              width: '7px',
                              height: '7px',
                              borderRadius: '50%',
                              backgroundColor: isSelected ? 'var(--design-accent-ink)' : sub.color || 'var(--design-accent)',
                              flexShrink: 0,
                            }}
                          />
                          <span>{sub.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Active Session Subject Readout */}
            {isActive && selectedSubjectName && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '18px',
                  backgroundColor: 'var(--design-surface-alt)',
                  border: '1px solid var(--design-border)',
                }}
              >
                <span className="text-meta">Active Subject</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 500 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: selectedSubjectColor || 'var(--design-accent)' }} />
                  {selectedSubjectName}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '14px', borderTop: '1px solid var(--design-border)' }}>
            {isIdle && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={handleStart} className="btn btn-primary" style={{ flex: 1, padding: '12px 24px', fontSize: '14.5px' }}>
                  <Play size={15} fill="currentColor" />
                  <span>Start Session</span>
                </button>

                {isPipSupported && (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback({
                        type: 'error',
                        message: 'Select a subject and click "Start Session" to open the floating mini window.',
                      });
                    }}
                    className="btn btn-outline"
                    style={{ padding: '12px 18px', fontSize: '13.5px' }}
                    title="Pop out floating timer (requires active session)"
                  >
                    <ExternalLink size={14} />
                    <span>Pop out timer</span>
                  </button>
                )}
              </div>
            )}

            {isRunning && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={pause} className="btn btn-outline" style={{ flex: 1, padding: '12px 20px', fontSize: '14px' }}>
                  <Pause size={15} />
                  <span>Pause</span>
                </button>
                <button onClick={handleStop} className="btn btn-primary" style={{ flex: 1, padding: '12px 20px', fontSize: '14px' }}>
                  <Square size={14} fill="currentColor" />
                  <span>End &amp; Save</span>
                </button>
              </div>
            )}

            {isPaused && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={resume} className="btn btn-primary" style={{ flex: 1, padding: '12px 20px', fontSize: '14px' }}>
                  <Play size={15} fill="currentColor" />
                  <span>Resume</span>
                </button>
                <button onClick={handleStop} className="btn btn-outline" style={{ flex: 1, padding: '12px 20px', fontSize: '14px' }}>
                  <Square size={14} fill="currentColor" />
                  <span>End &amp; Save</span>
                </button>
              </div>
            )}

            {isActive && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {isPipSupported ? (
                  <button
                    type="button"
                    onClick={isPipActive ? closePip : openPip}
                    className="btn btn-outline"
                    style={{ flex: 1, padding: '10px 16px', fontSize: '13px' }}
                  >
                    <ExternalLink size={14} />
                    <span>{isPipActive ? 'Dock Timer' : 'Pop out timer'}</span>
                  </button>
                ) : (
                  <div
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      color: 'var(--design-ink-muted)',
                      padding: '10px 14px',
                      borderRadius: 'var(--design-control-radius)',
                      backgroundColor: 'var(--design-surface-alt)',
                      border: '1px solid var(--design-border)',
                    }}
                  >
                    <Info size={13} />
                    <span>In-app mini timer active</span>
                  </div>
                )}

                <button onClick={handleReset} className="btn btn-danger" style={{ padding: '10px 18px', fontSize: '13px' }}>
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              </div>
            )}

            {isCompleted && (
              <button onClick={handleReset} className="btn btn-primary" style={{ width: '100%', padding: '13px 24px', fontSize: '14.5px' }}>
                <RotateCcw size={15} />
                <span>Start New Session</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── Today Stats Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div className="hairline-panel" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Clock size={14} color="var(--design-accent)" />
            <span className="text-meta">Today&apos;s Focus Time</span>
          </div>
          <div className="font-digits" style={{ fontSize: '28px', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--design-ink)' }}>
            {loadingSessions ? '—' : formatSecondsHuman(todaySeconds)}
          </div>
        </div>

        <div className="hairline-panel" style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Play size={14} color="var(--design-accent)" />
            <span className="text-meta">Sessions Today</span>
          </div>
          <div className="font-digits" style={{ fontSize: '28px', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--design-ink)' }}>
            {loadingSessions ? '—' : todaySessions.length}
          </div>
        </div>
      </div>

      {/* ── Today's Sessions History ── */}
      <div>
        <h3 className="title-section" style={{ fontSize: '26px', marginBottom: '14px' }}>
          Today&apos;s Sessions
        </h3>
        {loadingSessions ? (
          <CalibratedLoader compact message="Loading today's sessions..." />
        ) : (
          <FocusHistoryList
            sessions={todaySessions}
            onDeleteSession={handleDeleteSession}
            emptyMessage="No sessions completed today yet. Start the stopwatch to record your first session!"
          />
        )}
      </div>

      <style>{`
        @media (max-width: 920px) {
          .focus-lab-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
