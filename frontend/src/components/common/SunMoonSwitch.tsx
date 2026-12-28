import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export type SunMoonMode = 'light' | 'dark';

export interface SunMoonSwitchProps {
  mode: SunMoonMode;
  onChange: (nextMode: SunMoonMode) => void;
  size?: 'default' | 'compact';
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

const SPRING_STIFFNESS = 260;
const SPRING_DAMPING = 25;
const SETTLE_EPSILON = 0.0012;
const DRAG_THRESHOLD_PX = 4;

const METRICS = {
  // Border is 1px per side inside box-sizing: border-box, so innerTrack = size - 2.
  // Vertical centering: innerPad * 2 + knob === height - 2.
  // Travel: (width - 2) - innerPad * 2 - knob.
  default: { width: 78, height: 38, innerPad: 3, knob: 30 },
  compact: { width: 66, height: 34, innerPad: 2.5, knob: 27 },
} as const;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const SunMoonSwitch: React.FC<SunMoonSwitchProps> = ({
  mode,
  onChange,
  size = 'default',
  disabled = false,
  ariaLabel,
  className = '',
  style,
}) => {
  const uid = useId().replace(/:/g, '');
  const dims = METRICS[size];
  const travel = dims.width - 2 - dims.innerPad * 2 - dims.knob;

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const trackRef = useRef<HTMLSpanElement | null>(null);
  const cloudsRef = useRef<HTMLSpanElement | null>(null);
  const starsRef = useRef<HTMLSpanElement | null>(null);
  const skyDayRef = useRef<HTMLSpanElement | null>(null);
  const skyNightRef = useRef<HTMLSpanElement | null>(null);
  const knobCarrierRef = useRef<HTMLSpanElement | null>(null);
  const raysRef = useRef<HTMLSpanElement | null>(null);
  const moonlightRef = useRef<HTMLSpanElement | null>(null);
  const sunFaceRef = useRef<HTMLSpanElement | null>(null);
  const moonFaceRef = useRef<HTMLSpanElement | null>(null);

  // Continuous physics state stored in refs for jump-free interruption
  const initialP = mode === 'dark' ? 1 : 0;
  const progressRef = useRef<number>(initialP);
  const velocityRef = useRef<number>(0);
  const targetRef = useRef<number>(initialP);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Drag / pointer interaction refs
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragStartProgressRef = useRef<number>(initialP);
  const dragMovedRef = useRef<boolean>(false);
  const lastPointerXRef = useRef<number>(0);
  const lastPointerTimeRef = useRef<number>(0);
  const dragVelocityRef = useRef<number>(0);
  const ignoreClickRef = useRef<boolean>(false);
  const ignoreClickTimerRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  const onChangeRef = useRef(onChange);
  const modeRef = useRef(mode);
  const reducedMotionRef = useRef<boolean>(getPrefersReducedMotion());

  const [inViewport, setInViewport] = useState<boolean>(true);
  const [pageVisible, setPageVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    getPrefersReducedMotion()
  );
  const [isDragging, setIsDragging] = useState<boolean>(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  // Apply instantaneous frame values directly to compositor-friendly styles
  const applyVisualFrame = useCallback(
    (pRaw: number) => {
      const p = Math.max(-0.04, Math.min(1.04, pRaw));
      const pc = clamp01(p);
      const dayOpacity = 1 - pc;
      const nightOpacity = pc;
      const knobX = p * travel;

      const btn = buttonRef.current;
      if (btn) {
        btn.style.setProperty('--sm-p', pc.toFixed(4));
      }

      if (skyDayRef.current) {
        skyDayRef.current.style.opacity = dayOpacity.toFixed(4);
      }
      if (skyNightRef.current) {
        skyNightRef.current.style.opacity = nightOpacity.toFixed(4);
      }
      if (cloudsRef.current) {
        const cloudFade = clamp01(1 - pc * 1.25);
        cloudsRef.current.style.opacity = cloudFade.toFixed(4);
        cloudsRef.current.style.transform = `translate3d(${(pc * 10).toFixed(2)}px, ${(pc * 9).toFixed(2)}px, 0) scale(${(1 - pc * 0.1).toFixed(3)})`;
      }
      if (starsRef.current) {
        const starFade = clamp01((pc - 0.18) / 0.82);
        starsRef.current.style.opacity = starFade.toFixed(4);
        starsRef.current.style.transform = `translate3d(${((1 - pc) * -6).toFixed(2)}px, ${((1 - pc) * -8).toFixed(2)}px, 0) scale(${(0.84 + pc * 0.16).toFixed(3)})`;
      }
      if (knobCarrierRef.current) {
        const pressScale = isDraggingRef.current ? 1.06 : 1;
        knobCarrierRef.current.style.transform = `translate3d(${knobX.toFixed(2)}px, 0, 0) scale(${pressScale})`;
      }
      if (raysRef.current) {
        const rayOpacity = clamp01(1 - pc * 1.45);
        raysRef.current.style.opacity = rayOpacity.toFixed(4);
        raysRef.current.style.transform = `scale(${(0.62 + dayOpacity * 0.38).toFixed(3)}) rotate(${(pc * 48).toFixed(1)}deg)`;
      }
      if (moonlightRef.current) {
        const glowOpacity = clamp01((pc - 0.1) / 0.9);
        moonlightRef.current.style.opacity = glowOpacity.toFixed(4);
        moonlightRef.current.style.transform = `scale(${(0.76 + pc * 0.24).toFixed(3)})`;
      }
      if (sunFaceRef.current) {
        sunFaceRef.current.style.opacity = clamp01(1 - pc * 1.12).toFixed(4);
        sunFaceRef.current.style.transform = `rotate(${(pc * 40).toFixed(1)}deg) scale(${(1 - pc * 0.14).toFixed(3)})`;
      }
      if (moonFaceRef.current) {
        moonFaceRef.current.style.opacity = clamp01((pc - 0.08) / 0.92).toFixed(4);
        moonFaceRef.current.style.transform = `rotate(${((1 - pc) * -42).toFixed(1)}deg) scale(${(0.86 + pc * 0.14).toFixed(3)})`;
      }
    },
    [travel]
  );

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = 0;
  }, []);

