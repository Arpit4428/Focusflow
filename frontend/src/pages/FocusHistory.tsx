import React, { useState, useEffect, useCallback } from 'react';
import { sessionService } from '../services/sessionService';
import { FocusHistoryList } from '../components/focus/FocusHistoryList';
import { CalibratedLoader } from '../components/common/CalibratedLoader';
import type { FocusSession } from '../types/session';
import type { ApiError } from '../types/auth';
import { SlidersHorizontal, AlertCircle, X } from 'lucide-react';

export const FocusHistory: React.FC = () => {
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const subjectParam = subjectFilter === 'ALL' ? undefined : subjectFilter;
      const data = await sessionService.getSessions(subjectParam);
      setSessions(data);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Failed to load focus sessions.');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleDeleteSession = async (id: string) => {
    await sessionService.deleteSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const uniqueSubjects = Array.from(new Set(sessions.map((s) => s.subject))).filter(Boolean);

  const displayedSessions = sessions.filter((s) => {
    if (!dateFilter) return true;
    const sessionDate = new Date(s.startedAt).toISOString().slice(0, 10);
    return sessionDate === dateFilter;
  });

  const hasActiveFilter = subjectFilter !== 'ALL' || dateFilter;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* ── Header ── */}
      <header style={{ paddingBottom: '20px', borderBottom: '1px solid var(--design-border)' }}>
        <div className="text-meta" style={{ marginBottom: '6px' }}>06 / Chronological Record</div>
        <h1 className="title-hero" style={{ margin: 0 }}>Focus Session History</h1>
        <p style={{ color: 'var(--design-ink-muted)', fontSize: '14px', marginTop: '8px', lineHeight: 1.55 }}>
          Review all logged study sessions filtered by subject and completion date.
        </p>
      </header>

      {/* ── Filter Bar ── */}
      <div
        className="hairline-panel"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          alignItems: 'center',
          padding: '14px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SlidersHorizontal size={14} color="var(--design-accent)" />
          <span className="text-meta">Filters</span>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--design-ink-muted)', fontWeight: 500 }}>Subject:</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="form-input"
              style={{ height: '38px', padding: '4px 16px', fontSize: '13px', width: 'auto' }}
            >
              <option value="ALL">All Subjects</option>
              {uniqueSubjects.map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--design-ink-muted)', fontWeight: 500 }}>Date:</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="form-input"
              style={{ height: '38px', padding: '4px 16px', fontSize: '13px', width: 'auto' }}
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter('')}
                className="btn btn-outline"
                style={{ width: '30px', height: '30px', padding: 0 }}
                aria-label="Clear date filter"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {hasActiveFilter && (
            <button
              onClick={() => { setSubjectFilter('ALL'); setDateFilter(''); }}
              style={{
                fontSize: '12.5px',
                fontWeight: 500,
                color: 'var(--design-accent)',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
                marginLeft: 'auto',
              }}
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-danger">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <CalibratedLoader compact message="Loading focus session history..." />
      ) : (
        <FocusHistoryList
          sessions={displayedSessions}
          onDeleteSession={handleDeleteSession}
          emptyMessage={
            hasActiveFilter
              ? 'No focus sessions match your current filters.'
              : 'You have not completed any focus sessions yet. Launch the Focus Studio to begin!'
          }
        />
      )}
    </div>
  );
};
