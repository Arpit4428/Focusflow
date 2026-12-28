import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { MiniFocusTimer } from '../focus/MiniFocusTimer';
import { VeyroBrandMark } from '../common/AcousticLens';
import { SunMoonSwitch } from '../common/SunMoonSwitch';
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  Timer,
  CalendarDays,
  ChartNoAxesCombined,
  History,
  Sun,
  Moon,
  Monitor,
  LogOut,
  PanelLeftClose,
  PanelLeft,
  Menu,
  X,
} from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('veyro_sidebar_collapsed') === 'true';
  });

  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('veyro_sidebar_collapsed', String(next));
      return next;
    });
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tasks', label: 'Tasks', icon: CheckSquare },
    { to: '/subjects', label: 'Subjects', icon: BookOpen },
    { to: '/focus', label: 'Focus Timer', icon: Timer },
    { to: '/calendar', label: 'Calendar', icon: CalendarDays },
    { to: '/insights', label: 'Insights', icon: ChartNoAxesCombined },
    { to: '/history', label: 'History', icon: History },
  ];

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const currentThemeIcon = () => {
    if (theme === 'system') {
      return <Monitor size={15} strokeWidth={1.8} />;
    }
    return resolvedTheme === 'dark' ? (
      <Moon size={15} strokeWidth={1.8} />
    ) : (
      <Sun size={15} strokeWidth={1.8} />
    );
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        backgroundColor: 'var(--design-canvas)',
        color: 'var(--design-ink)',
      }}
    >
      {/* ── Mobile Header (<= 860px) ── */}
      <div className="mobile-header">
        <NavLink
          to="/dashboard"
          style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}
        >
          <VeyroBrandMark size={20} variant="star" />
          <span
            style={{
              fontFamily: 'var(--design-font-display)',
              fontSize: '22px',
              lineHeight: 1,
              letterSpacing: 'var(--design-display-tracking)',
              color: 'var(--design-ink)',
            }}
          >
            Veyro
          </span>
        </NavLink>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <SunMoonSwitch
            size="compact"
            mode={resolvedTheme}
            onChange={(nextMode) => setTheme(nextMode)}
          />

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation drawer"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--design-control-radius)',
              border: '1px solid var(--design-border)',
              backgroundColor: 'var(--design-surface)',
              color: 'var(--design-ink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Persistent Sidebar ── */}
      <aside
        className={`app-sidebar ${collapsed ? 'is-collapsed' : 'is-expanded'} ${mobileOpen ? 'is-mobile-open' : ''}`}
        aria-label="Primary navigation"
      >
        {/* Top Identity */}
        <div
          style={{
            height: '68px',
            padding: collapsed ? '0 12px' : '0 18px 0 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            borderBottom: '1px solid var(--design-border)',
            flexShrink: 0,
          }}
        >
          <NavLink
            to="/dashboard"
            title="Veyro Studio"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              overflow: 'hidden',
              color: 'var(--design-ink)',
            }}
          >
            <VeyroBrandMark size={20} variant="star" />
            {!collapsed && (
              <span
                style={{
                  fontFamily: 'var(--design-font-display)',
                  fontSize: '24px',
                  lineHeight: 1,
                  letterSpacing: 'var(--design-display-tracking)',
                  color: 'var(--design-ink)',
                  whiteSpace: 'nowrap',
                }}
              >
                Veyro
              </span>
            )}
          </NavLink>

          <button
            type="button"
            onClick={toggleCollapsed}
            className="sidebar-collapse-btn"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: 'var(--design-control-radius)',
              display: collapsed ? 'none' : 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--design-ink-muted)',
              border: '1px solid transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--design-ink)';
              e.currentTarget.style.backgroundColor = 'var(--design-surface-alt)';
              e.currentTarget.style.borderColor = 'var(--design-border)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--design-ink-muted)';
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            <PanelLeftClose size={15} strokeWidth={1.8} />
          </button>
        </div>

        {collapsed && (
          <div
            className="sidebar-expand-row"
            style={{
              padding: '10px 0',
              display: 'flex',
              justifyContent: 'center',
              borderBottom: '1px solid var(--design-border)',
            }}
          >
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: 'var(--design-control-radius)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--design-ink-muted)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--design-ink)';
                e.currentTarget.style.backgroundColor = 'var(--design-surface-alt)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--design-ink-muted)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <PanelLeft size={16} strokeWidth={1.8} />
            </button>
          </div>
        )}

        {/* Nav Links */}
        <nav
          style={{
            flex: 1,
            padding: collapsed ? '16px 10px' : '18px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            overflowY: 'auto',
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: collapsed ? '0' : '12px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: collapsed ? '10px 0' : '10px 16px',
                  borderRadius: 'var(--design-control-radius)',
                  fontFamily: 'var(--design-font-sans)',
                  fontSize: '13.5px',
                  fontWeight: 500,
                  color: isActive ? 'var(--design-accent-ink)' : 'var(--design-ink-muted)',
                  backgroundColor: isActive ? 'var(--design-accent)' : 'transparent',
                  border: isActive ? '1px solid var(--design-accent)' : '1px solid transparent',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  transition: 'all var(--design-duration) var(--design-ease)',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--design-ink)';
                    e.currentTarget.style.backgroundColor = 'var(--design-surface-alt)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--design-ink-muted)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <Icon
                  size={16}
                  strokeWidth={isActive ? 2 : 1.75}
                  style={{ flexShrink: 0 }}
                />

                {!collapsed && (
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.label}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Controls */}
        <div
          style={{
            padding: collapsed ? '12px 10px' : '14px 14px',
            borderTop: '1px solid var(--design-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            flexShrink: 0,
            backgroundColor: 'var(--design-surface)',
          }}
        >
          {!collapsed ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px',
                borderRadius: 'var(--design-control-radius)',
                backgroundColor: 'var(--design-surface-alt)',
                border: '1px solid var(--design-border)',
              }}
              title={`Current theme: ${theme} (${resolvedTheme})`}
            >
              {(['light', 'system', 'dark'] as const).map((opt) => {
                const active = theme === opt;
                const IconComp = opt === 'light' ? Sun : opt === 'system' ? Monitor : Moon;
                const label = opt === 'light' ? 'Bone' : opt === 'system' ? 'Auto' : 'Clay';
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setTheme(opt)}
                    aria-label={`${label} theme`}
                    style={{
                      flex: 1,
                      height: '28px',
                      borderRadius: 'var(--design-control-radius)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: active ? 'var(--design-accent-ink)' : 'var(--design-ink-muted)',
                      backgroundColor: active ? 'var(--design-accent)' : 'transparent',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    <IconComp size={12} strokeWidth={2} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={cycleTheme}
                title={`Theme: ${theme} (Click to change)`}
                aria-label="Cycle theme"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--design-control-radius)',
                  backgroundColor: 'var(--design-surface-alt)',
                  border: '1px solid var(--design-border)',
                  color: 'var(--design-ink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {currentThemeIcon()}
              </button>
            </div>
          )}

          {/* User Chip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'space-between',
              padding: collapsed ? '6px 0' : '6px 10px',
              borderRadius: 'var(--design-control-radius)',
              backgroundColor: 'var(--design-canvas)',
              border: '1px solid var(--design-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', overflow: 'hidden' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--design-ink)',
                  color: 'var(--design-surface)',
                  fontFamily: 'var(--design-font-mono)',
                  fontSize: '11px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {user?.name?.charAt(0).toUpperCase() || 'S'}
              </div>

              {!collapsed && (
                <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <span
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 500,
                      color: 'var(--design-ink)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {user?.name || 'Student'}
                  </span>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontFamily: 'var(--design-font-mono)',
                      color: 'var(--design-ink-muted)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {user?.email || 'Signed in'}
                  </span>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: 'var(--design-control-radius)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--design-ink-muted)',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--design-accent)';
                  e.currentTarget.style.backgroundColor = 'var(--design-surface-alt)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--design-ink-muted)';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <LogOut size={14} strokeWidth={1.8} />
              </button>
            )}
          </div>

          {collapsed && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
                style={{
                  width: '36px',
                  height: '30px',
                  borderRadius: 'var(--design-control-radius)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--design-ink-muted)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--design-accent)';
                  e.currentTarget.style.backgroundColor = 'var(--design-surface-alt)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--design-ink-muted)';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <LogOut size={14} strokeWidth={1.8} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main Responsive Content Area (Full-Bleed Edge-to-Edge Inside Container) ── */}
      <div className={`app-main-wrapper ${collapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
        <div className="desktop-top-switch-bar">
          <SunMoonSwitch
            mode={resolvedTheme}
            onChange={(nextMode) => setTheme(nextMode)}
          />
        </div>
        <main
          style={{
            width: '100%',
            padding: 'clamp(10px, 1.4vw, 16px) clamp(20px, 3.5vw, 48px) 84px',
          }}
        >
          {children}
        </main>
      </div>

      <MiniFocusTimer />

      <style>{`
        .app-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          z-index: 100;
          background-color: var(--design-surface);
          border-right: 1px solid var(--design-border);
          display: flex;
          flex-direction: column;
          transition: width var(--design-duration) var(--design-ease), transform var(--design-duration) var(--design-ease);
        }

        .app-sidebar.is-expanded {
          width: 244px;
        }

        .app-sidebar.is-collapsed {
          width: 72px;
        }

        .app-main-wrapper {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
          transition: margin-left var(--design-duration) var(--design-ease);
        }

        .app-main-wrapper.sidebar-expanded {
          margin-left: 244px;
        }

        .app-main-wrapper.sidebar-collapsed {
          margin-left: 72px;
        }

        .desktop-top-switch-bar {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 18px clamp(20px, 3.5vw, 48px) 0;
        }

        .mobile-header,
        .mobile-backdrop {
          display: none;
        }

        @media (max-width: 860px) {
          .desktop-top-switch-bar {
            display: none;
          }
          .mobile-header {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 60px;
            background-color: var(--design-surface);
            border-bottom: 1px solid var(--design-border);
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 18px;
            z-index: 110;
          }

          .app-sidebar {
            width: 268px !important;
            transform: translateX(-100%);
            z-index: 200;
          }

          .app-sidebar.is-mobile-open {
            transform: translateX(0);
          }

          .sidebar-collapse-btn,
          .sidebar-expand-row {
            display: none !important;
          }

          .mobile-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background-color: rgba(30, 23, 19, 0.36);
            backdrop-filter: blur(3px);
            z-index: 150;
          }

          .app-main-wrapper.sidebar-expanded,
          .app-main-wrapper.sidebar-collapsed {
            margin-left: 0 !important;
            padding-top: 60px;
          }

          .app-main-wrapper main {
            padding: 24px 16px 76px !important;
          }
        }
      `}</style>
    </div>
  );
};
