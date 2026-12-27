import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  CheckSquare,
  History,
  LayoutDashboard,
  Moon,
  PanelLeftClose,
  Sun,
  Timer,
} from 'lucide-react';
import { DARK_THEME, FONTS, RADII, VeyroTheme, u } from '../theme';

interface StudioBackdropProps {
  theme?: VeyroTheme;
  glowX?: number;
  glowY?: number;
  glowColor?: string;
  glowOpacity?: number;
  chapter?: string;
}

export const StudioBackdrop: React.FC<StudioBackdropProps> = ({
  theme = DARK_THEME,
  glowX = 50,
  glowY = 40,
  glowColor = theme.accentAmber,
  glowOpacity = 0.09,
  chapter,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        overflow: 'hidden',
      }}
    >
      {/* Editorial Dot Grid (24px logical -> 48px at 4K) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${theme.dotColor} ${u(1.1)}px, transparent ${u(1.1)}px)`,
          backgroundSize: `${u(24)}px ${u(24)}px`,
        }}
      />

      {/* Sculpted radial studio key light */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, ${glowColor}${Math.round(
            glowOpacity * 255
          )
            .toString(16)
            .padStart(2, '0')} 0%, transparent 58%)`,
        }}
      />

      {/* Top editorial metadata strip */}
      {chapter && (
        <div
          style={{
            position: 'absolute',
            top: u(40),
            left: u(64),
            right: u(64),
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONTS.sans,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: u(10),
              color: theme.textSecondary,
              fontSize: u(13),
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
            }}
          >
            <span style={{ color: theme.accentAmber, fontSize: u(15) }}>✦</span>
            <span>VEYRO</span>
            <span style={{ color: theme.textDim }}>·</span>
            <span style={{ color: theme.textMuted }}>FOCUSFLOW STUDIO</span>
          </div>

          <div
            style={{
              fontSize: u(12),
              fontWeight: 600,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: theme.textMuted,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {chapter}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export type NavId =
  | 'dashboard'
  | 'tasks'
  | 'subjects'
  | 'timer'
  | 'calendar'
  | 'insights'
  | 'history';

const NAV_ITEMS: { id: NavId; label: string; Icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', Icon: CheckSquare },
  { id: 'subjects', label: 'Subjects', Icon: BookOpen },
  { id: 'timer', label: 'Focus Timer', Icon: Timer },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'insights', label: 'Insights', Icon: ChartNoAxesCombined },
  { id: 'history', label: 'History', Icon: History },
];

interface VeyroAppFrameProps {
  theme: VeyroTheme;
  activeNav: NavId;
  collapseProgress?: number; // 0 = expanded (220), 1 = collapsed (68)
  width?: number;
  height?: number;
  children: React.ReactNode;
}

export const VeyroAppFrame: React.FC<VeyroAppFrameProps> = ({
  theme,
  activeNav,
  collapseProgress = 0,
  width = u(1560),
  height = u(860),
  children,
}) => {
  const sidebarWidth = u(220 - collapseProgress * (220 - 72));
  const labelOpacity = Math.max(0, 1 - collapseProgress * 1.8);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: RADII.panel,
        backgroundColor: theme.bg,
        border: `${u(1.2)}px solid ${theme.borderStrong}`,
        boxShadow: theme.shadowCard,
        display: 'flex',
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      {/* Persistent Editorial Sidebar */}
      <div
        style={{
          width: sidebarWidth,
          flexShrink: 0,
          backgroundColor: theme.bgSubtle,
          borderRight: `${u(1)}px solid ${theme.border}`,
          padding: `${u(22)}px ${u(14)}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
      >
        <div>
          {/* Top Brand + Collapse */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapseProgress > 0.6 ? 'center' : 'space-between',
              padding: `0 ${u(8)}px ${u(22)}px`,
              borderBottom: `${u(1)}px solid ${theme.borderSubtle}`,
              marginBottom: u(16),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: u(10) }}>
              <span
                style={{
                  color: theme.accentAmber,
                  fontSize: u(18),
                  lineHeight: 1,
                }}
              >
                ✦
              </span>
              {labelOpacity > 0.05 && (
                <span
                  style={{
                    color: theme.textPrimary,
                    fontSize: u(14),
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    opacity: labelOpacity,
                    whiteSpace: 'nowrap',
                  }}
                >
                  VEYRO
                </span>
              )}
            </div>
            {labelOpacity > 0.25 && (
              <PanelLeftClose
                size={u(15)}
                color={theme.textMuted}
                strokeWidth={1.75}
                style={{ opacity: labelOpacity }}
              />
            )}
          </div>

          {/* Nav Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: u(4) }}>
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = id === activeNav;
              return (
                <div
                  key={id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapseProgress > 0.6 ? 'center' : 'flex-start',
                    gap: u(11),
                    padding: `${u(10)}px ${u(12)}px`,
                    borderRadius: RADII.btn,
                    backgroundColor: isActive ? theme.surfaceRaised : 'transparent',
                    border: isActive
                      ? `${u(1)}px solid ${theme.border}`
                      : `${u(1)}px solid transparent`,
                    color: isActive ? theme.textPrimary : theme.textSecondary,
                    position: 'relative',
                  }}
                >
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: u(9),
                        bottom: u(9),
                        width: u(2.5),
                        borderRadius: u(2),
                        backgroundColor: theme.accentAmber,
                      }}
                    />
                  )}
                  <Icon size={u(16)} strokeWidth={isActive ? 2.1 : 1.7} />
                  {labelOpacity > 0.05 && (
                    <span
                      style={{
                        fontSize: u(13),
                        fontWeight: isActive ? 600 : 500,
                        opacity: labelOpacity,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Theme Toggle & Account */}
        <div
          style={{
            borderTop: `${u(1)}px solid ${theme.borderSubtle}`,
            paddingTop: u(14),
            display: 'flex',
            flexDirection: 'column',
            gap: u(10),
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapseProgress > 0.6 ? 'center' : 'space-between',
              padding: `${u(8)}px ${u(10)}px`,
              borderRadius: RADII.btn,
              backgroundColor: theme.surface,
              border: `${u(1)}px solid ${theme.border}`,
              color: theme.textSecondary,
              fontSize: u(12),
              fontWeight: 500,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: u(8) }}>
              {theme.mode === 'dark' ? (
                <Moon size={u(14)} color={theme.accentAmber} />
              ) : (
                <Sun size={u(14)} color={theme.accentAmber} />
              )}
              {labelOpacity > 0.05 && (
                <span style={{ opacity: labelOpacity, whiteSpace: 'nowrap' }}>
                  {theme.mode === 'dark' ? 'Dark Mode' : 'Light Paper'}
                </span>
              )}
            </div>
            {labelOpacity > 0.2 && (
              <div
                style={{
                  width: u(26),
                  height: u(14),
                  borderRadius: u(99),
                  backgroundColor:
                    theme.mode === 'dark' ? theme.surfaceRaised : theme.accentAmber,
                  padding: u(2),
                  display: 'flex',
                  justifyContent: theme.mode === 'dark' ? 'flex-start' : 'flex-end',
                  opacity: labelOpacity,
                }}
              >
                <div
                  style={{
                    width: u(10),
                    height: u(10),
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                  }}
                />
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapseProgress > 0.6 ? 'center' : 'flex-start',
              gap: u(10),
              padding: `${u(6)}px ${u(8)}px`,
            }}
          >
            <div
              style={{
                width: u(28),
                height: u(28),
                borderRadius: '50%',
                backgroundColor: theme.accentOliveSoft,
                border: `${u(1)}px solid ${theme.accentOlive}`,
                color: theme.accentOliveText,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: u(11),
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              AM
            </div>
            {labelOpacity > 0.05 && (
              <div style={{ opacity: labelOpacity, overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: u(12),
                    fontWeight: 600,
                    color: theme.textPrimary,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Aarav Mehta
                </div>
                <div
                  style={{
                    fontSize: u(10.5),
                    color: theme.textMuted,
                    whiteSpace: 'nowrap',
                  }}
                >
                  CS & Systems
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div
        style={{
          flex: 1,
          padding: `${u(30)}px ${u(36)}px`,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {children}
      </div>
    </div>
  );
};
