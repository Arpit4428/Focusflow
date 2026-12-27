import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { StudioBackdrop } from '../components/SceneChrome';
import {
  DARK_THEME,
  FONTS,
  RADII,
  clampProgress,
  easeOutCubic,
  easeOutQuart,
  u,
} from '../theme';

const PILLARS = [
  {
    num: '01',
    title: 'Elapsed Stopwatch',
    desc: 'Unrestricted upward study timing with tab-safe drift protection and Picture-in-Picture.',
  },
  {
    num: '02',
    title: 'Daily Focus Ring',
    desc: 'Coursework queues aligned directly beside today’s circular goal trajectory.',
  },
  {
    num: '03',
    title: 'Habit Analytics',
    desc: 'Weekly study rhythm bars, subject time splits, and intensity heatmaps.',
  },
];

const RevealWord: React.FC<{
  children: React.ReactNode;
  delay: number;
  frame: number;
  fps: number;
}> = ({ children, delay, frame, fps }) => {
  const s = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 20, stiffness: 110, mass: 0.9 },
  });
  const y = interpolate(s, [0, 1], [115, 0]);
  const opacity = interpolate(s, [0, 0.35], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'bottom',
        paddingBottom: u(8),
        marginRight: '0.24em',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          transform: `translateY(${y}%)`,
          opacity,
        }}
      >
        {children}
      </span>
    </span>
  );
};