  const startSpring = useCallback(() => {
    if (reducedMotionRef.current) {
      stopRaf();
      progressRef.current = targetRef.current;
      velocityRef.current = 0;
      applyVisualFrame(targetRef.current);
      return;
    }

    if (rafRef.current !== null) {
      // Already running — updating targetRef lets it redirect seamlessly without jump
      return;
    }

    const step = (now: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = now;
      }
      const rawDt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.032);

      const x = progressRef.current;
      const v = velocityRef.current;
      const target = targetRef.current;

      // Damped harmonic spring step
      const force = SPRING_STIFFNESS * (target - x);
      const drag = SPRING_DAMPING * v;
      const accel = force - drag;

      const nextV = v + accel * dt;
      const nextX = x + nextV * dt;

      if (
        Math.abs(target - nextX) < SETTLE_EPSILON &&
        Math.abs(nextV) < SETTLE_EPSILON
      ) {
        progressRef.current = target;
        velocityRef.current = 0;
        applyVisualFrame(target);
        rafRef.current = null;
        lastTimeRef.current = 0;
        return;
      }

      progressRef.current = nextX;
      velocityRef.current = nextV;
      applyVisualFrame(nextX);
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [applyVisualFrame, stopRaf]);

  // Synchronize whenever controlled `mode` prop changes externally (e.g., sidebar/OS change)
  useEffect(() => {
    const nextTarget = mode === 'dark' ? 1 : 0;
    targetRef.current = nextTarget;
    if (activePointerIdRef.current !== null && isDraggingRef.current) {
      return;
    }
    if (Math.abs(progressRef.current - nextTarget) < SETTLE_EPSILON) {
      progressRef.current = nextTarget;
      velocityRef.current = 0;
      applyVisualFrame(nextTarget);
      return;
    }
    startSpring();
  }, [mode, applyVisualFrame, startSpring]);

