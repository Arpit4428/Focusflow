import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Flame, TrendingUp } from 'lucide-react';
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

const WEEKLY_BARS = [
  { day: 'Mon', hours: 2.4, label: '2h 24m', peak: false },
  { day: 'Tue', hours: 3.1, label: '3h 06m', peak: false },
  { day: 'Wed', hours: 2.8, label: '2h 48m', peak: false },
  { day: 'Thu', hours: 4.2, label: '4h 12m', peak: false },
  { day: 'Fri', hours: 5.1, label: '5h 06m', peak: true },
  { day: 'Sat', hours: 3.6, label: '3h 36m', peak: false },
  { day: 'Sun', hours: 4.0, label: '4h 00m', peak: false },
];

const SUBJECT_ALLOCATION = [
  { name: 'Data Structures & Algorithms', pct: 42, time: '12h 04m', color: '#A3B899' },
  { name: 'Operating Systems', pct: 28, time: '8h 02m', color: '#D4A843' },
  { name: 'Algorithms & Complexity', pct: 19, time: '5h 27m', color: '#E06C58' },
  { name: 'Database Systems', pct: 11, time: '3h 07m', color: '#A1A1AA' },
];

// 14-day momentum coordinates mapped inside a clean 620x120 logical viewBox (*2 in 4K)
const TRAJECTORY_POINTS = [
  [0, 96],
  [48, 88],
  [96, 92],
  [144, 72],
  [192, 78],
  [240, 56],
  [288, 62],
  [336, 44],
  [384, 50],
  [432, 34],
  [480, 38],
  [528, 22],
  [576, 26],
  [620, 14],
];

