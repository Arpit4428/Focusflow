import React from 'react';
import type { CalendarDayActivity } from '../../types/calendar';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarGridProps {
  year: number;
  month: number; // 1-12
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
  activities: CalendarDayActivity[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function hexToRgba(hex: string, alpha: number): string {
  if (!hex) return `rgba(194, 89, 52, ${alpha})`;
  let c = hex.replace('#', '').trim();
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  if (c.length !== 6) {
    return `rgba(194, 89, 52, ${alpha})`;
  }
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getIntensityAlpha(minutes: number): number {
  if (minutes <= 0) return 0;
  if (minutes <= 30) return 0.16;
  if (minutes <= 60) return 0.30;
  if (minutes <= 120) return 0.48;
  if (minutes <= 180) return 0.66;
  return 0.85;
}

function needsLightText(hex: string, alpha: number): boolean {
  if (alpha < 0.5) return false;
  let c = hex.replace('#', '').trim();
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  if (c.length !== 6) return false;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 150;
}

function getDominantSubjectColor(activity?: CalendarDayActivity): string | null {
  if (!activity) return null;
  if (activity.subjectBreakdown && activity.subjectBreakdown.length > 0) {
    let dominant = activity.subjectBreakdown[0];
    for (const sb of activity.subjectBreakdown) {
      if (sb.focusSeconds > dominant.focusSeconds) {
        dominant = sb;
      }
    }
    return dominant.color || '#C25934';
  }
  if (activity.sessions && activity.sessions.length > 0) {
    return activity.sessions[0].color || '#C25934';
  }
  return null;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  year,
  month,
  selectedDate,
  onSelectDate,
  activities,
  onPrevMonth,
  onNextMonth,
  onToday,
}) => {
  const activityMap = React.useMemo(() => {
    const map = new Map<string, CalendarDayActivity>();
    for (const act of activities) {
      map.set(act.date, act);
    }
    return map;
  }, [activities]);

  const todayStr = React.useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);

  const calendarCells = React.useMemo(() => {
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInCurrentMonth = new Date(year, month, 0).getDate();
    const daysInPrevMonth = new Date(year, month - 1, 0).getDate();

    const cells: Array<{
      dateStr: string;
      dayNum: number;
      isCurrentMonth: boolean;
    }> = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevMonth = month === 1 ? 12 : month - 1;
      const prevYear = month === 1 ? year - 1 : year;
      const dateStr = `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      cells.push({ dateStr, dayNum, isCurrentMonth: false });
    }

    for (let d = 1; d <= daysInCurrentMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ dateStr, dayNum: d, isCurrentMonth: true });
    }

    const remaining = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextMonth = month === 12 ? 1 : month + 1;
      const nextYear = month === 12 ? year + 1 : year;
      const dateStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ dateStr, dayNum: d, isCurrentMonth: false });
    }

    return cells;
  }, [year, month]);

  return (
    <div className="hairline-panel" style={{ padding: '26px' }}>
      {/* Month Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
          <h2 className="title-section" style={{ fontSize: '28px', margin: 0 }}>
            {MONTH_NAMES[month - 1]} {year}
          </h2>
          <span className="text-meta">Study Activity</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onToday}
            className="btn btn-outline"
            style={{ padding: '6px 14px', fontSize: '12px', height: '34px' }}
          >
            Today
          </button>
          <div
            style={{
              display: 'inline-flex',
              border: '1px solid var(--design-border-strong)',
              borderRadius: 'var(--design-control-radius)',
              overflow: 'hidden',
              backgroundColor: 'var(--design-surface)',
            }}
          >
            <button
              onClick={onPrevMonth}
              aria-label="Previous month"
              style={{
                padding: '7px 12px',
                color: 'var(--design-ink)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <div style={{ width: '1px', backgroundColor: 'var(--design-border)' }} />
            <button
              onClick={onNextMonth}
              aria-label="Next month"
              style={{
                padding: '7px 12px',
                color: 'var(--design-ink)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Weekday Names */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '6px',
          marginBottom: '8px',
          textAlign: 'center',
        }}
      >
        {DAY_NAMES.map((d) => (
          <div
            key={d}
            className="font-mono"
            style={{
              fontSize: '10.5px',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--design-ink-muted)',
              padding: '6px 0',
            }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* 7-Column Heatmap Cells */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '6px',
        }}
      >
        {calendarCells.map((cell) => {
          const isSelected = cell.dateStr === selectedDate;
          const isToday = cell.dateStr === todayStr;
          const activity = activityMap.get(cell.dateStr);
          const focusMinutes = activity ? activity.totalFocusMinutes : 0;
          const hasFocus = focusMinutes > 0;
          const hasTasks = activity && activity.taskCount > 0;

          const dominantColor = hasFocus ? getDominantSubjectColor(activity) || '#C25934' : null;
          const alpha = getIntensityAlpha(focusMinutes);
          const isTextLight = dominantColor ? needsLightText(dominantColor, alpha) : false;

          let cellBg = 'transparent';
          if (isSelected) {
            cellBg =
              hasFocus && dominantColor
                ? hexToRgba(dominantColor, Math.max(0.35, alpha))
                : 'var(--design-surface-alt)';
          } else if (hasFocus && dominantColor) {
            cellBg = hexToRgba(dominantColor, alpha);
          } else if (isToday) {
            cellBg = 'var(--design-surface-alt)';
          } else if (cell.isCurrentMonth) {
            cellBg = 'var(--design-canvas)';
          }

          const dayNumColor = isSelected
            ? 'var(--design-ink)'
            : isTextLight
              ? 'var(--design-accent-ink)'
              : cell.isCurrentMonth
                ? 'var(--design-ink)'
                : 'var(--design-ink-muted)';

          const metaTextColor = isTextLight
            ? 'var(--design-accent-ink)'
            : 'var(--design-ink-muted)';

          return (
            <button
              key={cell.dateStr}
              onClick={() => onSelectDate(cell.dateStr)}
              type="button"
              style={{
                minHeight: '76px',
                padding: '8px 7px',
                borderRadius: '16px',
                backgroundColor: cellBg,
                border: isSelected
                  ? '2px solid var(--design-accent)'
                  : isToday
                    ? '1.5px solid var(--design-ink)'
                    : '1px solid var(--design-border)',
                opacity: cell.isCurrentMonth ? 1 : 0.42,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'stretch',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '12.5px',
                    fontWeight: isSelected || isToday ? 700 : 500,
                    color: dayNumColor,
                  }}
                >
                  {cell.dayNum}
                </span>

                {hasFocus && (
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '9.5px',
                      fontWeight: 500,
                      backgroundColor: isTextLight ? 'rgba(255, 255, 255, 0.25)' : 'var(--design-surface)',
                      color: isTextLight ? 'var(--design-accent-ink)' : 'var(--design-ink)',
                      padding: '1px 6px',
                      borderRadius: 'var(--design-control-radius)',
                      lineHeight: '1.3',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {focusMinutes}m
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '4px' }}>
                {hasTasks && activity && (
                  <div
                    className="font-mono"
                    style={{
                      fontSize: '9.5px',
                      color: metaTextColor,
                      fontWeight: 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {activity.completedTaskCount}/{activity.taskCount} tasks
                  </div>
                )}

                {activity && activity.subjectBreakdown && activity.subjectBreakdown.length > 0 && (
                  <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap', marginTop: '2px' }}>
                    {activity.subjectBreakdown.slice(0, 4).map((sub, sIdx) => (
                      <span
                        key={sIdx}
                        title={`${sub.subjectName} (${sub.focusMinutes}m)`}
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: sub.color || 'var(--design-accent)',
                          display: 'inline-block',
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Terracotta Calibrated Intensity Legend */}
      <div
        className="font-mono"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '8px',
          marginTop: '16px',
          paddingTop: '12px',
          borderTop: '1px solid var(--design-border)',
          fontSize: '10.5px',
          color: 'var(--design-ink-muted)',
        }}
      >
        <span>Less focus</span>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <span
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '4px',
              backgroundColor: 'var(--design-canvas)',
              border: '1px solid var(--design-border)',
            }}
            title="0 min"
          />
          {[0.18, 0.34, 0.52, 0.72, 0.9].map((op, i) => (
            <span
              key={i}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '4px',
                backgroundColor: `rgba(194, 89, 52, ${op})`,
              }}
            />
          ))}
        </div>
        <span>More focus</span>
      </div>
    </div>
  );
};