  // Ensure exact initial placement & re-apply if size changes
  useEffect(() => {
    applyVisualFrame(progressRef.current);
  }, [size, applyVisualFrame]);

  // Listen to prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        stopRaf();
        progressRef.current = targetRef.current;
        velocityRef.current = 0;
        applyVisualFrame(targetRef.current);
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [applyVisualFrame, stopRaf]);

  // Stop idle loops outside the viewport using IntersectionObserver
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Stop idle loops when browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Cleanup active animation frame & pending timers on unmount
  useEffect(() => {
    return () => {
      stopRaf();
      if (ignoreClickTimerRef.current !== null) {
        window.clearTimeout(ignoreClickTimerRef.current);
        ignoreClickTimerRef.current = null;
      }
    };
  }, [stopRaf]);

  const commitMode = useCallback(
    (nextMode: SunMoonMode, initialVelocity = 0) => {
      const nextTarget = nextMode === 'dark' ? 1 : 0;
      targetRef.current = nextTarget;
      if (initialVelocity !== 0) {
        velocityRef.current = initialVelocity;
      }
      startSpring();
      if (nextMode !== modeRef.current) {
        onChangeRef.current(nextMode);
      }
    },
    [startSpring]
  );

  const handleToggle = useCallback(() => {
    if (disabled) return;
    // Flip against current target so repeated rapid inputs always reverse cleanly
    const nextMode: SunMoonMode = targetRef.current >= 0.5 ? 'light' : 'dark';
    commitMode(nextMode);
  }, [commitMode, disabled]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointerIdRef.current = e.pointerId;
    dragStartXRef.current = e.clientX;
    dragStartProgressRef.current = progressRef.current;
    dragMovedRef.current = false;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    dragVelocityRef.current = 0;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Non-critical if browser rejects pointer capture
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || activePointerIdRef.current !== e.pointerId) return;

    const dx = e.clientX - dragStartXRef.current;
    if (!dragMovedRef.current && Math.abs(dx) >= DRAG_THRESHOLD_PX) {
      dragMovedRef.current = true;
      isDraggingRef.current = true;
      setIsDragging(true);
      stopRaf();
    }

    if (dragMovedRef.current) {
      const now = performance.now();
      const dt = Math.max(0.004, (now - lastPointerTimeRef.current) / 1000);
      const stepDx = e.clientX - lastPointerXRef.current;
      dragVelocityRef.current = Math.max(-8, Math.min(8, stepDx / travel / dt));
      lastPointerXRef.current = e.clientX;
      lastPointerTimeRef.current = now;

      const nextP = clamp01(dragStartProgressRef.current + dx / travel);
      progressRef.current = nextP;
      velocityRef.current = dragVelocityRef.current;
      applyVisualFrame(nextP);
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    if (activePointerIdRef.current !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    const wasDrag = dragMovedRef.current;
    const flickVel = dragVelocityRef.current;
    activePointerIdRef.current = null;
    dragMovedRef.current = false;
    isDraggingRef.current = false;
    setIsDragging(false);

    if (cancelled) {
      startSpring();
      return;
    }

    // Suppress the synthetic click that follows pointerup for mouse/touch
    ignoreClickRef.current = true;
    if (ignoreClickTimerRef.current !== null) {
      window.clearTimeout(ignoreClickTimerRef.current);
    }
    ignoreClickTimerRef.current = window.setTimeout(() => {
      ignoreClickRef.current = false;
      ignoreClickTimerRef.current = null;
    }, 50);

    if (wasDrag) {
      let nextMode: SunMoonMode;
      if (Math.abs(flickVel) > 1.35) {
        nextMode = flickVel > 0 ? 'dark' : 'light';
      } else {
        nextMode = progressRef.current >= 0.5 ? 'dark' : 'light';
      }
      commitMode(nextMode, flickVel);
    } else {
      handleToggle();
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (ignoreClickRef.current) {
      ignoreClickRef.current = false;
      return;
    }
    // Keyboard activation (Enter / Space) or assistive tech click
    e.preventDefault();
    handleToggle();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowRight' || e.key === 'End') {
      e.preventDefault();
      commitMode('dark');
    } else if (e.key === 'ArrowLeft' || e.key === 'Home') {
      e.preventDefault();
      commitMode('light');
    }
  };

  const isDark = mode === 'dark';
  const idleActive = inViewport && pageVisible && !reducedMotion;

  return (
    <button
      ref={buttonRef}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={ariaLabel ?? (isDark ? 'Switch to light mode' : 'Switch to dark mode')}
      title={
        isDark
          ? 'Dark mode — Click, drag, or press ArrowLeft for light mode'
          : 'Light mode — Click, drag, or press ArrowRight for dark mode'
      }
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      data-size={size}
      data-mode={mode}
      data-idle-active={idleActive ? 'true' : 'false'}
      data-dragging={isDragging ? 'true' : 'false'}
      className={`sun-moon-switch ${className}`.trim()}
      style={{
        width: `${dims.width}px`,
        height: `${dims.height}px`,
        padding: 0,
        ...style,
      }}
    >
      {/* Recessed Sky Capsule */}
      <span ref={trackRef} className="sm-track" aria-hidden="true">
        {/* Warm Daylight Sky */}
        <span ref={skyDayRef} className="sm-sky-day" />

        {/* Cool Moonlight Night Sky */}
        <span ref={skyNightRef} className="sm-sky-night" />

        {/* Drifting Daylight Clouds */}
        <span ref={cloudsRef} className="sm-clouds">
          <span className="sm-clouds-idle">
            <svg
              viewBox="0 0 42 28"
              width="42"
              height="28"
              style={{ display: 'block', overflow: 'visible' }}
            >
              {/* Distant warm cloud */}
              <path
                d="M17 14h13.5a3.6 3.6 0 0 0 .2-7.2 4.7 4.7 0 0 0-8.8-1.4A3.2 3.2 0 0 0 17 8.4a2.8 2.8 0 0 0 0 5.6Z"
                fill="#FFFFFF"
                fillOpacity="0.68"
              />
              {/* Foreground crisp cloud nestled on right horizon */}
              <path
                d="M13 24.5h19.5a4.4 4.4 0 0 0 .3-8.8 5.6 5.6 0 0 0-10.6-1.7 3.9 3.9 0 0 0-5.4 3.4 3.5 3.5 0 0 0-3.8 7.1Z"
                fill="#FFFFFF"
                fillOpacity="0.94"
              />
            </svg>
          </span>
        </span>

        {/* Cool Moonlight Stars */}
        <span ref={starsRef} className="sm-stars">
          <svg
            viewBox="0 0 46 30"
            width="46"
            height="30"
            style={{ display: 'block', overflow: 'visible' }}
          >
            {/* Primary 4-point star */}
            <path
              className="sm-star-twinkle-a"
              d="M12 5.5L13.1 8.9L16.5 10L13.1 11.1L12 14.5L10.9 11.1L7.5 10L10.9 8.9Z"
              fill="#F6F1E9"
            />
            {/* Secondary delicate sparkle */}
            <path
              className="sm-star-twinkle-b"
              d="M27.5 16L28.25 18.25L30.5 19L28.25 19.75L27.5 22L26.75 19.75L24.5 19L26.75 18.25Z"
              fill="#DDE7F7"
            />
            {/* Crisp starfield pinpoints */}
            <circle className="sm-star-twinkle-c" cx="22" cy="8.5" r="1.25" fill="#F6F1E9" fillOpacity="0.92" />
            <circle className="sm-star-twinkle-a" cx="15" cy="21" r="1.05" fill="#CBD8EE" fillOpacity="0.88" />
            <circle className="sm-star-twinkle-b" cx="32.5" cy="8" r="0.9" fill="#F6F1E9" fillOpacity="0.72" />
            <circle className="sm-star-twinkle-c" cx="6.5" cy="18.5" r="0.8" fill="#DDE7F7" fillOpacity="0.65" />
          </svg>
        </span>

        {/* Sliding Luminous Sphere Assembly */}
        <span
          ref={knobCarrierRef}
          className="sm-knob-carrier"
          style={{
            width: `${dims.knob}px`,
            height: `${dims.knob}px`,
            top: `${dims.innerPad}px`,
            left: `${dims.innerPad}px`,
          }}
        >
          {/* Radiant Golden Sun Rays + Warm Halo */}
          <span ref={raysRef} className="sm-rays">
            <span className="sm-rays-idle">
              <svg viewBox="0 0 64 64" width="64" height="64" style={{ display: 'block' }}>
                <defs>
                  <radialGradient id={`sm-sun-halo-${uid}`} cx="50%" cy="50%" r="50%">
                    <stop offset="30%" stopColor="#F4B042" stopOpacity="0.72" />
                    <stop offset="60%" stopColor="#DF7C32" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#C25934" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="32" cy="32" r="30" fill={`url(#sm-sun-halo-${uid})`} />
                {Array.from({ length: 8 }, (_, idx) => {
                  const deg = idx * 45;
                  return (
                    <line
                      key={deg}
                      x1="32"
                      y1="7"
                      x2="32"
                      y2={idx % 2 === 0 ? '12.5' : '13.5'}
                      stroke={idx % 2 === 0 ? '#D97B22' : '#E9A234'}
                      strokeOpacity={idx % 2 === 0 ? 0.92 : 0.78}
                      strokeWidth={idx % 2 === 0 ? 2 : 1.5}
                      strokeLinecap="round"
                      transform={`rotate(${deg} 32 32)`}
                    />
                  );
                })}
              </svg>
            </span>
          </span>

          {/* Cool Moonlight Halo */}
          <span ref={moonlightRef} className="sm-moonlight" />

          {/* Luminous Sphere (Sun crossfades smoothly into Cratered Moon) */}
          <span className="sm-sphere">
            {/* Radiant Sun Face */}
            <span ref={sunFaceRef} className="sm-sphere-sun" />

            {/* Cratered Moon Face */}
            <span ref={moonFaceRef} className="sm-sphere-moon">
              <svg viewBox="0 0 32 32" width="100%" height="100%" style={{ display: 'block' }}>
                <defs>
                  <radialGradient id={`sm-moon-grad-${uid}`} cx="34%" cy="30%" r="72%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="44%" stopColor="#E6ECF5" />
                    <stop offset="80%" stopColor="#BAC5D8" />
                    <stop offset="100%" stopColor="#8F9CB3" />
                  </radialGradient>
                  <radialGradient id={`sm-crater-shade-${uid}`} cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#8A97AF" stopOpacity="0.62" />
                    <stop offset="72%" stopColor="#A6B3C8" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#EEF2F8" stopOpacity="0.45" />
                  </radialGradient>
                </defs>
                <circle cx="16" cy="16" r="16" fill={`url(#sm-moon-grad-${uid})`} />
                {/* Sculpted recessed craters */}
                <circle cx="11.2" cy="11.4" r="3.7" fill={`url(#sm-crater-shade-${uid})`} />
                <circle cx="11.2" cy="11.4" r="3.7" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="0.6" />
                <circle cx="20.6" cy="19.8" r="2.75" fill={`url(#sm-crater-shade-${uid})`} />
                <circle cx="20.6" cy="19.8" r="2.75" fill="none" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="0.55" />
                <circle cx="19.6" cy="9.4" r="1.65" fill={`url(#sm-crater-shade-${uid})`} />
                <circle cx="10.4" cy="21.4" r="1.4" fill="#9AA7BE" fillOpacity="0.38" />
              </svg>
            </span>
          </span>
        </span>

        {/* Tactile Inner Recessed Rim */}
        <span className="sm-rim" aria-hidden="true" />
      </span>
    </button>
  );
};
