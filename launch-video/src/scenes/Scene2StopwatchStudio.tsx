import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ExternalLink, Pause, Play, Square } from 'lucide-react';
import { StudioBackdrop, VeyroAppFrame } from '../components/SceneChrome';
import {
  DARK_THEME,
  FONTS,
  RADII,
  clampProgress,
  easeInOutCubic,
  easeOutCubic,
  u,
} from '../theme';

function formatElapsed(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export const Scene2StopwatchStudio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = DARK_THEME;

  // Kinetic headline entrance
  const titleIn = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 105 },
  });

  // Main UI frame entrance + gentle lateral shift when PiP floats forward
  const frameEntrance = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 22, stiffness: 95 },
  });
  const pipActiveProgress = easeOutCubic(clampProgress(frame, 174, 212));
  const pipEnterSpring = spring({
    frame: Math.max(0, frame - 174),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  // Subject select at frame 27, Start session at frame 54, Pop-out click at frame 174
  const dsaSelected = frame >= 27;
  const sessionStarted = frame >= 54;

  // Elapsed seconds progression:
  // 0..54 -> 0s
  // 54..138 -> 1..3s (natural real-time feel)
  // 138..204 -> smooth acceleration 3s -> 2538s (00:42:18)
  // 204..378 -> real-time 2538s -> 2544s (00:42:18..00:42:24)
  let elapsedSec = 0;
  if (frame >= 54 && frame < 138) {
    elapsedSec = 1 + Math.floor((frame - 54) / 28);
  } else if (frame >= 138 && frame < 204) {
    const t = easeInOutCubic((frame - 138) / (204 - 138));
    elapsedSec = Math.round(interpolate(t, [0, 1], [3, 2538]));
  } else if (frame >= 204) {
    elapsedSec = 2538 + Math.floor((frame - 204) / 30);
  }
  const timeStr = formatElapsed(elapsedSec);

  // Pointer path across Subject -> Start -> Popout
  const pointerMove1 = easeInOutCubic(clampProgress(frame, 12, 27));
  const pointerMove2 = easeInOutCubic(clampProgress(frame, 36, 54));
  const pointerMove3 = easeInOutCubic(clampProgress(frame, 152, 174));
  const pointerOpacity =
    frame < 10
      ? 0
      : frame < 72
        ? Math.min(1, (frame - 10) / 8)
        : frame < 148
          ? Math.max(0, 1 - (frame - 72) / 14)
          : frame < 194
            ? Math.min(1, (frame - 148) / 10)
            : Math.max(0, 1 - (frame - 194) / 14);

  // Target anchors aligned cleanly to DSA pill -> Start Session -> Pop out timer inside centered VeyroAppFrame
  const px = interpolate(
    pointerMove2 + pointerMove3,
    [0, 1, 2],
    [
      interpolate(pointerMove1, [0, 1], [u(1120), u(885)]),
      u(905),
      u(1075),
    ]
  );
  const py = interpolate(
    pointerMove2 + pointerMove3,
    [0, 1, 2],
    [
      interpolate(pointerMove1, [0, 1], [u(650), u(522)]),
      u(598),
      u(598),
    ]
  );

  // Click scale feedback on buttons
  const dsaClickDip =
    frame >= 26 && frame <= 34
      ? 1 - 0.06 * Math.sin(((frame - 26) / 8) * Math.PI)
      : 1;
  const startClickDip =
    frame >= 53 && frame <= 61
      ? 1 - 0.06 * Math.sin(((frame - 53) / 8) * Math.PI)
      : 1;

  // Running progress shimmer along timer card hairline
  const pulseSweep = ((frame - 54) % 90) / 90;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg }}>
      <StudioBackdrop
        theme={theme}
        glowX={54}
        glowY={46}
        glowColor={sessionStarted ? theme.accentOliveText : theme.accentAmber}
        glowOpacity={0.11}
        chapter="01 / FOCUS STUDIO"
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
            transform: `translateY(${(1 - titleIn) * u(22)}px)`,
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
              Elapsed-Time Stopwatch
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
              Count upward.{' '}
              <em style={{ fontStyle: 'italic', color: theme.accentAmber }}>
                Never cut flow short.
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
            Zero arbitrary countdown limits. Pause cleanly, switch browser tabs, and keep a synchronized floating PiP window on top.
          </div>
        </div>

        {/* Center Stage: Veyro App Frame + PiP Floating Showcase */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: u(14),
          }}
        >
          {/* Simulated Background External Browser Window (visible during PiP popout) */}
          <div
            style={{
              position: 'absolute',
              right: u(18),
              top: u(20),
              width: u(960),
              height: u(680),
              borderRadius: RADII.panel,
              backgroundColor: '#101114',
              border: `${u(1)}px solid ${theme.border}`,
              padding: u(28),
              opacity: pipActiveProgress * 0.85,
              transform: `translateX(${(1 - pipActiveProgress) * u(90)}px) scale(${0.94 + pipActiveProgress * 0.04})`,
              display: 'flex',
              flexDirection: 'column',
              gap: u(16),
              boxShadow: theme.shadowCard,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: `${u(1)}px solid ${theme.borderSubtle}`,
                paddingBottom: u(14),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: u(10) }}>
                <div style={{ display: 'flex', gap: u(6) }}>
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      style={{
                        width: u(9),
                        height: u(9),
                        borderRadius: '50%',
                        backgroundColor: theme.borderStrong,
                      }}
                    />
                  ))}
                </div>
                <span
                  style={{
                    marginLeft: u(10),
                    fontSize: u(12.5),
                    color: theme.textSecondary,
                    padding: `${u(5)}px ${u(14)}px`,
                    borderRadius: RADII.badge,
                    backgroundColor: theme.surfaceRaised,
                  }}
                >
                  MIT 6.006 · Graph Shortest Paths Notes.pdf
                </span>
              </div>
              <span style={{ fontSize: u(11), color: theme.textMuted }}>
                External Browser Tab
              </span>
            </div>

            {/* Subtle editorial doc skeleton inside external tab */}
            <div style={{ padding: `${u(14)}px ${u(10)}px`, opacity: 0.45 }}>
              <div
                style={{
                  fontFamily: FONTS.serif,
                  fontSize: u(32),
                  color: theme.textPrimary,
                  marginBottom: u(16),
                }}
              >
                Dijkstra’s Algorithm & Relaxation Invariants
              </div>
              {[92, 85, 96, 68, 88, 76].map((w, idx) => (
                <div
                  key={idx}
                  style={{
                    width: `${w}%`,
                    height: u(12),
                    borderRadius: u(4),
                    backgroundColor: theme.surfaceRaised,
                    marginBottom: u(14),
                  }}
                />
              ))}
            </div>
          </div>

          {/* Primary Veyro App Window */}
          <div
            style={{
              opacity: frameEntrance,
              transform: `translateX(${-pipActiveProgress * u(180)}px) scale(${
                (0.95 + frameEntrance * 0.05) * (1 - pipActiveProgress * 0.14)
              })`,
              transformOrigin: 'center center',
            }}
          >
            <VeyroAppFrame
              theme={theme}
              activeNav="timer"
              width={u(1460)}
              height={u(760)}
            >
              {/* Timer Page Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  marginBottom: u(24),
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
                      marginBottom: u(6),
                    }}
                  >
                    Deep Work Studio
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.serif,
                      fontSize: u(42),
                      lineHeight: 1.05,
                      color: theme.textPrimary,
                    }}
                  >
                    Focus Timer
                  </div>
                </div>

                <div
                  style={{
                    fontSize: u(12.5),
                    color: theme.textSecondary,
                    padding: `${u(7)}px ${u(14)}px`,
                    borderRadius: RADII.badge,
                    backgroundColor: theme.surface,
                    border: `${u(1)}px solid ${theme.border}`,
                  }}
                >
                  Today Logged · <strong style={{ color: theme.textPrimary }}>1h 32m</strong>
                </div>
              </div>

              {/* Central Focus Stopwatch Panel */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: theme.surface,
                  border: `${u(1)}px solid ${theme.border}`,
                  borderRadius: RADII.panel,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                {/* Status Bar inside Card */}
                <div
                  style={{
                    padding: `${u(16)}px ${u(28)}px`,
                    borderBottom: `${u(1)}px solid ${theme.borderSubtle}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: u(10) }}>
                    <span
                      style={{
                        width: u(9),
                        height: u(9),
                        borderRadius: '50%',
                        backgroundColor: sessionStarted
                          ? theme.accentOliveText
                          : theme.textMuted,
                        boxShadow: sessionStarted
                          ? `0 0 ${u(12)}px ${theme.accentOliveText}`
                          : 'none',
                      }}
                    />
                    <span
                      style={{
                        fontSize: u(11.5),
                        fontWeight: 700,
                        letterSpacing: '0.16em',
                        color: sessionStarted
                          ? theme.accentOliveText
                          : theme.textSecondary,
                      }}
                    >
                      {sessionStarted ? 'SESSION RUNNING' : 'READY TO FOCUS'}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: u(8),
                      padding: `${u(5)}px ${u(12)}px`,
                      borderRadius: RADII.badge,
                      backgroundColor: dsaSelected
                        ? theme.accentOliveSoft
                        : theme.surfaceRaised,
                      border: `${u(1)}px solid ${
                        dsaSelected ? theme.accentOlive : theme.border
                      }`,
                    }}
                  >
                    <span
                      style={{
                        width: u(7),
                        height: u(7),
                        borderRadius: '50%',
                        backgroundColor: theme.accentOliveText,
                      }}
                    />
                    <span
                      style={{
                        fontSize: u(12),
                        fontWeight: 600,
                        color: theme.textPrimary,
                      }}
                    >
                      DSA
                    </span>
                  </div>

                  {/* Subtle active bottom shimmer line inside status header */}
                  {sessionStarted && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: u(2),
                        backgroundColor: theme.borderSubtle,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: 0,
                          bottom: 0,
                          width: '28%',
                          left: `${pulseSweep * 128 - 28}%`,
                          background: `linear-gradient(90deg, transparent, ${theme.accentOliveText}, ${theme.accentAmber}, transparent)`,
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Stopwatch Main Workspace */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: u(34),
                    padding: u(32),
                  }}
                >
                  {/* Giant Crisp Tabular Digits */}
                  <div
                    style={{
                      fontSize: u(124),
                      fontWeight: 600,
                      letterSpacing: '-0.03em',
                      lineHeight: 1,
                      color: theme.textPrimary,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {timeStr}
                  </div>

                  {/* Subject Selection */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: u(12),
                    }}
                  >
                    <div
                      style={{
                        fontSize: u(11),
                        fontWeight: 600,
                        letterSpacing: '0.16em',
                        color: theme.textMuted,
                        textTransform: 'uppercase',
                      }}
                    >
                      Select Subject to Focus On
                    </div>
                    <div style={{ display: 'flex', gap: u(12) }}>
                      {[
                        {
                          label: 'DSA',
                          dot: theme.accentOliveText,
                          active: dsaSelected,
                          scale: dsaClickDip,
                        },
                        {
                          label: 'LeetCode',
                          dot: theme.accentAmber,
                          active: false,
                          scale: 1,
                        },
                        {
                          label: 'Operating Systems',
                          dot: theme.accentCoral,
                          active: false,
                          scale: 1,
                        },
                      ].map((sub) => (
                        <div
                          key={sub.label}
                          style={{
                            transform: `scale(${sub.scale})`,
                            display: 'flex',
                            alignItems: 'center',
                            gap: u(8),
                            padding: `${u(9)}px ${u(18)}px`,
                            borderRadius: RADII.btn,
                            backgroundColor: sub.active
                              ? theme.surfaceRaised
                              : theme.bgSubtle,
                            border: `${u(1.4)}px solid ${
                              sub.active ? theme.borderStrong : theme.border
                            }`,
                            color: sub.active
                              ? theme.textPrimary
                              : theme.textSecondary,
                            fontSize: u(13.5),
                            fontWeight: sub.active ? 600 : 500,
                          }}
                        >
                          <span
                            style={{
                              width: u(8),
                              height: u(8),
                              borderRadius: '50%',
                              backgroundColor: sub.dot,
                            }}
                          />
                          {sub.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div style={{ display: 'flex', gap: u(14) }}>
                    {!sessionStarted ? (
                      <div
                        style={{
                          transform: `scale(${startClickDip})`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: u(10),
                          padding: `${u(13)}px ${u(28)}px`,
                          borderRadius: RADII.btn,
                          backgroundColor: theme.accent,
                          color: theme.accentInverse,
                          fontSize: u(14.5),
                          fontWeight: 600,
                        }}
                      >
                        <Play size={u(15)} fill="currentColor" />
                        Start Session
                      </div>
                    ) : (
                      <>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: u(10),
                            padding: `${u(13)}px ${u(24)}px`,
                            borderRadius: RADII.btn,
                            backgroundColor: theme.accent,
                            color: theme.accentInverse,
                            fontSize: u(14),
                            fontWeight: 600,
                          }}
                        >
                          <Pause size={u(15)} fill="currentColor" />
                          Pause
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: u(9),
                            padding: `${u(13)}px ${u(22)}px`,
                            borderRadius: RADII.btn,
                            backgroundColor: theme.accentCoralSubtle,
                            border: `${u(1)}px solid ${theme.accentCoral}`,
                            color: theme.accentCoralText,
                            fontSize: u(14),
                            fontWeight: 600,
                          }}
                        >
                          <Square size={u(13)} fill="currentColor" />
                          End & Save
                        </div>
                      </>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: u(9),
                        padding: `${u(13)}px ${u(22)}px`,
                        borderRadius: RADII.btn,
                        backgroundColor:
                          frame >= 174 ? theme.surfaceRaised : theme.bgSubtle,
                        border: `${u(1.2)}px solid ${
                          frame >= 174 ? theme.accentAmber : theme.borderStrong
                        }`,
                        color: theme.textPrimary,
                        fontSize: u(14),
                        fontWeight: 500,
                      }}
                    >
                      <ExternalLink size={u(15)} />
                      Pop out timer
                    </div>
                  </div>
                </div>
              </div>
            </VeyroAppFrame>
          </div>

          {/* Floating Document Picture-in-Picture Mini Player */}
          {pipEnterSpring > 0.01 && (
            <div
              style={{
                position: 'absolute',
                right: u(48),
                bottom: u(34),
                width: u(440),
                borderRadius: RADII.panel,
                backgroundColor: theme.surfaceRaised,
                border: `${u(1.5)}px solid ${theme.borderStrong}`,
                boxShadow: `0 ${u(36)}px ${u(90)}px rgba(0,0,0,0.75), 0 0 ${u(45)}px rgba(212, 168, 67, 0.14)`,
                padding: `${u(22)}px ${u(26)}px`,
                transform: `translateY(${(1 - pipEnterSpring) * u(65)}px) scale(${0.86 + pipEnterSpring * 0.14})`,
                opacity: Math.min(1, pipEnterSpring * 1.4),
                display: 'flex',
                flexDirection: 'column',
                gap: u(16),
              }}
            >
              {/* PiP Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: u(8) }}>
                  <span style={{ color: theme.accentAmber, fontSize: u(14) }}>✦</span>
                  <span
                    style={{
                      fontSize: u(11),
                      fontWeight: 700,
                      letterSpacing: '0.16em',
                      color: theme.textPrimary,
                    }}
                  >
                    VEYRO · MINI PLAYER
                  </span>
                </div>
                <span
                  style={{
                    fontSize: u(11),
                    fontWeight: 600,
                    color: theme.accentOliveText,
                    backgroundColor: theme.accentOliveSoft,
                    padding: `${u(4)}px ${u(10)}px`,
                    borderRadius: RADII.badge,
                  }}
                >
                  ● DSA · Synced
                </span>
              </div>

              {/* Giant PiP Synchronized Counter */}
              <div
                style={{
                  fontSize: u(68),
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                  color: theme.textPrimary,
                  fontVariantNumeric: 'tabular-nums',
                  textAlign: 'center',
                  padding: `${u(6)}px 0`,
                }}
              >
                {timeStr}
              </div>

              {/* Thin Animated PiP Progress Line */}
              <div
                style={{
                  width: '100%',
                  height: u(3),
                  borderRadius: u(2),
                  backgroundColor: theme.borderSubtle,
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    width: '45%',
                    left: `${((frame % 75) / 75) * 145 - 45}%`,
                    background: `linear-gradient(90deg, transparent, ${theme.accentAmber}, ${theme.accentOliveText}, transparent)`,
                  }}
                />
              </div>

              {/* Minimal Bottom Controls */}
              <div style={{ display: 'flex', gap: u(10) }}>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: u(7),
                    padding: `${u(9)}px`,
                    borderRadius: RADII.btn,
                    backgroundColor: theme.surface,
                    border: `${u(1)}px solid ${theme.border}`,
                    color: theme.textPrimary,
                    fontSize: u(12.5),
                    fontWeight: 600,
                  }}
                >
                  <Pause size={u(13)} fill="currentColor" />
                  Pause
                </div>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: u(7),
                    padding: `${u(9)}px`,
                    borderRadius: RADII.btn,
                    backgroundColor: theme.accentCoralSubtle,
                    border: `${u(1)}px solid ${theme.accentCoral}`,
                    color: theme.accentCoralText,
                    fontSize: u(12.5),
                    fontWeight: 600,
                  }}
                >
                  <Square size={u(11)} fill="currentColor" />
                  End Session
                </div>
              </div>
            </div>
          )}

          {/* Crisp Animated Pointer */}
          {pointerOpacity > 0.02 && (
            <div
              style={{
                position: 'absolute',
                left: px,
                top: py,
                opacity: pointerOpacity,
                pointerEvents: 'none',
                transform: 'translate(-20%, -15%)',
              }}
            >
              <svg width={u(32)} height={u(32)} viewBox="0 0 24 24">
                <path
                  d="M4 2 L19 13 L12 14.5 L15 21 L12.5 22 L9.5 15.5 L4 19 Z"
                  fill="#FFFFFF"
                  stroke="#09090B"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
