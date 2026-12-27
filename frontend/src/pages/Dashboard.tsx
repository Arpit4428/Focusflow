import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { taskService } from '../services/taskService';
import { sessionService } from '../services/sessionService';
import { DailyGoalModal } from '../components/dashboard/DailyGoalModal';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { CalibratedLoader } from '../components/common/CalibratedLoader';
import {
  AcousticLens,
  HarmonicWaveform,
  INSTRUMENT_FIELDS,
} from '../components/common/AcousticLens';
import type { DashboardData } from '../types/dashboard';
import type { ApiError } from '../types/auth';
import {
  Clock,
  Play,
  ArrowRight,
  AlertCircle,
  Sliders,
  CheckCircle2,
  Circle,
  Sparkles,
  BookOpen,
  TrendingUp,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userName = user?.name ? user.name.trim().split(' ')[0] : 'Student';

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const [selectedFieldIdx, setSelectedFieldIdx] = useState(0);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await dashboardService.getDashboardData();
      setData(response);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    if (data) {
      const goalSecs = (data.dailyFocusGoalMinutes || 120) * 60;
      const pct = Math.min(100, Math.round((data.todayFocusSeconds / goalSecs) * 100));
      const timer = setTimeout(() => {
        setAnimatedPercent(pct);
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [data]);

  const handleToggleTask = async (taskId: string) => {
    try {
      const updated = await taskService.toggleComplete(taskId);
      setData((prev) => {
        if (!prev) return prev;
        const updatedRecentTasks = prev.recentTasks.map((t) => (t.id === updated.id ? updated : t));
        const deltaCompleted = updated.status === 'COMPLETED' ? 1 : -1;
        const newCompleted = Math.max(0, prev.completedTasks + deltaCompleted);
        const newPending = Math.max(0, prev.totalTasks - newCompleted);
        const newRate = prev.totalTasks > 0 ? (newCompleted / prev.totalTasks) * 100 : 0;
        return {
          ...prev,
          recentTasks: updatedRecentTasks,
          completedTasks: newCompleted,
          pendingTasks: newPending,
          taskCompletionRate: Math.round(newRate * 10) / 10,
        };
      });
    } catch {
      alert('Failed to update task status.');
    }
  };

  const handleDeleteSession = async (id: string) => {
    await sessionService.deleteSession(id);
    fetchDashboard();
  };

  const formatDurationParts = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return { hrs, mins, secs };
  };

  const formatGoal = (totalMins: number) => {
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
    if (hrs > 0) return `${hrs}h`;
    return `${mins}m`;
  };

  const handleSaveGoal = async (newGoalMinutes: number) => {
    await userService.updatePreferences({ dailyFocusGoalMinutes: newGoalMinutes });
    setData((prev) => (prev ? { ...prev, dailyFocusGoalMinutes: newGoalMinutes } : prev));
  };

  if (loading) {
    return <CalibratedLoader message="Synthesizing study velocity..." />;
  }

  if (error || !data) {
    return (
      <div style={{ padding: '60px 0', maxWidth: '600px', margin: '0 auto' }}>
        <div className="alert-banner alert-danger">
          <AlertCircle size={16} />
          <span>{error || 'Unable to fetch dashboard metrics.'}</span>
          <button onClick={fetchDashboard} style={{ marginLeft: 'auto', textDecoration: 'underline', color: 'inherit', fontWeight: 600 }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const goalMinutes = data.dailyFocusGoalMinutes || 120;
  const goalSeconds = goalMinutes * 60;
  const isGoalReached = data.todayFocusSeconds >= goalSeconds;
  const todayMinutes = Math.floor(data.todayFocusSeconds / 60);
  const progressPercent = Math.min(100, Math.round((data.todayFocusSeconds / goalSeconds) * 100));
  const { hrs, mins } = formatDurationParts(data.todayFocusSeconds);
  const maxWeeklyMinutes = Math.max(...data.weeklyFocus.map((d) => d.minutes), 60);
  const activeField = INSTRUMENT_FIELDS[selectedFieldIdx];

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* ── Top Header Row ── */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          paddingBottom: '22px',
          borderBottom: '1px solid var(--design-border)',
        }}
        className="dashboard-header"
      >
        <h1
          className="display-hero"
          style={{
            margin: 0,
            lineHeight: 1.06,
            fontSize: 'calc(clamp(32px, 4.4vw, 50px) * var(--design-display-scale))',
          }}
        >
          Welcome back, {userName}.
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/focus')}
            className="btn btn-primary"
            style={{ padding: '11px 22px', fontSize: '13.5px' }}
          >
            <Play size={14} fill="currentColor" />
            <span>Launch Focus Studio</span>
            <ArrowRight size={14} />
          </button>

          <button
            onClick={() => navigate('/tasks')}
            className="btn btn-outline"
            style={{ padding: '11px 20px', fontSize: '13.5px' }}
          >
            <span>Manage Coursework</span>
          </button>
        </div>
      </header>

      {/* ── Main Two-Column Section: Calibrated Focus Centerpiece + Assignment Queue ── */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.06fr) minmax(0, 1fr)',
          gap: '24px',
          alignItems: 'stretch',
        }}
        className="main-dashboard-grid"
      >
        {/* Left: Today's Focus Duration + Instrument Lens Ring & Waveform Preview */}
        <div
          className="hairline-panel"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
            padding: '28px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={14} style={{ color: 'var(--design-accent)' }} />
              <span className="text-meta">01 / Today&apos;s Focus Duration</span>
            </div>
            <button
              type="button"
              onClick={() => setIsGoalModalOpen(true)}
              className="btn btn-outline"
              style={{
                fontFamily: 'var(--design-font-mono)',
                fontSize: '11px',
                padding: '5px 12px',
                height: '28px',
              }}
              title="Edit Daily Goal Target"
            >
              <span>TARGET: {formatGoal(goalMinutes)}</span>
              <Sliders size={11} />
            </button>
          </div>

          {/* Interactive Field Pill Switcher + Synchronized Ring & Waveform */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              role="tablist"
              aria-label="Focus instrument fields"
              style={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '4px',
                padding: '4px',
                borderRadius: 'var(--design-control-radius)',
                backgroundColor: 'var(--design-surface-alt)',
                border: '1px solid var(--design-border)',
              }}
            >
              {INSTRUMENT_FIELDS.map((field, idx) => {
                const isSelected = idx === selectedFieldIdx;
                return (
                  <button
                    key={field.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedFieldIdx(idx)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--design-control-radius)',
                      fontSize: '12px',
                      fontWeight: 500,
                      backgroundColor: isSelected ? 'var(--design-accent)' : 'transparent',
                      color: isSelected ? 'var(--design-accent-ink)' : 'var(--design-ink-muted)',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {field.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Centerpiece Calibrated Focus Ring with Live Daily Progress */}
          <div style={{ padding: '4px 0' }}>
            <AcousticLens
              size={224}
              focusIntensity={Math.max(activeField.focusDefault, progressPercent)}
              fieldIndex={selectedFieldIdx}
              showDegreeLabels={false}
              progressRatio={Math.min(1, animatedPercent / 100)}
            >
              <span
                className="text-meta"
                style={{ fontSize: '10px', marginBottom: '6px' }}
              >
                Today&apos;s Study
              </span>

              <div
                className="font-digits"
                style={{
                  fontSize: hrs > 0 ? '34px' : '40px',
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                  color: 'var(--design-ink)',
                }}
              >
                {hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`}
              </div>

              <div style={{ marginTop: '8px' }}>
                {isGoalReached ? (
                  <span
                    className="badge"
                    style={{
                      backgroundColor: 'var(--design-accent)',
                      color: 'var(--design-accent-ink)',
                      fontSize: '10px',
                    }}
                  >
                    <Sparkles size={10} /> Goal Achieved
                  </span>
                ) : (
                  <span
                    className="font-digits"
                    style={{
                      fontSize: '12px',
                      fontWeight: 500,
                      color: 'var(--design-ink-muted)',
                    }}
                  >
                    {progressPercent}% completed
                  </span>
                )}
              </div>
            </AcousticLens>
          </div>

          {/* Instrument Waveform Strip matching Selected Field */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '10px 16px',
              borderRadius: 'var(--design-control-radius)',
              backgroundColor: 'var(--design-canvas)',
              border: '1px solid var(--design-border)',
            }}
          >
            <span className="text-meta" style={{ fontSize: '10.5px', whiteSpace: 'nowrap' }}>
              {activeField.code} · {activeField.frequencyLabel}
            </span>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <HarmonicWaveform
                width={140}
                height={26}
                cycles={activeField.waveCycles}
                amplitude={Math.max(0.35, (progressPercent || activeField.focusDefault) / 100)}
              />
            </div>
            <span className="font-mono" style={{ fontSize: '10.5px', color: 'var(--design-accent)', whiteSpace: 'nowrap' }}>
              {activeField.name}
            </span>
          </div>

          {/* Supporting Metrics Capsule */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              padding: '14px 16px',
              backgroundColor: 'var(--design-surface-alt)',
              borderRadius: '18px',
              border: '1px solid var(--design-border)',
              textAlign: 'center',
            }}
          >
            <div>
              <div className="text-meta" style={{ fontSize: '10px', marginBottom: '2px' }}>
                Daily Target
              </div>
              <div className="font-mono" style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--design-ink)' }}>
                {formatGoal(goalMinutes)}
              </div>
            </div>

            <div style={{ borderLeft: '1px solid var(--design-border)', borderRight: '1px solid var(--design-border)' }}>
              <div className="text-meta" style={{ fontSize: '10px', marginBottom: '2px' }}>
                Completion
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: '13.5px',
                  fontWeight: 500,
                  color: isGoalReached ? 'var(--design-accent)' : 'var(--design-ink)',
                }}
              >
                {progressPercent}%
              </div>
            </div>

            <div>
              <div className="text-meta" style={{ fontSize: '10px', marginBottom: '2px' }}>
                Remaining
              </div>
              <div className="font-mono" style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--design-ink-muted)' }}>
                {isGoalReached ? 'Done' : `${Math.max(0, goalMinutes - todayMinutes)}m`}
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/focus')}
            className="btn btn-outline"
            style={{ width: '100%', padding: '12px' }}
          >
            <Play size={13} fill="currentColor" />
            <span>Resume Focus Session</span>
          </button>
        </div>

        {/* Right: Priority Assignment Queue */}
        <div
          className="hairline-panel"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
            padding: '28px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: 'var(--design-accent)', fontSize: '10px' }}>●</span>
                <span className="text-meta">02 / Priority Assignment Queue</span>
              </div>
              <Link
                to="/tasks"
                className="font-mono"
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  color: 'var(--design-ink-muted)',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                VIEW ALL ({data.pendingTasks}) →
              </Link>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderRadius: '18px',
                backgroundColor: 'var(--design-surface-alt)',
                border: '1px solid var(--design-border)',
                gap: '12px',
              }}
            >
              <div>
                <div className="text-meta" style={{ fontSize: '10px' }}>
                  Coursework Status
                </div>
                <div className="font-mono" style={{ fontSize: '16px', fontWeight: 500, color: 'var(--design-ink)', marginTop: '3px' }}>
                  {data.completedTasks} completed{' '}
                  <span style={{ fontSize: '12px', color: 'var(--design-ink-muted)', fontFamily: 'var(--design-font-sans)' }}>
                    of {data.totalTasks} total
                  </span>
                </div>
              </div>
              <span
                className={`badge ${data.pendingTasks > 0 ? 'badge-priority-HIGH' : 'badge-status-COMPLETED'}`}
              >
                {data.pendingTasks} pending
              </span>
            </div>

            {data.recentTasks.length === 0 ? (
              <div style={{ padding: '44px 0', textAlign: 'center', color: 'var(--design-ink-muted)', fontSize: '13.5px' }}>
                No active coursework scheduled. All assignments clear.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.recentTasks.slice(0, 4).map((task) => {
                  const isCompleted = task.status === 'COMPLETED';
                  return (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '18px',
                        backgroundColor: 'var(--design-canvas)',
                        border: '1px solid var(--design-border)',
                        transition: 'opacity var(--design-duration) var(--design-ease)',
                        opacity: isCompleted ? 0.55 : 1,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <button
                          onClick={() => handleToggleTask(task.id)}
                          aria-label={isCompleted ? 'Mark pending' : 'Mark completed'}
                          style={{
                            color: isCompleted ? 'var(--design-accent)' : 'var(--design-ink-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                        </button>
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: '13.5px',
                              fontWeight: 500,
                              color: 'var(--design-ink)',
                              textDecoration: isCompleted ? 'line-through' : 'none',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {task.title}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--design-ink-muted)', marginTop: '2px' }}>
                            {task.subject}
                          </div>
                        </div>
                      </div>

                      <span className={`badge badge-priority-${task.priority}`}>
                        {task.priority}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={() => navigate('/tasks')}
            className="btn btn-outline"
            style={{ width: '100%', padding: '12px' }}
          >
            <span>Manage All Coursework Tasks</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </section>

      {/* ── Lower Analytics Grid ── */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          gap: '24px',
          alignItems: 'stretch',
        }}
        className="analytics-grid"
      >
        {/* Left: Weekly Consistency */}
        <div className="hairline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <TrendingUp size={14} style={{ color: 'var(--design-accent)' }} />
                <span className="text-meta">03 / Weekly Study Rhythm</span>
              </div>
              <h3 className="title-section">Consistency &amp; Output</h3>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div className="font-mono" style={{ fontSize: '20px', fontWeight: 500, color: 'var(--design-ink)' }}>
                {Math.floor(data.weeklyFocus.reduce((acc, d) => acc + d.minutes, 0) / 60)}h{' '}
                {data.weeklyFocus.reduce((acc, d) => acc + d.minutes, 0) % 60}m
              </div>
              <span className="text-meta">7-DAY CUMULATIVE</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              height: '184px',
              paddingTop: '20px',
              borderBottom: '1px solid var(--design-border)',
              gap: '8px',
            }}
          >
            {data.weeklyFocus.map((stat, idx) => {
              const heightPct = Math.max(8, Math.round((stat.minutes / maxWeeklyMinutes) * 100));
              const isToday = idx === data.weeklyFocus.length - 1;

              return (
                <div
                  key={stat.date}
                  style={{
                    flex: 1,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '8px',
                  }}
                  title={`${stat.day}: ${stat.minutes} minutes`}
                >
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '11px',
                      fontWeight: 500,
                      color: stat.minutes > 0 ? 'var(--design-ink-muted)' : 'transparent',
                    }}
                  >
                    {stat.minutes > 0 ? `${stat.minutes}m` : '0'}
                  </span>

                  <div
                    style={{
                      width: '100%',
                      maxWidth: '34px',
                      height: `${heightPct}%`,
                      borderRadius: 'var(--design-control-radius)',
                      backgroundColor: isToday
                        ? stat.minutes > 0
                          ? 'var(--design-accent)'
                          : 'var(--design-surface-alt)'
                        : stat.minutes > 0
                          ? 'var(--design-ink)'
                          : 'var(--design-surface-alt)',
                      border: '1px solid var(--design-border)',
                      transition: 'height var(--design-duration) var(--design-ease)',
                    }}
                  />

                  <span
                    className="font-mono"
                    style={{
                      fontSize: '10.5px',
                      fontWeight: isToday ? 700 : 400,
                      color: isToday ? 'var(--design-accent)' : 'var(--design-ink-muted)',
                      paddingBottom: '8px',
                    }}
                  >
                    {isToday ? 'TODAY' : stat.day}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px', color: 'var(--design-ink-muted)' }}>
            <span>Target benchmark: {formatGoal(goalMinutes)}</span>
            <Link
              to="/insights"
              className="font-mono"
              style={{
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
                color: 'var(--design-accent)',
                fontWeight: 500,
                fontSize: '11px',
              }}
            >
              DETAILED AUDIT →
            </Link>
          </div>
        </div>

        {/* Right: Subject Distribution */}
        <div className="hairline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '28px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <BookOpen size={14} style={{ color: 'var(--design-accent)' }} />
              <span className="text-meta">04 / Curriculum Distribution</span>
            </div>
            <h3 className="title-section">Subject Allocation</h3>
          </div>

          {!data.subjectAnalytics || data.subjectAnalytics.length === 0 ? (
            <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--design-ink-muted)', fontSize: '13px' }}>
              No subject logs recorded yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {data.subjectAnalytics.map((stat) => {
                const subColor = stat.color || 'var(--design-accent)';
                return (
                  <div key={stat.subjectId || stat.subjectName} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: subColor }} />
                        <span style={{ fontWeight: 500, color: 'var(--design-ink)' }}>{stat.subjectName}</span>
                      </div>
                      <div className="font-mono" style={{ fontSize: '12px', color: 'var(--design-ink-muted)' }}>
                        {Math.floor(stat.focusSeconds / 3600)}h {Math.floor((stat.focusSeconds % 3600) / 60)}m ·{' '}
                        <strong style={{ color: 'var(--design-ink)' }}>{stat.focusPercentage}%</strong>
                      </div>
                    </div>

                    <div
                      style={{
                        width: '100%',
                        height: '6px',
                        backgroundColor: 'var(--design-surface-alt)',
                        borderRadius: 'var(--design-control-radius)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, stat.focusPercentage)}%`,
                          backgroundColor: subColor,
                          borderRadius: 'var(--design-control-radius)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--design-border)' }}>
            <Link
              to="/subjects"
              className="font-mono"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: 'var(--design-ink-muted)',
                fontSize: '11.5px',
                fontWeight: 500,
              }}
            >
              <span>MANAGE SUBJECT COLORS &amp; TOPICS</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Recent Focus Sessions Chronological Stream ── */}
      <section className="hairline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '18px', padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span className="text-meta">05 / Audit Record</span>
            <h3 className="title-section" style={{ marginTop: '4px' }}>Recent Focus Sessions</h3>
          </div>
          <Link
            to="/history"
            className="font-mono"
            style={{
              fontSize: '11.5px',
              fontWeight: 500,
              color: 'var(--design-accent)',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            VIEW FULL LOG ({data.recentSessions.length}) →
          </Link>
        </div>

        {data.recentSessions.length === 0 ? (
          <div style={{ padding: '36px 0', textAlign: 'center', color: 'var(--design-ink-muted)', fontSize: '13.5px' }}>
            No focus intervals logged today yet. Launch the Focus Studio to record your first session.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--design-border)' }}>
            {data.recentSessions.slice(0, 4).map((sess) => {
              const durationMins = Math.floor(sess.duration / 60);
              const durationSecs = sess.duration % 60;
              const formattedDuration = durationMins > 0 ? `${durationMins}m ${durationSecs}s` : `${durationSecs}s`;
              const startDate = new Date(sess.startedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });
              const startTime = new Date(sess.startedAt).toLocaleTimeString(undefined, {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={sess.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 0',
                    borderBottom: '1px solid var(--design-border)',
                    fontSize: '13.5px',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--design-accent)',
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 500, color: 'var(--design-ink)' }}>{sess.subject}</div>
                      <div className="font-mono" style={{ fontSize: '11px', color: 'var(--design-ink-muted)', marginTop: '2px' }}>
                        {startDate} · {startTime}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span className="font-mono" style={{ fontWeight: 500, color: 'var(--design-ink)' }}>
                      {formattedDuration}
                    </span>
                    <button
                      onClick={() => handleDeleteSession(sess.id)}
                      className="font-mono"
                      style={{
                        color: 'var(--design-ink-muted)',
                        fontSize: '11px',
                        padding: '4px 8px',
                        borderRadius: 'var(--design-control-radius)',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--design-accent)')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--design-ink-muted)')}
                      title="Delete record"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <DailyGoalModal
        isOpen={isGoalModalOpen}
        currentGoalMinutes={data.dailyFocusGoalMinutes || 120}
        onClose={() => setIsGoalModalOpen(false)}
        onSave={handleSaveGoal}
      />

      <style>{`
        @media (max-width: 960px) {
          .dashboard-header {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 16px !important;
          }
          .main-dashboard-grid,
          .analytics-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </div>
  );
};
