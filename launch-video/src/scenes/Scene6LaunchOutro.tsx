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

const WORDS = [
  { text: 'Track.', start: 10, italic: false },
  { text: 'Focus.', start: 32, italic: false },
  { text: 'Understand.', start: 54, italic: true },
];

export const Scene6LaunchOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = DARK_THEME;

  // Ambient expanding editorial circles
  const ringExpand = easeOutQuart(clampProgress(frame, 8, 185));
  const brandIn = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: { damping: 18, stiffness: 100 },
  });
  const ruleGrow = easeOutCubic(clampProgress(frame, 102, 146));
  const subIn = easeOutCubic(clampProgress(frame, 118, 152));
  const badgeIn = easeOutCubic(clampProgress(frame, 138, 174));

  // Calm studio fade to black on ending frames (214 -> 240)
  const outroFadeOut = interpolate(frame, [214, 240], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <StudioBackdrop
        theme={theme}
        glowX={50}
        glowY={48}
        glowColor={theme.accentAmber}
        glowOpacity={0.13 * outroFadeOut}
      />

      <AbsoluteFill
        style={{
          opacity: outroFadeOut,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONTS.sans,
          padding: u(80),
        }}
      >
        {/* Expanding Quiet Concentric Hairlines */}
        <svg
          width={u(960)}
          height={u(960)}
          viewBox={`0 0 ${u(960)} ${u(960)}`}
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            opacity: 0.22,
          }}
        >
          <circle
            cx={u(480)}
            cy={u(480)}
            r={u(260 + ringExpand * 120)}
            fill="none"
            stroke={theme.borderStrong}
            strokeWidth={u(1)}
            strokeDasharray={`${u(3)} ${u(9)}`}
          />
          <circle
            cx={u(480)}
            cy={u(480)}
            r={u(320 + ringExpand * 110)}
            fill="none"
            stroke={theme.accentAmber}
            strokeWidth={u(1.2)}
            opacity={0.45}
          />
        </svg>

        {/* Three Kinetic Editorial Rhythms */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: u(28),
            marginBottom: u(42),
            position: 'relative',
          }}
        >
          {WORDS.map((w) => {
            const sp = spring({
              frame: Math.max(0, frame - w.start),
              fps,
              config: { damping: 18, stiffness: 120 },
            });
            return (
              <div
                key={w.text}
                style={{
                  overflow: 'hidden',
                  paddingBottom: u(6),
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontFamily: FONTS.serif,
                    fontSize: u(68),
                    fontStyle: w.italic ? 'italic' : 'normal',
                    color: w.italic ? theme.accentAmber : theme.textSecondary,
                    transform: `translateY(${(1 - sp) * 110}%)`,
                    opacity: sp,
                  }}
                >
                  {w.text}
                </span>
              </div>
            );
          })}
        </div>

        {/* Center Brand Monogram & Wordmark */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: brandIn,
            transform: `translateY(${(1 - brandIn) * u(24)}px) scale(${0.96 + brandIn * 0.04})`,
            position: 'relative',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: u(20),
            }}
          >
            <span
              style={{
                fontSize: u(66),
                color: theme.accentAmber,
                lineHeight: 1,
              }}
            >
              ✦
            </span>
            <span
              style={{
                fontFamily: FONTS.serif,
                fontSize: u(122),
                letterSpacing: '0.06em',
                color: theme.textPrimary,
                lineHeight: 0.95,
              }}
            >
              VEYRO
            </span>
          </div>

          {/* Horizontal Hairline Rule */}
          <div
            style={{
              width: ruleGrow * u(520),
              height: u(1.2),
              background: `linear-gradient(90deg, transparent, ${theme.accentAmber}, transparent)`,
              margin: `${u(26)}px 0 ${u(22)}px`,
            }}
          />

          <div
            style={{
              fontSize: u(20),
              fontWeight: 400,
              letterSpacing: '0.02em',
              color: theme.textSecondary,
              opacity: subIn,
              transform: `translateY(${(1 - subIn) * u(10)}px)`,
            }}
          >
            Formerly FocusFlow — Craft your deepest study hours.
          </div>
        </div>

        {/* Bottom Minimalist Feature Pills */}
        <div
          style={{
            position: 'absolute',
            bottom: u(68),
            display: 'flex',
            gap: u(14),
            opacity: badgeIn,
            transform: `translateY(${(1 - badgeIn) * u(12)}px)`,
          }}
        >
          {[
            'Elapsed Stopwatch Studio',
            'Picture-in-Picture Timer',
            'Weekly & Subject Analytics',
            'Charcoal & Warm Paper Themes',
          ].map((tag) => (
            <div
              key={tag}
              style={{
                padding: `${u(8)}px ${u(16)}px`,
                borderRadius: RADII.badge,
                backgroundColor: theme.surface,
                border: `${u(1)}px solid ${theme.border}`,
                fontSize: u(12),
                fontWeight: 500,
                color: theme.textSecondary,
                letterSpacing: '0.04em',
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
