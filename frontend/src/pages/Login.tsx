import React, { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { ApiError } from '../types/auth';
import {
  AcousticLens,
  HarmonicWaveform,
  INSTRUMENT_FIELDS,
  VeyroBrandMark,
} from '../components/common/AcousticLens';
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Moon,
  Sun,
} from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldIndex, setFieldIndex] = useState(0);

  const emailInputRef = useRef<HTMLInputElement>(null);
  const { login } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname ||
    '/dashboard';

  const activeField = INSTRUMENT_FIELDS[fieldIndex];

  const handleCycleField = (dir: -1 | 1) => {
    setFieldIndex((prev) => (prev + dir + INSTRUMENT_FIELDS.length) % INSTRUMENT_FIELDS.length);
  };

  React.useEffect(() => {
    if (window.innerWidth >= 1024) {
      emailInputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--design-canvas)',
        color: 'var(--design-ink)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Discreet Corner Brand + Theme Control (No full top navbar) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '22px clamp(20px, 4vw, 52px) 0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <VeyroBrandMark size={22} />
          <span
            style={{
              fontFamily: 'var(--design-font-display)',
              fontSize: '25px',
              lineHeight: 1,
              letterSpacing: 'var(--design-display-tracking)',
              color: 'var(--design-ink)',
            }}
          >
            Veyro
          </span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="btn btn-outline"
          style={{ padding: '8px', width: '36px', height: '36px' }}
          aria-label={resolvedTheme === 'dark' ? 'Switch to Bone light theme' : 'Switch to Clay dark theme'}
          title={resolvedTheme === 'dark' ? 'Bone Light' : 'Obsidian Clay'}
        >
          {resolvedTheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>

      {/* ── Main Two-Column Composition: Calibrated Lens + Sign-In Card ── */}
      <main
        className="login-main-grid"
        style={{
          flex: 1,
          width: '100%',
          padding: 'clamp(20px, 3vw, 40px) clamp(20px, 4vw, 52px) clamp(28px, 4vw, 48px)',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.24fr) minmax(320px, 440px)',
          gap: 'clamp(28px, 4vw, 56px)',
          alignItems: 'center',
        }}
      >
        {/* ── Left Instrument Dial + Adjacent Field/Frequency Bar ── */}
        <section
          aria-label="Veyro acoustic focus preview"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '22px',
          }}
        >
          {/* Calibrated Dial with Airy Inner-Fit Display Typography */}
          <AcousticLens
            size="clamp(290px, 38vw, 440px)"
            focusIntensity={activeField.focusDefault}
            fieldIndex={fieldIndex}
            showDegreeLabels
          >
            <h1
              style={{
                margin: 0,
                padding: '0 14px',
                color: 'var(--design-ink)',
                textAlign: 'center',
                lineHeight: 1.06,
                fontSize: 'calc(clamp(20px, 2.35vw, 33px) * var(--design-display-scale))',
                letterSpacing: 'var(--design-display-tracking)',
                fontSynthesisWeight: 'none',
              }}
            >
              <span style={{ display: 'block' }}>
                <span style={{ fontFamily: 'var(--design-font-display)', fontWeight: 400 }}>
                  Clarity
                </span>{' '}
                <span style={{ fontFamily: 'var(--design-font-sans)', fontWeight: 400, letterSpacing: '-0.025em' }}>
                  shaped
                </span>
              </span>
              <span style={{ display: 'block', marginTop: '3px' }}>
                <span style={{ fontFamily: 'var(--design-font-sans)', fontWeight: 400, letterSpacing: '-0.025em' }}>
                  by
                </span>{' '}
                <em style={{ fontFamily: 'var(--design-font-italic)', fontStyle: 'italic', fontWeight: 400 }}>
                  focus &amp; rhythm.
                </em>
              </span>
            </h1>
          </AcousticLens>

          {/* Compact Field & Frequency Instrument Strip Right Next to Dial */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              flexWrap: 'wrap',
              padding: '8px 16px',
              borderRadius: 'var(--design-control-radius)',
              border: '1px solid var(--design-border)',
              backgroundColor: 'var(--design-card-bg)',
            }}
          >
            <button
              type="button"
              onClick={() => handleCycleField(1)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--design-font-mono)',
                fontSize: '11.5px',
                color: 'var(--design-ink)',
                whiteSpace: 'nowrap',
              }}
              title="Click to cycle focus field"
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--design-accent)',
                }}
              />
              <span>{activeField.name}</span>
              <span style={{ color: 'var(--design-ink-muted)' }}>·</span>
              <span style={{ color: 'var(--design-ink-muted)' }}>{activeField.frequencyLabel}</span>
            </button>

            <div style={{ width: '88px', flexShrink: 0 }}>
              <HarmonicWaveform
                width={88}
                height={24}
                cycles={activeField.waveCycles}
                amplitude={activeField.focusDefault / 100}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                className="font-mono"
                style={{
                  fontSize: '11px',
                  color: 'var(--design-ink-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                0{fieldIndex + 1} / 0{INSTRUMENT_FIELDS.length}
              </span>
              <button
                type="button"
                onClick={() => handleCycleField(-1)}
                className="btn btn-outline"
                aria-label="Previous field"
                style={{ width: '28px', height: '28px', padding: 0 }}
              >
                <ChevronLeft size={13} />
              </button>
              <button
                type="button"
                onClick={() => handleCycleField(1)}
                className="btn btn-outline"
                aria-label="Next field"
                style={{ width: '28px', height: '28px', padding: 0 }}
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </section>

        {/* ── Right Hairline Sign-In Card ── */}
        <section
          aria-label="Account sign in"
          className="hairline-panel"
          style={{
            padding: 'clamp(28px, 3.5vw, 40px)',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
            }}
          >
            <span className="text-meta">01 / STUDIO ACCESS</span>
            <span style={{ color: 'var(--design-ink)' }}>
              <VeyroBrandMark size={17} />
            </span>
          </div>

          <div style={{ marginBottom: '28px' }}>
            <h2
              className="title-section"
              style={{
                fontSize: 'calc(36px * var(--design-display-scale))',
                marginBottom: '8px',
              }}
            >
              Sign in to Veyro
            </h2>
            <p
              style={{
                fontSize: '14px',
                color: 'var(--design-ink-muted)',
                lineHeight: 1.5,
              }}
            >
              Enter your credentials to resume your workspace.
            </p>
          </div>

          {error && (
            <div className="alert-banner alert-danger" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="email">
                Email address
              </label>
              <input
                ref={emailInputRef}
                id="email"
                type="email"
                className="form-input"
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: '46px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    color: 'var(--design-ink-muted)',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ width: '100%', padding: '13px 22px', fontSize: '14.5px', marginTop: '6px' }}
            >
              {isSubmitting ? (
                <>
                  <div
                    style={{
                      width: '15px',
                      height: '15px',
                      border: '2px solid rgba(255,255,255,0.35)',
                      borderTopColor: 'var(--design-accent-ink)',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div
            style={{
              marginTop: '28px',
              paddingTop: '20px',
              borderTop: '1px solid var(--design-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
              fontSize: '13.5px',
              color: 'var(--design-ink-muted)',
            }}
          >
            <span>New to Veyro?</span>
            <Link
              to="/register"
              style={{
                fontWeight: 500,
                color: 'var(--design-accent)',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              Create account
            </Link>
          </div>
        </section>
      </main>

      <style>{`
        @media (max-width: 1024px) {
          .login-main-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
