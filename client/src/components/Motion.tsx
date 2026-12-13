import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <div key={location.pathname} className="animate-page-enter">
      {children}
    </div>
  );
}

export function RevealOnScroll({
  children,
  delayMs = 0,
  className = ''
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '220px 0px 220px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-500 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function SpotlightCard({
  children,
  className = '',
  tilt = false,
  surface = 'light',
  glowColor = 'rgba(91, 79, 233, 0.13)'
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
  surface?: 'light' | 'dark' | 'none';
  glowColor?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transformStyle, setTransformStyle] = useState<string>('');

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.style.setProperty('--glow', glowColor);

    if (tilt) {
      const rx = ((y / rect.height - 0.5) * -7).toFixed(2);
      const ry = ((x / rect.width - 0.5) * 7).toFixed(2);
      setTransformStyle(`perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`);
    }
  };

  const handleMouseLeave = () => {
    if (tilt) setTransformStyle('');
  };

  const baseSurface =
    surface === 'dark' ? 'obsidian-stage' : surface === 'none' ? '' : 'card-surface';

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transformStyle || undefined,
        transition: transformStyle ? 'transform 120ms ease-out' : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
      }}
      className={`${baseSurface} spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 850
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<number>(value);
  const hasAnimatedRef = useRef<boolean>(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    const startAnim = () => {
      if (hasAnimatedRef.current) {
        setDisplay(value);
        return;
      }
      hasAnimatedRef.current = true;
      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(value * eased);
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          setDisplay(value);
        }
      };
      requestAnimationFrame(step);
    };

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      startAnim();
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startAnim();
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, durationMs]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString();
  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
