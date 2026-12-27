import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldIndex, setFieldIndex] = useState(1);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const { register } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const activeField = INSTRUMENT_FIELDS[fieldIndex];

  const handleCycleField = (dir: -1 | 1) => {
    setFieldIndex((prev) => (prev + dir + INSTRUMENT_FIELDS.length) % INSTRUMENT_FIELDS.length);
  };

  React.useEffect(() => {
    if (window.innerWidth >= 1024) {
      nameInputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.validationErrors) {
        const firstError = Object.values(apiErr.validationErrors)[0];
        setError(firstError);
      } else {
        setError(apiErr.message || 'Registration failed. Please try again.');
      }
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
        >
          {resolvedTheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>

      {/* ── Main Layout: Calibrated Lens + Registration Card ── */}
      <main
        className="register-main-grid"
        style={{
          flex: 1,
          width: '100%',
          padding: 'clamp(20px, 3vw, 40px) clamp(20px, 4vw, 52px) clamp(28px, 4vw, 48px)',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.2fr) minmax(320px, 460px)',
          gap: 'clamp(28px, 4vw, 56px)',
          alignItems: 'center',
        }}
      >
        <section
          aria-label="Veyro optical focus showcase"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '22px',
          }}
        >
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
                  Begin
                </span>{' '}
                <span style={{ fontFamily: 'var(--design-font-sans)', fontWeight: 400, letterSpacing: '-0.025em' }}>
                  your
                </span>
              </span>
              <span style={{ display: 'block', marginTop: '3px' }}>
                <em style={{ fontFamily: 'var(--design-font-italic)', fontStyle: 'italic', fontWeight: 400 }}>
                  study rhythm.
                </em>
              </span>
            </h1>
          </AcousticLens>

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
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--design-accent)' }} />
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
              <span className="font-mono" style={{ fontSize: '11px', color: 'var(--design-ink-muted)', whiteSpace: 'nowrap' }}>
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

        {/* ── Right Hairline Create Account Panel ── */}
        <section
          aria-label="Create account"
          className="hairline-panel"
          style={{
            padding: 'clamp(28px, 3.5vw, 38px)',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <span className="text-meta">02 / NEW PROFILE</span>
            <VeyroBrandMark size={17} />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h2
              className="title-section"
              style={{ fontSize: 'calc(34px * var(--design-display-scale))', marginBottom: '6px' }}
            >
              Create Account
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--design-ink-muted)', lineHeight: 1.5 }}>
              Set up your student profile to start tracking with Veyro.
            </p>
          </div>

          {error && (
            <div className="alert-banner alert-danger" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="name">Full Name</label>
              <input
                ref={nameInputRef}
                id="name"
                type="text"
                className="form-input"
                placeholder="Alex Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="register-password-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="password">Password (6+ chars)</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      color: 'var(--design-ink-muted)',
                      padding: '3px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="confirmPassword">Confirm</label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div
            style={{
              marginTop: '24px',
              paddingTop: '18px',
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
            <span>Already have an account?</span>
            <Link
              to="/login"
              style={{
                fontWeight: 500,
                color: 'var(--design-accent)',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              Sign in
            </Link>
          </div>
        </section>
      </main>

      <style>{`
        @media (max-width: 1024px) {
          .register-main-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 560px) {
          .register-password-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
