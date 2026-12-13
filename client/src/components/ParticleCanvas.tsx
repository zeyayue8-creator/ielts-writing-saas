import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

interface AmbientNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  alpha: number;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  alpha: number;
  decay: number;
}

const PALETTE = ['#5B4FE9', '#0D9488', '#1E3A5F', '#7C3AED', '#D97706'];

export function fireSparkleBurst(x?: number, y?: number) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  window.dispatchEvent(new CustomEvent('ielts:sparkle', { detail: { x, y } }));
}

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const location = useLocation();
  const isShowcase =
    location.pathname === '/' ||
    location.pathname === '/auth' ||
    location.pathname === '/activate';
  const showcaseRef = useRef<boolean>(isShowcase);
  showcaseRef.current = isShowcase;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    const bursts: BurstParticle[] = [];
    const nodes: AmbientNode[] = [];

    const makeNode = (w: number, h: number): AmbientNode => {
      const speedScale = showcaseRef.current ? 0.36 : 0.2;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * speedScale * 2,
        vy: (Math.random() - 0.5) * speedScale * 2,
        r: Math.random() * 2 + 1.2,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        alpha: Math.random() * 0.35 + 0.2,
        phase: Math.random() * Math.PI * 2
      };
    };

    const syncPopulation = () => {
      const targetCount = showcaseRef.current
        ? width >= 768
          ? 56
          : 26
        : width >= 768
        ? 24
        : 14;
      while (nodes.length < targetCount) nodes.push(makeNode(width, height));
      if (nodes.length > targetCount) nodes.length = targetCount;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncPopulation();
    };

    resize();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onSparkle = (e: Event) => {
      const detail = (e as CustomEvent<{ x?: number; y?: number }>).detail || {};
      const originX = typeof detail.x === 'number' ? detail.x : width * 0.5;
      const originY = typeof detail.y === 'number' ? detail.y : height * 0.28;
      for (let i = 0; i < 36; i += 1) {
        const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.35;
        const speed = 2.4 + Math.random() * 5.2;
        bursts.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          r: Math.random() * 2.5 + 1.5,
          color: PALETTE[i % PALETTE.length],
          alpha: 0.95,
          decay: 0.015 + Math.random() * 0.012
        });
      }
    };

    let tick = 0;
    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;

      tick += 0.02;
      syncPopulation();
      ctx.clearRect(0, 0, width, height);

      const showcase = showcaseRef.current;
      const opacityMul = showcase ? 1 : 0.45;

      // Update & draw ambient floating particles
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += n.vx + Math.sin(tick + n.phase) * 0.12;
        n.y += n.vy + Math.cos(tick + n.phase) * 0.1;

        if (n.x < -12) n.x = width + 12;
        if (n.x > width + 12) n.x = -12;
        if (n.y < -12) n.y = height + 12;
        if (n.y > height + 12) n.y = -12;

        // Gentle magnetic attraction toward cursor on showcase pages
        if (showcase && pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 18 && dist < 165) {
            n.x += (dx / dist) * 0.45;
            n.y += (dy / dist) * 0.45;
          }
        }

        const pulseAlpha = Math.max(0.08, (n.alpha + Math.sin(tick * 1.6 + n.phase) * 0.08) * opacityMul);

        // Soft outer halo
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 3.1, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.globalAlpha = pulseAlpha * 0.16;
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.globalAlpha = pulseAlpha;
        ctx.fill();
      }

      // Subtle constellation connections on showcase routes
      if (showcase) {
        const maxLinkDist = 130;
        for (let i = 0; i < nodes.length; i += 1) {
          const a = nodes[i];
          for (let j = i + 1; j < nodes.length; j += 1) {
            const b = nodes[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < maxLinkDist) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = '#5B4FE9';
              ctx.globalAlpha = (1 - dist / maxLinkDist) * 0.14;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }

          if (pointer.active) {
            const pDist = Math.hypot(a.x - pointer.x, a.y - pointer.y);
            if (pDist < 155) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = '#0D9488';
              ctx.globalAlpha = (1 - pDist / 155) * 0.25;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      }

      // Draw celebration burst particles
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const p = bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.11;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * 0.22;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('ielts:sparkle', onSparkle);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('ielts:sparkle', onSparkle);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
