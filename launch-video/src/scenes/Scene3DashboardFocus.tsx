import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ArrowUpRight, BookOpen, Check, Play, Sparkles } from 'lucide-react';
import { StudioBackdrop, VeyroAppFrame } from '../components/SceneChrome';
import {
  DARK_THEME,
  FONTS,
  RADII,
  clampProgress,
  easeOutCubic,
  easeOutQuart,
  u,
} from '../theme';

const QUEUE_TASKS = [
  {
    title: 'Implement Dijkstra & Bellman-Ford',
    subject: 'DSA',
    color: '#A3B899',
    due: 'Today · 6:00 PM',
    priority: 'HIGH',
    checkFrame: 90,
  },
  {
    title: 'Virtual Memory Page Fault Lab',
    subject: 'Operating Systems',
    color: '#D4A843',
    due: 'Tomorrow · 11:00 AM',
    priority: 'HIGH',
    checkFrame: 156,
  },
  {
    title: 'B+ Tree Index Serialization',
    subject: 'DBMS',
    color: '#E06C58',
    due: 'Thu · Lab Review',
    priority: 'MEDIUM',
    checkFrame: 9999,
  },
  {
    title: 'Dynamic Programming Problem Set 04',
    subject: 'Algorithms',
    color: '#9CA3AF',
    due: 'Sat · Weekly Goal',
    priority: 'LOW',
    checkFrame: 9999,
  },
];

