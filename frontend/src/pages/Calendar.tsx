import React, { useState, useEffect, useCallback } from 'react';
import { calendarService } from '../services/calendarService';
import { taskService } from '../services/taskService';
import { CalendarGrid } from '../components/calendar/CalendarGrid';
import { CalibratedLoader } from '../components/common/CalibratedLoader';
import { DayActivityPanel } from '../components/calendar/DayActivityPanel';
import type { CalendarDayActivity } from '../types/calendar';
import type { ApiError } from '../types/auth';
import { Calendar as CalendarIcon, AlertCircle } from 'lucide-react';

export const Calendar: React.FC = () => {
  const now = new Date();
  const [currentYear, setCurrentYear] = useState<number>(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(now.getMonth() + 1);

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const [activities, setActivities] = useState<CalendarDayActivity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCalendar = useCallback(async (year: number, month: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await calendarService.getCalendarActivity(year, month);
      setActivities(response.activities);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Failed to load calendar activity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCalendar(currentYear, currentMonth);
  }, [currentYear, currentMonth, fetchCalendar]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentYear((prev) => prev - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentYear((prev) => prev + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
  };

  const handleToday = () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = today.getMonth() + 1;
    setCurrentYear(y);
    setCurrentMonth(m);
    setSelectedDate(`${y}-${String(m).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`);
  };

  const handleToggleTask = async (taskId: string) => {
    try {
      const updated = await taskService.toggleComplete(taskId);
      setActivities((prev) =>
        prev.map((act) => {
          const taskExists = act.tasks.some((t) => t.id === taskId);
          if (!taskExists) return act;

          const updatedTasks = act.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: updated.status as 'PENDING' | 'COMPLETED',
                }
              : t
          );
          const completedCount = updatedTasks.filter((t) => t.status === 'COMPLETED').length;
          const pendingCount = updatedTasks.length - completedCount;

          return {
            ...act,
            tasks: updatedTasks,
            completedTaskCount: completedCount,
            pendingTaskCount: pendingCount,
          };
        })
      );
    } catch {
      alert('Failed to update task status.');
    }
  };

  const selectedActivity = activities.find((a) => a.date === selectedDate);

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <header style={{ paddingBottom: '20px', borderBottom: '1px solid var(--design-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <CalendarIcon size={13} color="var(--design-accent)" />
          <span className="text-meta">05 / Academic Calendar</span>
        </div>
        <h1 className="title-hero" style={{ margin: 0 }}>Schedule &amp; Activity</h1>
        <p style={{ color: 'var(--design-ink-muted)', fontSize: '14px', marginTop: '8px', lineHeight: 1.55 }}>
          Explore your daily focus duration, task deadlines, and coursework consistency across the month.
        </p>
      </header>

      {error && (
        <div className="alert-banner alert-danger">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button
            onClick={() => fetchCalendar(currentYear, currentMonth)}
            style={{ marginLeft: 'auto', textDecoration: 'underline', color: 'inherit', fontWeight: 500 }}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <CalibratedLoader compact message="Loading monthly calendar data..." />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '24px',
            alignItems: 'start',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <CalendarGrid
              year={currentYear}
              month={currentMonth}
              selectedDate={selectedDate}
              onSelectDate={(dt) => setSelectedDate(dt)}
              activities={activities}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onToday={handleToday}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <DayActivityPanel
              dateStr={selectedDate}
              activity={selectedActivity}
              onToggleTask={handleToggleTask}
            />
          </div>
        </div>
      )}
    </div>
  );
};
