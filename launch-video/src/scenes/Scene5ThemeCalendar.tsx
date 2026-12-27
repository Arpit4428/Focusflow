import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { StudioBackdrop, VeyroAppFrame } from '../components/SceneChrome';
import {
  DARK_THEME,
  FONTS,
  LIGHT_THEME,
  RADII,
  VeyroTheme,
  clampProgress,
  easeInOutCubic,
  easeOutCubic,
  u,
} from '../theme';

interface CalendarDayCell {
  day: number;
  mins: number;
  tasksDone: number;
  tasksTotal: number;
  dots: string[];
  level: 0 | 1 | 2 | 3 | 4;
  selected?: boolean;
}

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Clean October month slice (35 cells: 5 rows x 7 cols)
const CALENDAR_CELLS: CalendarDayCell[] = [
  { day: 28, mins: 0, tasksDone: 0, tasksTotal: 0, dots: [], level: 0 },
  { day: 29, mins: 45, tasksDone: 1, tasksTotal: 1, dots: ['#A3B899'], level: 1 },
  { day: 30, mins: 90, tasksDone: 2, tasksTotal: 2, dots: ['#A3B899', '#D4A843'], level: 2 },
  { day: 1, mins: 130, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#D4A843'], level: 3 },
  { day: 2, mins: 70, tasksDone: 2, tasksTotal: 3, dots: ['#E06C58'], level: 2 },
  { day: 3, mins: 165, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#D4A843'], level: 4 },
  { day: 4, mins: 95, tasksDone: 1, tasksTotal: 2, dots: ['#A3B899'], level: 2 },

  { day: 5, mins: 125, tasksDone: 2, tasksTotal: 2, dots: ['#A3B899', '#E06C58'], level: 3 },
  { day: 6, mins: 60, tasksDone: 1, tasksTotal: 1, dots: ['#D4A843'], level: 1 },
  { day: 7, mins: 150, tasksDone: 4, tasksTotal: 4, dots: ['#A3B899', '#D4A843', '#E06C58'], level: 4 },
  { day: 8, mins: 110, tasksDone: 2, tasksTotal: 3, dots: ['#D4A843'], level: 2 },
  { day: 9, mins: 190, tasksDone: 4, tasksTotal: 4, dots: ['#A3B899', '#D4A843'], level: 4 },
  { day: 10, mins: 40, tasksDone: 1, tasksTotal: 2, dots: ['#9CA3AF'], level: 1 },
  { day: 11, mins: 135, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#D4A843'], level: 3, selected: true },

  { day: 12, mins: 175, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#E06C58'], level: 4 },
  { day: 13, mins: 85, tasksDone: 2, tasksTotal: 2, dots: ['#D4A843'], level: 2 },
  { day: 14, mins: 120, tasksDone: 2, tasksTotal: 3, dots: ['#A3B899', '#D4A843'], level: 3 },
  { day: 15, mins: 140, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#E06C58'], level: 3 },
  { day: 16, mins: 210, tasksDone: 5, tasksTotal: 5, dots: ['#A3B899', '#D4A843', '#E06C58'], level: 4 },
  { day: 17, mins: 65, tasksDone: 1, tasksTotal: 2, dots: ['#D4A843'], level: 1 },
  { day: 18, mins: 105, tasksDone: 2, tasksTotal: 2, dots: ['#A3B899'], level: 2 },

  { day: 19, mins: 155, tasksDone: 3, tasksTotal: 4, dots: ['#A3B899', '#D4A843'], level: 3 },
  { day: 20, mins: 180, tasksDone: 4, tasksTotal: 4, dots: ['#A3B899', '#D4A843'], level: 4 },
  { day: 21, mins: 75, tasksDone: 2, tasksTotal: 2, dots: ['#E06C58'], level: 2 },
  { day: 22, mins: 130, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#D4A843'], level: 3 },
  { day: 23, mins: 195, tasksDone: 4, tasksTotal: 4, dots: ['#A3B899', '#D4A843', '#E06C58'], level: 4 },
  { day: 24, mins: 50, tasksDone: 1, tasksTotal: 1, dots: ['#9CA3AF'], level: 1 },
  { day: 25, mins: 115, tasksDone: 2, tasksTotal: 2, dots: ['#D4A843'], level: 2 },

  { day: 26, mins: 145, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#D4A843'], level: 3 },
  { day: 27, mins: 90, tasksDone: 2, tasksTotal: 2, dots: ['#A3B899'], level: 2 },
  { day: 28, mins: 165, tasksDone: 3, tasksTotal: 3, dots: ['#A3B899', '#E06C58'], level: 4 },
  { day: 29, mins: 0, tasksDone: 0, tasksTotal: 2, dots: ['#D4A843'], level: 0 },
  { day: 30, mins: 0, tasksDone: 0, tasksTotal: 1, dots: ['#A3B899'], level: 0 },
  { day: 31, mins: 0, tasksDone: 0, tasksTotal: 0, dots: [], level: 0 },
  { day: 1, mins: 0, tasksDone: 0, tasksTotal: 0, dots: [], level: 0 },
];

function getHeatBg(theme: VeyroTheme, level: number): string {
  if (level === 0) return theme.bgSubtle;
  if (theme.mode === 'dark') {
    if (level === 1) return 'rgba(68, 89, 62, 0.16)';
    if (level === 2) return 'rgba(68, 89, 62, 0.30)';
    if (level === 3) return 'rgba(212, 168, 67, 0.18)';
    return 'rgba(212, 168, 67, 0.32)';
  }
  if (level === 1) return 'rgba(57, 75, 52, 0.08)';
  if (level === 2) return 'rgba(57, 75, 52, 0.16)';
  if (level === 3) return 'rgba(184, 142, 40, 0.16)';
  return 'rgba(184, 142, 40, 0.28)';
}

interface CalendarLayerProps {
  theme: VeyroTheme;
  frame: number;
  fps: number;
  collapseProgress: number;
}

const CalendarLayer: React.FC<CalendarLayerProps> = ({
  theme,
  frame,
  fps,
  collapseProgress,
}) => {
  const titleIn = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 105 },
  });
  const frameIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 22, stiffness: 95 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <StudioBackdrop
        theme={theme}
        glowX={50}
        glowY={50}
        glowColor={theme.accentAmber}
        glowOpacity={theme.mode === 'dark' ? 0.08 : 0.12}
        chapter="04 / CALENDAR & DUAL THEMES"
      />

      <AbsoluteFill
        style={{
          padding: `${u(92)}px ${u(88)}px ${u(54)}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          fontFamily: FONTS.sans,
        }}
      >
        {/* Top Kinetic Statement */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * u(20)}px)`,
          }}
        >
          <div>
            <div
              style={{
                fontSize: u(12),
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: theme.accentAmber,
                marginBottom: u(6),
                textTransform: 'uppercase',
              }}
            >
              Adaptive Paper & Charcoal
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: FONTS.serif,
                fontWeight: 400,
                fontSize: u(56),
                lineHeight: 1.05,
                color: theme.textPrimary,
              }}
            >
              Crafted for{' '}
              <em style={{ fontStyle: 'italic', color: theme.accentAmber }}>
                night and daylight.
              </em>
            </h2>
          </div>

          <div
            style={{
              maxWidth: u(420),
              textAlign: 'right',
              fontSize: u(15),
              lineHeight: 1.5,
              color: theme.textSecondary,
            }}
          >
            Collapsible sidebar ergonomics paired with an editorial intensity calendar in intentionally calibrated dark charcoal and warm paper light mode.
          </div>
        </div>

        {/* App Frame with Collapsible Sidebar + Monthly Heatmap Calendar */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: u(14),
            opacity: frameIn,
            transform: `scale(${0.96 + frameIn * 0.04})`,
          }}
        >
          <VeyroAppFrame
            theme={theme}
            activeNav="calendar"
            collapseProgress={collapseProgress}
            width={u(1560)}
            height={u(768)}
          >
            {/* Calendar Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: u(18),
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: u(11),
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: theme.textMuted,
                    textTransform: 'uppercase',
                    marginBottom: u(4),
                  }}
                >
                  Study Heatmap
                </div>
                <div
                  style={{
                    fontFamily: FONTS.serif,
                    fontSize: u(38),
                    lineHeight: 1.05,
                    color: theme.textPrimary,
                  }}
                >
                  October 2026
                </div>
              </div>

              {/* Intensity Legend */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: u(10),
                  padding: `${u(8)}px ${u(14)}px`,
                  borderRadius: RADII.badge,
                  backgroundColor: theme.surface,
                  border: `${u(1)}px solid ${theme.border}`,
                  fontSize: u(11.5),
                  color: theme.textSecondary,
                }}
              >
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span
                    key={lvl}
                    style={{
                      width: u(14),
                      height: u(14),
                      borderRadius: u(4),
                      backgroundColor: getHeatBg(theme, lvl),
                      border: `${u(1)}px solid ${theme.border}`,
                    }}
                  />
                ))}
                <span>More Focus</span>
              </div>
            </div>

            {/* Day Headers */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: u(8),
                marginBottom: u(8),
              }}
            >
              {DAYS_OF_WEEK.map((d) => (
                <div
                  key={d}
                  style={{
                    fontSize: u(11),
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: theme.textMuted,
                    paddingLeft: u(8),
                  }}
                >
                  {d}
                </div>
              ))}
            </div>

            {/* 7x5 Calendar Heatmap Cells */}
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gridTemplateRows: 'repeat(5, 1fr)',
                gap: u(8),
              }}
            >
              {CALENDAR_CELLS.map((cell, idx) => {
                const cellIn = easeOutCubic(
                  clampProgress(frame, 14 + idx * 1.4, 34 + idx * 1.4)
                );
                const hrs = Math.floor(cell.mins / 60);
                const mins = cell.mins % 60;
                const timeBadge =
                  cell.mins > 0
                    ? hrs > 0
                      ? `${hrs}h ${mins}m`
                      : `${mins}m`
                    : '';

                return (
                  <div
                    key={idx}
                    style={{
                      opacity: cellIn,
                      transform: `scale(${0.92 + cellIn * 0.08})`,
                      borderRadius: RADII.btn,
                      backgroundColor: getHeatBg(theme, cell.level),
                      border: `${u(cell.selected ? 1.8 : 1)}px solid ${
                        cell.selected ? theme.accentAmber : theme.border
                      }`,
                      padding: `${u(9)}px ${u(11)}px`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        style={{
                          fontSize: u(13),
                          fontWeight: cell.selected ? 700 : 600,
                          color: cell.selected
                            ? theme.accentAmber
                            : theme.textPrimary,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {cell.day}
                      </span>

                      {timeBadge && (
                        <span
                          style={{
                            fontSize: u(10.5),
                            fontWeight: 600,
                            color: theme.textPrimary,
                            backgroundColor: theme.surfaceOverlay,
                            padding: `${u(2)}px ${u(6)}px`,
                            borderRadius: u(4),
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {timeBadge}
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ display: 'flex', gap: u(4) }}>
                        {cell.dots.map((dot, dIdx) => (
                          <span
                            key={dIdx}
                            style={{
                              width: u(6),
                              height: u(6),
                              borderRadius: '50%',
                              backgroundColor: dot,
                            }}
                          />
                        ))}
                      </div>

                      {cell.tasksTotal > 0 && (
                        <span
                          style={{
                            fontSize: u(10),
                            color: theme.textSecondary,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {cell.tasksDone}/{cell.tasksTotal}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </VeyroAppFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Scene5ThemeCalendar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sidebar collapses gently from frame 48..98, stays compact so calendar grid breathes
  const collapseProgress = easeInOutCubic(clampProgress(frame, 48, 98));

  // Diagonal light paper sweep across frames 142..204 (around global 54.1s)
  const sweep = easeInOutCubic(clampProgress(frame, 142, 204));
  const topX = interpolate(sweep, [0, 1], [-12, 118]);
  const bottomX = interpolate(sweep, [0, 1], [-24, 106]);

  return (
    <AbsoluteFill>
      {/* Base Deep Charcoal Dark Mode */}
      <CalendarLayer
        theme={DARK_THEME}
        frame={frame}
        fps={fps}
        collapseProgress={collapseProgress}
      />

      {/* Revealed Warm Paper Light Mode Layer */}
      {sweep > 0.001 && (
        <AbsoluteFill
          style={{
            clipPath: `polygon(0% 0%, ${topX}% 0%, ${bottomX}% 100%, 0% 100%)`,
          }}
        >
          <CalendarLayer
            theme={LIGHT_THEME}
            frame={frame}
            fps={fps}
            collapseProgress={collapseProgress}
          />
        </AbsoluteFill>
      )}

      {/* Luminous Diagonal Theme Wipe Seam */}
      {sweep > 0.01 && sweep < 0.99 && (
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <line
            x1={topX}
            y1="0"
            x2={bottomX}
            y2="100"
            stroke="#D4A843"
            strokeWidth="0.22"
          />
        </svg>
      )}
    </AbsoluteFill>
  );
};