export const Scene3DashboardFocus: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = DARK_THEME;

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

  // Ring progress: 0 -> 112% from frame 24 to frame 245 (hits 100% around frame 216 = 29.2s global)
  const rawSweep = easeOutQuart(clampProgress(frame, 24, 245));
  const pctValue = Math.round(rawSweep * 112);
  const ringRatio = Math.min(1, rawSweep * 1.12);
  const isGoalReached = pctValue >= 100;

  // Logged minutes 0 -> 135m (2h 15m)
  const loggedMins = Math.round(rawSweep * 135);
  const hrs = Math.floor(loggedMins / 60);
  const mins = loggedMins % 60;
  const remainingMins = Math.max(0, 120 - loggedMins);

  const badgeSpring = spring({
    frame: Math.max(0, frame - 216),
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  // 4K SVG Circular Ring Geometry (verbatim proportions from Dashboard.tsx: 220x220 * 2 = 440x440, r = 90*2 = 180)
  const svgSize = u(220);
  const center = svgSize / 2;
  const ringR = u(90);
  const innerR = u(78);
  const circumference = 2 * Math.PI * ringR;
  const strokeDashoffset = circumference * (1 - ringRatio);

  const completedCount = QUEUE_TASKS.filter((t) => frame >= t.checkFrame).length;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <StudioBackdrop
        theme={theme}
        glowX={36}
        glowY={54}
        glowColor={theme.accentAmber}
        glowOpacity={isGoalReached ? 0.14 : 0.08}
        chapter="02 / DAILY DASHBOARD"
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
        {/* Scene Callout */}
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
              Dashboard Centerpiece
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
              Today’s effort,{' '}
              <em style={{ fontStyle: 'italic', color: theme.accentAmber }}>
                anchored cleanly.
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
            Focus progress rings paired symmetrically alongside live assignment queues — zero cluttered KPI walls.
          </div>
        </div>

        {/* Full Veyro Dashboard App Frame */}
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
            activeNav="dashboard"
            width={u(1560)}
            height={u(768)}
          >
            {/* Dashboard Top Header Row (Request 8 layout) */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: u(22),
                borderBottom: `${u(1)}px solid ${theme.borderSubtle}`,
                marginBottom: u(24),
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontFamily: FONTS.serif,
                  fontWeight: 400,
                  fontSize: u(44),
                  lineHeight: 1.05,
                  color: theme.textPrimary,
                }}
              >
                Welcome back, Aarav.
              </h3>

              <div style={{ display: 'flex', gap: u(12) }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: u(8),
                    padding: `${u(11)}px ${u(20)}px`,
                    borderRadius: RADII.btn,
                    backgroundColor: theme.accent,
                    color: theme.accentInverse,
                    fontSize: u(13.5),
                    fontWeight: 600,
                  }}
                >
                  <Play size={u(13)} fill="currentColor" />
                  Launch Focus Studio
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: u(8),
                    padding: `${u(11)}px ${u(18)}px`,
                    borderRadius: RADII.btn,
                    backgroundColor: theme.surface,
                    border: `${u(1)}px solid ${theme.borderStrong}`,
                    color: theme.textPrimary,
                    fontSize: u(13.5),
                    fontWeight: 500,
                  }}
                >
                  <BookOpen size={u(14)} />
                  Manage Coursework
                </div>
              </div>
            </div>

            {/* Balanced Two-Column Main Grid */}
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: '1.08fr 1fr',
                gap: u(24),
              }}
            >
              {/* Left Column: Today's Focus Duration */}
              <div
                style={{
                  backgroundColor: theme.surface,
                  border: `${u(1)}px solid ${
                    isGoalReached ? 'rgba(212, 168, 67, 0.4)' : theme.border
                  }`,
                  borderRadius: RADII.panel,
                  padding: `${u(26)}px ${u(30)}px`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: u(11),
                        fontWeight: 700,
                        letterSpacing: '0.16em',
                        textTransform: 'uppercase',
                        color: theme.textMuted,
                        marginBottom: u(4),
                      }}
                    >
                      Daily Momentum
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.serif,
                        fontSize: u(28),
                        color: theme.textPrimary,
                      }}
                    >
                      Today’s Focus Duration
                    </div>
                  </div>

                  {isGoalReached ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: u(6),
                        padding: `${u(6)}px ${u(12)}px`,
                        borderRadius: RADII.badge,
                        backgroundColor: theme.accentAmberSubtle,
                        border: `${u(1)}px solid ${theme.accentAmber}`,
                        color: theme.accentAmber,
                        fontSize: u(11),
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        transform: `scale(${0.8 + badgeSpring * 0.2})`,
                        opacity: badgeSpring,
                      }}
                    >
                      <Sparkles size={u(12)} />
                      GOAL ACHIEVED
                    </div>
                  ) : (
                    <div
                      style={{
                        fontSize: u(11.5),
                        color: theme.textMuted,
                        fontWeight: 600,
                      }}
                    >
                      TARGET 2H 00M
                    </div>
                  )}
                </div>

                {/* Circular SVG Arc Visual Centerpiece */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    margin: `${u(8)}px 0`,
                  }}
                >
                  {isGoalReached && (
                    <div
                      style={{
                        position: 'absolute',
                        width: u(230),
                        height: u(230),
                        borderRadius: '50%',
                        background:
                          'radial-gradient(circle, rgba(212,168,67,0.22) 0%, transparent 70%)',
                        opacity: badgeSpring,
                      }}
                    />
                  )}

                  <svg
                    width={svgSize}
                    height={svgSize}
                    viewBox={`0 0 ${svgSize} ${svgSize}`}
                  >
                    {/* Track Ring */}
                    <circle
                      cx={center}
                      cy={center}
                      r={ringR}
                      fill="none"
                      stroke={theme.surfaceRaised}
                      strokeWidth={u(8)}
                    />
                    {/* Inner Dotted Architectural Ring */}
                    <circle
                      cx={center}
                      cy={center}
                      r={innerR}
                      fill="none"
                      stroke={theme.border}
                      strokeWidth={u(1.2)}
                      strokeDasharray={`${u(2)} ${u(6)}`}
                    />
                    {/* Animated Active Arc */}
                    <circle
                      cx={center}
                      cy={center}
                      r={ringR}
                      fill="none"
                      stroke={isGoalReached ? theme.accentAmber : theme.textPrimary}
                      strokeWidth={u(8)}
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      transform={`rotate(-90 ${center} ${center})`}
                    />
                  </svg>

                  {/* Center Numeric Readout */}
                  <div
                    style={{
                      position: 'absolute',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        fontSize: u(42),
                        fontWeight: 700,
                        letterSpacing: '-0.02em',
                        color: theme.textPrimary,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {hrs}h {String(mins).padStart(2, '0')}m
                    </div>
                    <div
                      style={{
                        marginTop: u(4),
                        fontSize: u(12.5),
                        fontWeight: 600,
                        color: isGoalReached
                          ? theme.accentAmber
                          : theme.textSecondary,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {pctValue}% of goal
                    </div>
                  </div>
                </div>

                {/* Bottom 3-Column Metrics + Resume Button */}
                <div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: u(12),
                      padding: `${u(14)}px 0`,
                      borderTop: `${u(1)}px solid ${theme.borderSubtle}`,
                      borderBottom: `${u(1)}px solid ${theme.borderSubtle}`,
                      marginBottom: u(16),
                    }}
                  >
                    {[
                      { label: 'Daily Target', value: '2h 00m' },
                      {
                        label: 'Completion',
                        value: `${pctValue}%`,
                        highlight: isGoalReached,
                      },
                      { label: 'Remaining', value: `${remainingMins}m` },
                    ].map((stat) => (
                      <div key={stat.label}>
                        <div
                          style={{
                            fontSize: u(11),
                            color: theme.textMuted,
                            marginBottom: u(3),
                          }}
                        >
                          {stat.label}
                        </div>
                        <div
                          style={{
                            fontSize: u(16),
                            fontWeight: 600,
                            color: stat.highlight
                              ? theme.accentAmber
                              : theme.textPrimary,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {stat.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: u(8),
                      padding: `${u(11)}px`,
                      borderRadius: RADII.btn,
                      backgroundColor: theme.surfaceRaised,
                      border: `${u(1)}px solid ${theme.borderStrong}`,
                      color: theme.textPrimary,
                      fontSize: u(13),
                      fontWeight: 600,
                    }}
                  >
                    <Play size={u(12)} fill="currentColor" />
                    Resume Focus Session
                  </div>
                </div>
              </div>

              {/* Right Column: Priority Assignment Queue */}
              <div
                style={{
                  backgroundColor: theme.surface,
                  border: `${u(1)}px solid ${theme.border}`,
                  borderRadius: RADII.panel,
                  padding: `${u(26)}px ${u(28)}px`,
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
                    marginBottom: u(18),
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: u(11),
                        fontWeight: 700,
                        letterSpacing: '0.16em',
                        textTransform: 'uppercase',
                        color: theme.textMuted,
                        marginBottom: u(4),
                      }}
                    >
                      Coursework Status
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.serif,
                        fontSize: u(28),
                        color: theme.textPrimary,
                      }}
                    >
                      Priority Assignment Queue
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: u(6),
                      fontSize: u(12),
                      fontWeight: 600,
                      color: theme.textSecondary,
                      padding: `${u(6)}px ${u(12)}px`,
                      borderRadius: RADII.badge,
                      backgroundColor: theme.surfaceRaised,
                    }}
                  >
                    <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {completedCount}/4 Done
                    </span>
                    <ArrowUpRight size={u(13)} />
                  </div>
                </div>

                {/* Task Rows */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: u(12),
                  }}
                >
                  {QUEUE_TASKS.map((task, idx) => {
                    const rowIn = easeOutCubic(
                      clampProgress(frame, 18 + idx * 14, 48 + idx * 14)
                    );
                    const isChecked = frame >= task.checkFrame;
                    const checkProg = spring({
                      frame: Math.max(0, frame - task.checkFrame),
                      fps,
                      config: { damping: 14, stiffness: 170 },
                    });

                    const badgeStyle =
                      task.priority === 'HIGH'
                        ? {
                            bg: theme.accentCoralSubtle,
                            fg: theme.accentCoralText,
                          }
                        : task.priority === 'MEDIUM'
                          ? {
                              bg: theme.accentAmberSubtle,
                              fg: theme.accentAmber,
                            }
                          : {
                              bg: theme.accentOliveSoft,
                              fg: theme.accentOliveText,
                            };

                    return (
                      <div
                        key={task.title}
                        style={{
                          opacity: rowIn * (isChecked ? 0.62 : 1),
                          transform: `translateY(${(1 - rowIn) * u(18)}px)`,
                          padding: `${u(16)}px ${u(18)}px`,
                          borderRadius: RADII.btn,
                          backgroundColor: theme.bgSubtle,
                          border: `${u(1)}px solid ${
                            isChecked ? theme.accentOlive : theme.border
                          }`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: u(14),
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: u(14),
                          }}
                        >
                          {/* Interactive Checkbox */}
                          <div
                            style={{
                              width: u(22),
                              height: u(22),
                              borderRadius: u(6),
                              backgroundColor: isChecked
                                ? theme.accentOlive
                                : 'transparent',
                              border: `${u(1.5)}px solid ${
                                isChecked
                                  ? theme.accentOliveText
                                  : theme.borderStrong
                              }`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transform: `scale(${isChecked ? 0.9 + checkProg * 0.1 : 1})`,
                            }}
                          >
                            {isChecked && (
                              <Check
                                size={u(14)}
                                color="#FFFFFF"
                                strokeWidth={2.8}
                              />
                            )}
                          </div>

                          <div>
                            <div
                              style={{
                                fontSize: u(14.5),
                                fontWeight: 600,
                                color: theme.textPrimary,
                                textDecoration: isChecked
                                  ? 'line-through'
                                  : 'none',
                                marginBottom: u(4),
                              }}
                            >
                              {task.title}
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: u(10),
                                fontSize: u(12),
                                color: theme.textMuted,
                              }}
                            >
                              <span
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: u(6),
                                }}
                              >
                                <span
                                  style={{
                                    width: u(7),
                                    height: u(7),
                                    borderRadius: '50%',
                                    backgroundColor: task.color,
                                  }}
                                />
                                {task.subject}
                              </span>
                              <span>·</span>
                              <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                                {task.due}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            padding: `${u(5)}px ${u(10)}px`,
                            borderRadius: RADII.badge,
                            backgroundColor: badgeStyle.bg,
                            color: badgeStyle.fg,
                            fontSize: u(10.5),
                            fontWeight: 700,
                            letterSpacing: '0.1em',
                          }}
                        >
                          {isChecked ? 'COMPLETED' : task.priority}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Subtle Action Link */}
                <div
                  style={{
                    marginTop: u(16),
                    paddingTop: u(14),
                    borderTop: `${u(1)}px solid ${theme.borderSubtle}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: u(12.5),
                    color: theme.textSecondary,
                  }}
                >
                  <span>Queue sorted by urgency & study weight</span>
                  <span style={{ color: theme.textPrimary, fontWeight: 600 }}>
                    View All Assignments →
                  </span>
                </div>
              </div>
            </div>
          </VeyroAppFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