function buildSmoothPath(pts: number[][]): string {
  return pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M ${u(x)} ${u(y)}`;
    const [px, py] = pts[i - 1];
    const cx = u((px + x) / 2);
    return `${acc} C ${cx} ${u(py)}, ${cx} ${u(y)}, ${u(x)} ${u(y)}`;
  }, '');
}

export const Scene4GraphsInsights: React.FC = () => {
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

  // Animated KPI Counters
  const kpiProgress = easeOutQuart(clampProgress(frame, 18, 125));
  const totalMins = Math.round(kpiProgress * 1720); // 28h 40m
  const avgMins = Math.round(kpiProgress * 46);
  const compPct = Math.round(kpiProgress * 89);

  // Spline curve stroke draw progress
  const splineDraw = easeOutCubic(clampProgress(frame, 95, 235));
  const splinePath = buildSmoothPath(TRAJECTORY_POINTS);
  const areaPath = `${splinePath} L ${u(620)} ${u(116)} L 0 ${u(116)} Z`;
  const approxPathLen = u(900);

  // Subject allocation bars progress
  const subProgress = easeOutQuart(clampProgress(frame, 85, 225));

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <StudioBackdrop
        theme={theme}
        glowX={64}
        glowY={44}
        glowColor={theme.accentOliveText}
        glowOpacity={0.1}
        chapter="03 / ANALYTICS & GRAPHS"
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
        {/* Top Kinetic Callout */}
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
              Productivity Insights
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
              Clarity inside{' '}
              <em style={{ fontStyle: 'italic', color: theme.accentAmber }}>
                every recorded hour.
              </em>
            </h2>
          </div>

          <div
            style={{
              maxWidth: u(430),
              textAlign: 'right',
              fontSize: u(15),
              lineHeight: 1.5,
              color: theme.textSecondary,
            }}
          >
            Automatic session logging fuels weekly rhythm graphs, momentum trajectories, and weighted subject allocation.
          </div>
        </div>

        {/* Analytics App Frame */}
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
            activeNav="insights"
            width={u(1560)}
            height={u(768)}
          >
            {/* Header Row */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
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
                  Academic Analytics & Habit Audit
                </div>
                <div
                  style={{
                    fontFamily: FONTS.serif,
                    fontSize: u(38),
                    lineHeight: 1.05,
                    color: theme.textPrimary,
                  }}
                >
                  Productivity Insights
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: u(8),
                  padding: `${u(7)}px ${u(14)}px`,
                  borderRadius: RADII.badge,
                  backgroundColor: theme.accentOliveSoft,
                  border: `${u(1)}px solid ${theme.accentOlive}`,
                  color: theme.accentOliveText,
                  fontSize: u(12),
                  fontWeight: 600,
                }}
              >
                <TrendingUp size={u(14)} />
                +28% focus output vs last week
              </div>
            </div>

            {/* 4 KPI Strip */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: u(16),
                marginBottom: u(18),
              }}
            >
              {[
                {
                  label: 'Total Focus Time',
                  val: `${Math.floor(totalMins / 60)}h ${String(totalMins % 60).padStart(2, '0')}m`,
                  sub: 'Across 37 deep sessions',
                  accent: theme.textPrimary,
                },
                {
                  label: 'Avg Session',
                  val: `${avgMins}m`,
                  sub: 'Sustained uninterrupted block',
                  accent: theme.textPrimary,
                },
                {
                  label: 'Task Completion',
                  val: `${compPct}%`,
                  sub: '32 of 36 goals cleared',
                  accent: theme.accentOliveText,
                },
                {
                  label: 'Top Subject',
                  val: 'DSA',
                  sub: '42% of weekly study time',
                  accent: theme.accentAmber,
                },
              ].map((kpi, idx) => {
                const kIn = easeOutCubic(
                  clampProgress(frame, 14 + idx * 10, 44 + idx * 10)
                );
                return (
                  <div
                    key={kpi.label}
                    style={{
                      opacity: kIn,
                      transform: `translateY(${(1 - kIn) * u(14)}px)`,
                      padding: `${u(16)}px ${u(18)}px`,
                      borderRadius: RADII.panel,
                      backgroundColor: theme.surface,
                      border: `${u(1)}px solid ${theme.border}`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: u(11),
                        fontWeight: 600,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: theme.textMuted,
                        marginBottom: u(6),
                      }}
                    >
                      {kpi.label}
                    </div>
                    <div
                      style={{
                        fontSize: u(30),
                        fontWeight: 700,
                        color: kpi.accent,
                        fontVariantNumeric: 'tabular-nums',
                        lineHeight: 1.1,
                      }}
                    >
                      {kpi.val}
                    </div>
                    <div
                      style={{
                        marginTop: u(5),
                        fontSize: u(11.5),
                        color: theme.textSecondary,
                      }}
                    >
                      {kpi.sub}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Graphs Section: Left (Weekly Bars + 14-Day Spline) & Right (Subject Allocation) */}
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: '1.22fr 1fr',
                gap: u(18),
              }}
            >
              {/* Left Column: Weekly Study Rhythm Bar Graph + Momentum Spline */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: u(16),
                }}
              >
                {/* Weekly Study Rhythm Vertical Bars */}
                <div
                  style={{
                    flex: 1.15,
                    backgroundColor: theme.surface,
                    border: `${u(1)}px solid ${theme.border}`,
                    borderRadius: RADII.panel,
                    padding: `${u(20)}px ${u(24)}px`,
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
                    <div>
                      <div
                        style={{
                          fontFamily: FONTS.serif,
                          fontSize: u(24),
                          color: theme.textPrimary,
                        }}
                      >
                        Weekly Study Rhythm
                      </div>
                      <div style={{ fontSize: u(11.5), color: theme.textMuted }}>
                        Consistency & Daily Output (Max 5.1h on Friday)
                      </div>
                    </div>

                    <div
                      style={{
                        fontSize: u(11),
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        color: theme.accentAmber,
                        backgroundColor: theme.accentAmberSubtle,
                        padding: `${u(5)}px ${u(11)}px`,
                        borderRadius: RADII.badge,
                      }}
                    >
                      7-DAY CUMULATIVE · 25.2H
                    </div>
                  </div>

                  {/* Bar Chart Area */}
                  <div
                    style={{
                      position: 'relative',
                      height: u(178),
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      gap: u(14),
                      paddingTop: u(34),
                      paddingLeft: u(66),
                      paddingBottom: u(4),
                    }}
                  >
                    {/* Subtle Daily Target Benchmark Line (2.0h) */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: u(66),
                        borderTop: `${u(1)}px dashed ${theme.borderStrong}`,
                        display: 'flex',
                        justifyContent: 'flex-start',
                        zIndex: 2,
                      }}
                    >
                      <span
                        style={{
                          marginTop: -u(15),
                          fontSize: u(10),
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          color: theme.textSecondary,
                          backgroundColor: theme.surface,
                          paddingRight: u(8),
                        }}
                      >
                        2H GOAL
                      </span>
                    </div>

                    {WEEKLY_BARS.map((bar, i) => {
                      const barSpring = spring({
                        frame: Math.max(0, frame - (48 + i * 11)),
                        fps,
                        config: { damping: 16, stiffness: 120 },
                      });
                      const maxH = u(122);
                      const barH = (bar.hours / 5.2) * maxH * barSpring;

                      return (
                        <div
                          key={bar.day}
                          style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: u(8),
                            zIndex: 1,
                          }}
                        >
                          <div
                            style={{
                              fontSize: u(11),
                              fontWeight: bar.peak ? 700 : 500,
                              color: bar.peak
                                ? theme.accentAmber
                                : theme.textSecondary,
                              fontVariantNumeric: 'tabular-nums',
                              opacity: Math.min(1, barSpring * 1.4),
                            }}
                          >
                            {bar.hours.toFixed(1)}h
                          </div>

                          <div
                            style={{
                              width: '72%',
                              height: Math.max(u(6), barH),
                              borderRadius: `${u(8)}px ${u(8)}px ${u(3)}px ${u(3)}px`,
                              background: bar.peak
                                ? `linear-gradient(to top, ${theme.accentAmber}, #ECC86D)`
                                : `linear-gradient(to top, ${theme.surfaceRaised}, ${theme.textPrimary})`,
                              border: `${u(1)}px solid ${
                                bar.peak ? theme.accentAmber : theme.borderStrong
                              }`,
                            }}
                          />

                          <div
                            style={{
                              fontSize: u(12),
                              fontWeight: bar.peak ? 700 : 500,
                              color: bar.peak
                                ? theme.accentAmber
                                : theme.textMuted,
                            }}
                          >
                            {bar.day}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 14-Day Momentum Spline Curve Graph */}
                <div
                  style={{
                    flex: 0.9,
                    backgroundColor: theme.surface,
                    border: `${u(1)}px solid ${theme.border}`,
                    borderRadius: RADII.panel,
                    padding: `${u(18)}px ${u(24)}px`,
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
                      marginBottom: u(8),
                    }}
                  >
                    <div
                      style={{
                        fontSize: u(13),
                        fontWeight: 600,
                        color: theme.textPrimary,
                      }}
                    >
                      14-Day Focus Trajectory
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: u(6),
                        fontSize: u(11.5),
                        color: theme.accentAmber,
                        fontWeight: 600,
                      }}
                    >
                      <Flame size={u(13)} />
                      12-Day Active Streak
                    </div>
                  </div>

                  <svg
                    width="100%"
                    height={u(120)}
                    viewBox={`0 0 ${u(620)} ${u(120)}`}
                    preserveAspectRatio="none"
                    style={{ overflow: 'visible' }}
                  >
                    <defs>
                      <linearGradient id="veyroSplineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={theme.accentAmber} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={theme.accentAmber} stopOpacity="0.0" />
                      </linearGradient>
                      <clipPath id="splineClip">
                        <rect
                          x="0"
                          y="0"
                          width={u(620) * splineDraw}
                          height={u(130)}
                        />
                      </clipPath>
                    </defs>

                    {/* Faint Baseline Gridlines */}
                    {[28, 60, 92].map((yLine) => (
                      <line
                        key={yLine}
                        x1="0"
                        y1={u(yLine)}
                        x2={u(620)}
                        y2={u(yLine)}
                        stroke={theme.borderSubtle}
                        strokeWidth={u(1)}
                      />
                    ))}

                    {/* Clipped Area Fill */}
                    <path
                      d={areaPath}
                      fill="url(#veyroSplineGrad)"
                      clipPath="url(#splineClip)"
                    />

                    {/* Crisp Drawn Bezier Curve */}
                    <path
                      d={splinePath}
                      fill="none"
                      stroke={theme.accentAmber}
                      strokeWidth={u(3)}
                      strokeLinecap="round"
                      strokeDasharray={approxPathLen}
                      strokeDashoffset={approxPathLen * (1 - splineDraw)}
                    />

                    {/* Animated Data Nodes */}
                    {TRAJECTORY_POINTS.map(([px, py], idx) => {
                      const threshold = idx / (TRAJECTORY_POINTS.length - 1);
                      const visible = splineDraw >= threshold;
                      if (!visible || idx % 2 !== 0 && idx !== TRAJECTORY_POINTS.length - 1) {
                        return null;
                      }
                      const isLast = idx === TRAJECTORY_POINTS.length - 1;
                      return (
                        <circle
                          key={idx}
                          cx={u(px)}
                          cy={u(py)}
                          r={isLast ? u(5.5) : u(3.5)}
                          fill={isLast ? theme.accentAmber : theme.bg}
                          stroke={theme.accentAmber}
                          strokeWidth={u(2)}
                        />
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Right Column: Subject Time Allocation */}
              <div
                style={{
                  backgroundColor: theme.surface,
                  border: `${u(1)}px solid ${theme.border}`,
                  borderRadius: RADII.panel,
                  padding: `${u(22)}px ${u(26)}px`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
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
                    Coursework Distribution
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.serif,
                      fontSize: u(26),
                      color: theme.textPrimary,
                      marginBottom: u(16),
                    }}
                  >
                    Subject Time Allocation
                  </div>

                  {/* Unified Stacked Allocation Spectrum */}
                  <div
                    style={{
                      height: u(12),
                      borderRadius: u(99),
                      backgroundColor: theme.bgSubtle,
                      overflow: 'hidden',
                      display: 'flex',
                      gap: u(3),
                      padding: u(2),
                      marginBottom: u(24),
                    }}
                  >
                    {SUBJECT_ALLOCATION.map((s) => (
                      <div
                        key={s.name}
                        style={{
                          width: `${s.pct * subProgress}%`,
                          height: '100%',
                          borderRadius: u(99),
                          backgroundColor: s.color,
                        }}
                      />
                    ))}
                  </div>

                  {/* Detailed Animated Horizontal Subject Rows */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: u(20),
                    }}
                  >
                    {SUBJECT_ALLOCATION.map((sub, idx) => {
                      const itemProg = easeOutQuart(
                        clampProgress(frame, 88 + idx * 14, 195 + idx * 14)
                      );
                      const livePct = Math.round(sub.pct * itemProg);

                      return (
                        <div key={sub.name}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: u(8),
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: u(9),
                              }}
                            >
                              <span
                                style={{
                                  width: u(9),
                                  height: u(9),
                                  borderRadius: '50%',
                                  backgroundColor: sub.color,
                                }}
                              />
                              <span
                                style={{
                                  fontSize: u(13.5),
                                  fontWeight: 600,
                                  color: theme.textPrimary,
                                }}
                              >
                                {sub.name}
                              </span>
                            </div>

                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: u(10),
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              <span
                                style={{
                                  fontSize: u(12.5),
                                  color: theme.textSecondary,
                                }}
                              >
                                {sub.time}
                              </span>
                              <span
                                style={{
                                  fontSize: u(13),
                                  fontWeight: 700,
                                  color: theme.textPrimary,
                                  minWidth: u(36),
                                  textAlign: 'right',
                                }}
                              >
                                {livePct}%
                              </span>
                            </div>
                          </div>

                          <div
                            style={{
                              height: u(9),
                              borderRadius: u(99),
                              backgroundColor: theme.bgSubtle,
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${sub.pct * itemProg}%`,
                                height: '100%',
                                borderRadius: u(99),
                                backgroundColor: sub.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Insight Callout */}
                <div
                  style={{
                    marginTop: u(16),
                    padding: `${u(14)}px ${u(16)}px`,
                    borderRadius: RADII.btn,
                    backgroundColor: theme.bgSubtle,
                    border: `${u(1)}px solid ${theme.borderSubtle}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: u(11),
                        color: theme.textMuted,
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                      }}
                    >
                      Peak Focus Window
                    </div>
                    <div
                      style={{
                        fontSize: u(14),
                        fontWeight: 600,
                        color: theme.textPrimary,
                        marginTop: u(3),
                      }}
                    >
                      08:30 AM – 11:15 AM
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: u(12),
                      fontWeight: 700,
                      color: theme.accentAmber,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    +19% Efficiency
                  </div>
                </div>
              </div>
            </div>
          </VeyroAppFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