export const Scene1HeroIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = DARK_THEME;

  // Gentle editorial camera drift
  const cameraScale = interpolate(frame, [0, 318], [1.0, 1.032], {
    extrapolateRight: 'clamp',
  });

  // Architectural center hairline & subtle ambient ring draw
  const topLineH = easeOutCubic(clampProgress(frame, 4, 34)) * u(95);
  const bgArcProgress = easeOutQuart(clampProgress(frame, 18, 175));
  const arcCircumference = 2 * Math.PI * u(340);

  // Morph pill: FocusFlow -> Veyro
  const tagReveal = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const morphProgress = easeOutCubic(clampProgress(frame, 42, 74));

  // Divider horizontal rule
  const ruleProgress = easeOutCubic(clampProgress(frame, 128, 178));

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <StudioBackdrop
        theme={theme}
        glowX={50}
        glowY={42}
        glowOpacity={0.11}
      />

      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale})`,
          transformOrigin: 'center center',
          padding: `${u(90)}px ${u(140)}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          fontFamily: FONTS.sans,
        }}
      >
        {/* Top Vertical Hairline + Transition Eyebrow */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: u(24),
          }}
        >
          <div
            style={{
              width: u(1.2),
              height: topLineH,
              background: `linear-gradient(to bottom, transparent, ${theme.accentAmber})`,
              opacity: 0.75,
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: u(16),
              padding: `${u(10)}px ${u(22)}px`,
              borderRadius: u(99),
              backgroundColor: theme.surface,
              border: `${u(1.2)}px solid ${theme.borderStrong}`,
              opacity: tagReveal,
              transform: `translateY(${(1 - tagReveal) * u(14)}px)`,
            }}
          >
            <span
              style={{
                fontSize: u(13),
                fontWeight: 600,
                letterSpacing: '0.16em',
                color: morphProgress > 0.6 ? theme.textMuted : theme.textPrimary,
                textDecoration: morphProgress > 0.7 ? 'line-through' : 'none',
                textDecorationColor: theme.accentAmber,
                textDecorationThickness: `${u(1.5)}px`,
              }}
            >
              FOCUSFLOW
            </span>

            <span
              style={{
                width: morphProgress * u(28),
                height: u(1.4),
                backgroundColor: theme.accentAmber,
                opacity: morphProgress,
                display: 'inline-block',
              }}
            />

            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: u(8),
                fontSize: u(14),
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: theme.textPrimary,
                opacity: morphProgress,
                transform: `translateX(${(1 - morphProgress) * -u(10)}px)`,
              }}
            >
              <span style={{ color: theme.accentAmber, fontSize: u(16) }}>✦</span>
              VEYRO
            </span>
          </div>
        </div>

        {/* Centerpiece Kinetic Serif Statement + Subtle Orbital Hairline */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            marginTop: -u(20),
          }}
        >
          {/* Ambient thin arc behind editorial heading */}
          <svg
            width={u(760)}
            height={u(760)}
            viewBox={`0 0 ${u(760)} ${u(760)}`}
            style={{
              position: 'absolute',
              pointerEvents: 'none',
              opacity: 0.28,
            }}
          >
            <circle
              cx={u(380)}
              cy={u(380)}
              r={u(340)}
              fill="none"
              stroke={theme.borderStrong}
              strokeWidth={u(1.2)}
              strokeDasharray={`${u(3)} ${u(10)}`}
            />
            <circle
              cx={u(380)}
              cy={u(380)}
              r={u(340)}
              fill="none"
              stroke={theme.accentAmber}
              strokeWidth={u(2)}
              strokeLinecap="round"
              strokeDasharray={arcCircumference}
              strokeDashoffset={arcCircumference * (1 - bgArcProgress * 0.72)}
              transform={`rotate(-115 ${u(380)} ${u(380)})`}
            />
          </svg>

          <h1
            style={{
              margin: 0,
              fontFamily: FONTS.serif,
              fontWeight: 400,
              fontSize: u(124),
              lineHeight: 1.01,
              letterSpacing: '-0.025em',
              color: theme.textPrimary,
              position: 'relative',
            }}
          >
            <div style={{ display: 'block' }}>
              <RevealWord delay={56} frame={frame} fps={fps}>
                Quiet
              </RevealWord>
              <RevealWord delay={66} frame={frame} fps={fps}>
                focus
              </RevealWord>
            </div>
            <div style={{ display: 'block', marginTop: u(4) }}>
              <RevealWord delay={78} frame={frame} fps={fps}>
                for
              </RevealWord>
              <RevealWord delay={88} frame={frame} fps={fps}>
                <em style={{ fontStyle: 'italic', color: theme.accentAmber }}>
                  academic
                </em>
              </RevealWord>
              <RevealWord delay={100} frame={frame} fps={fps}>
                clarity.
              </RevealWord>
            </div>
          </h1>

          <p
            style={{
              margin: `${u(32)}px 0 0`,
              maxWidth: u(660),
              fontSize: u(20),
              lineHeight: 1.55,
              color: theme.textSecondary,
              fontWeight: 400,
              opacity: easeOutCubic(clampProgress(frame, 114, 146)),
              transform: `translateY(${(1 - easeOutCubic(clampProgress(frame, 114, 146))) * u(16)}px)`,
            }}
          >
            FocusFlow’s precision stopwatch, coursework queues, and longitudinal analytics — refined into an editorial study studio.
          </p>
        </div>

        {/* Bottom 3-Pillar Editorial Index */}
        <div>
          <div
            style={{
              width: `${ruleProgress * 100}%`,
              height: u(1),
              backgroundColor: theme.borderStrong,
              marginBottom: u(28),
            }}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: u(48),
            }}
          >
            {PILLARS.map((item, idx) => {
              const p = easeOutCubic(
                clampProgress(frame, 145 + idx * 18, 178 + idx * 18)
              );
              return (
                <div
                  key={item.num}
                  style={{
                    opacity: p,
                    transform: `translateY(${(1 - p) * u(18)}px)`,
                    padding: `${u(16)}px ${u(20)}px`,
                    borderRadius: RADII.panel,
                    backgroundColor: theme.surfaceOverlay,
                    border: `${u(1)}px solid ${theme.border}`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: u(10),
                      marginBottom: u(8),
                    }}
                  >
                    <span
                      style={{
                        fontSize: u(12),
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        color: theme.accentAmber,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.num}
                    </span>
                    <span
                      style={{
                        fontSize: u(17),
                        fontWeight: 600,
                        color: theme.textPrimary,
                      }}
                    >
                      {item.title}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: u(14),
                      lineHeight: 1.5,
                      color: theme.textSecondary,
                    }}
                  >
                    {item.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
