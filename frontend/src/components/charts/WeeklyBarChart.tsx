import React from 'react';
import type { DailyFocusStat } from '../../types/dashboard';

interface WeeklyBarChartProps {
  data: DailyFocusStat[];
}

export const WeeklyBarChart: React.FC<WeeklyBarChartProps> = ({ data }) => {
  const maxMinutes = Math.max(...data.map((d) => d.minutes), 60);
  const totalMinutes = data.reduce((acc, d) => acc + d.minutes, 0);

  return (
    <div className="hairline-panel" style={{ padding: '28px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '28px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h3 className="title-section" style={{ fontSize: '26px', margin: 0, marginBottom: '4px' }}>
            Weekly Focus Rhythm
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--design-ink-muted)', margin: 0 }}>
            Daily study minutes — past 7 days
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span
            className="font-mono"
            style={{
              fontSize: '22px',
              fontWeight: 500,
              color: 'var(--design-ink)',
              letterSpacing: '-0.02em',
            }}
          >
            {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
          </span>
          <span
            className="text-meta"
            style={{
              display: 'block',
              marginTop: '2px',
            }}
          >
            7-day aggregate
          </span>
        </div>
      </div>

      {totalMinutes === 0 ? (
        <div
          style={{
            height: '160px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--design-surface-alt)',
            borderRadius: 'var(--design-radius)',
            border: '1px dashed var(--design-border-strong)',
            color: 'var(--design-ink-muted)',
            fontSize: '13px',
            textAlign: 'center',
            padding: '24px',
          }}
        >
          No focus activity recorded in the past 7 days.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: '168px',
            paddingTop: '20px',
            gap: '8px',
          }}
        >
          {data.map((dayStat, idx) => {
            const heightPercent = Math.max(6, Math.round((dayStat.minutes / maxMinutes) * 100));
            const isToday = idx === data.length - 1;

            return (
              <div
                key={dayStat.date}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%',
                  justifyContent: 'flex-end',
                }}
                title={`${dayStat.day}: ${dayStat.minutes} min`}
              >
                <span
                  className="font-mono"
                  style={{
                    fontSize: '11px',
                    fontWeight: 500,
                    color: dayStat.minutes > 0 ? 'var(--design-ink)' : 'transparent',
                    marginBottom: '6px',
                    userSelect: 'none',
                  }}
                >
                  {dayStat.minutes > 0 ? `${dayStat.minutes}m` : '0'}
                </span>

                <div
                  style={{
                    width: '100%',
                    maxWidth: '34px',
                    height: `${heightPercent}%`,
                    borderRadius: 'var(--design-control-radius)',
                    backgroundColor: isToday
                      ? dayStat.minutes > 0
                        ? 'var(--design-accent)'
                        : 'var(--design-surface-alt)'
                      : dayStat.minutes > 0
                        ? 'var(--design-ink)'
                        : 'var(--design-surface-alt)',
                    border: '1px solid var(--design-border)',
                    transition: 'height var(--design-duration) var(--design-ease)',
                  }}
                />

                <div
                  className="font-mono"
                  style={{
                    fontSize: '10.5px',
                    fontWeight: isToday ? 700 : 400,
                    color: isToday ? 'var(--design-accent)' : 'var(--design-ink-muted)',
                    marginTop: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  {isToday ? 'Today' : dayStat.day}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
