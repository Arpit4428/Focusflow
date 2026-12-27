import React, { useState, useEffect, useCallback } from 'react';
import { insightsService } from '../services/insightsService';
import { CalibratedLoader } from '../components/common/CalibratedLoader';
import type { InsightsData } from '../types/insights';
import type { ApiError } from '../types/auth';
import {
  Clock,
  BarChart2,
  AlertCircle,
  TrendingUp,
  CheckSquare,
  Star,
} from 'lucide-react';

export const Insights: React.FC = () => {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await insightsService.getInsights();
      setData(result);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Failed to load productivity insights.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const formatDuration = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    if (mins > 0) return `${mins}m`;
    return `${seconds}s`;
  };

  if (loading) {
    return <CalibratedLoader message="Analyzing study patterns..." />;
  }

  if (error || !data) {
    return (
      <div style={{ padding: '20px 0' }}>
        <div className="alert-banner alert-danger">
          <AlertCircle size={16} />
          <span>{error || 'Unable to load academic insights.'}</span>
          <button onClick={fetchInsights} style={{ marginLeft: 'auto', textDecoration: 'underline', color: 'inherit', fontWeight: 500 }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const hasActivity = data.totalSessions > 0 || data.totalTasks > 0;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* ── Header ── */}
      <header style={{ paddingBottom: '20px', borderBottom: '1px solid var(--design-border)' }}>
        <div className="text-meta" style={{ marginBottom: '6px' }}>04 / Academic Analytics &amp; Habit Audit</div>
        <h1 className="title-hero" style={{ margin: 0 }}>Productivity Insights</h1>
        <p style={{ color: 'var(--design-ink-muted)', fontSize: '14px', marginTop: '8px', lineHeight: 1.55 }}>
          Analytical breakdown of study consistency, subject time distribution, and task velocity.
        </p>
      </header>

      {!hasActivity ? (
        <div
          className="hairline-panel"
          style={{
            textAlign: 'center',
            padding: '64px 24px',
            borderStyle: 'dashed',
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: 'var(--design-control-radius)',
              backgroundColor: 'var(--design-surface-alt)',
              border: '1px solid var(--design-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <BarChart2 size={22} color="var(--design-accent)" />
          </div>
          <h3 className="title-section" style={{ fontSize: '24px', marginBottom: '6px' }}>
            No Activity Recorded Yet
          </h3>
          <p style={{ color: 'var(--design-ink-muted)', fontSize: '13.5px', maxWidth: '420px', margin: '0 auto', lineHeight: 1.55 }}>
            Insights compute automatically as soon as you record your first focus session or create study tasks.
          </p>
        </div>
      ) : (
        <>
          {/* ── 4 Specimen KPI Tiles ── */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
            }}
          >
            <div
              className="hairline-panel"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '162px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={14} color="var(--design-accent)" />
                <span className="text-meta">01 / Total Focus</span>
              </div>
              <div>
                <div className="font-mono" style={{ fontSize: '30px', fontWeight: 500, letterSpacing: '-0.02em', color: 'var(--design-ink)', lineHeight: 1, marginBottom: '8px' }}>
                  {formatDuration(data.totalFocusSeconds)}
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--design-ink-muted)' }}>
                  All-time cumulative study volume
                </div>
              </div>
            </div>

            <div
              className="hairline-panel"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '162px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={14} color="var(--design-accent)" />
                <span className="text-meta">02 / Avg Session</span>
              </div>
              <div>
                <div className="font-mono" style={{ fontSize: '30px', fontWeight: 500, letterSpacing: '-0.02em', color: 'var(--design-ink)', lineHeight: 1, marginBottom: '8px' }}>
                  {formatDuration(data.averageSessionDurationSeconds)}
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--design-ink-muted)' }}>
                  Across {data.totalSessions} logged sessions
                </div>
              </div>
            </div>

            <div
              className="hairline-panel"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '162px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckSquare size={14} color="var(--design-accent)" />
                <span className="text-meta">03 / Completion</span>
              </div>
              <div>
                <div className="font-mono" style={{ fontSize: '30px', fontWeight: 500, letterSpacing: '-0.02em', color: 'var(--design-ink)', lineHeight: 1, marginBottom: '8px' }}>
                  {data.taskCompletionRate}%
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--design-ink-muted)' }}>
                  {data.completedTasks} of {data.totalTasks} tasks done
                </div>
              </div>
            </div>

            <div
              className="hairline-panel"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '162px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Star size={14} color="var(--design-accent)" />
                <span className="text-meta">04 / Top Subject</span>
              </div>
              <div>
                <div className="title-section" style={{ fontSize: '26px', marginBottom: '6px' }}>
                  {data.mostFocusedSubject || 'General Study'}
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--design-ink-muted)' }}>
                  Peak day: <strong style={{ color: 'var(--design-ink)' }}>{data.mostProductiveDayOfWeek || 'N/A'}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* ── Two-Column Allocation + Weekly Distribution ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
            <div className="hairline-panel" style={{ padding: '28px' }}>
              <h3 className="title-section" style={{ fontSize: '26px', marginBottom: '4px' }}>
                Subject Time Allocation
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--design-ink-muted)', marginBottom: '24px' }}>
                Proportional focus hours across coursework
              </p>

              {data.subjectBreakdown.length === 0 ? (
                <p style={{ color: 'var(--design-ink-muted)', fontSize: '13px' }}>No subjects logged yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {data.subjectBreakdown.map((item) => (
                    <div key={item.subject}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', marginBottom: '7px' }}>
                        <span style={{ fontWeight: 500, color: 'var(--design-ink)' }}>{item.subject}</span>
                        <span className="font-mono" style={{ fontSize: '12.5px', color: 'var(--design-ink-muted)' }}>
                          {formatDuration(item.durationSeconds)} · <strong style={{ color: 'var(--design-ink)' }}>{item.percentage}%</strong>
                        </span>
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: '7px',
                          backgroundColor: 'var(--design-surface-alt)',
                          borderRadius: 'var(--design-control-radius)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${item.percentage}%`,
                            backgroundColor: 'var(--design-accent)',
                            borderRadius: 'var(--design-control-radius)',
                            transition: 'width 500ms var(--design-ease)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="hairline-panel" style={{ padding: '28px' }}>
              <h3 className="title-section" style={{ fontSize: '26px', marginBottom: '4px' }}>
                Weekly Study Consistency
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--design-ink-muted)', marginBottom: '24px' }}>
                Cumulative focus duration by day of the week
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {data.dayOfWeekBreakdown.map((item) => {
                  const isTopDay = item.dayOfWeek === data.mostProductiveDayOfWeek && item.durationSeconds > 0;
                  return (
                    <div
                      key={item.dayOfWeek}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        backgroundColor: isTopDay ? 'var(--design-surface-alt)' : 'transparent',
                        borderBottom: isTopDay ? 'none' : '1px solid var(--design-border)',
                        border: isTopDay ? '1px solid var(--design-accent-border)' : undefined,
                        borderRadius: isTopDay ? 'var(--design-control-radius)' : '0',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span
                          style={{
                            fontSize: '13.5px',
                            fontWeight: isTopDay ? 500 : 400,
                            color: 'var(--design-ink)',
                            minWidth: '96px',
                          }}
                        >
                          {item.dayOfWeek}
                        </span>
                        {isTopDay && (
                          <span
                            className="badge"
                            style={{
                              backgroundColor: 'var(--design-accent)',
                              color: 'var(--design-accent-ink)',
                              fontSize: '9.5px',
                            }}
                          >
                            Top Day
                          </span>
                        )}
                      </div>
                      <div className="font-mono" style={{ fontSize: '12.5px', color: 'var(--design-ink-muted)', textAlign: 'right' }}>
                        {item.durationSeconds > 0 ? (
                          <>
                            <strong style={{ color: 'var(--design-ink)' }}>{formatDuration(item.durationSeconds)}</strong>
                            <span style={{ marginLeft: '6px', fontSize: '11px' }}>({item.sessionCount})</span>
                          </>
                        ) : (
                          <span>—</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
