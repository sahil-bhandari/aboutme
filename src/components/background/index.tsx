import React, { memo, useEffect, useRef } from "react";
import "./styles.css";

interface BackgroundProps {
  isDark: boolean;
}

interface Mote {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  thickness: number;
  angle: number;
  phase: number;
  speed: number;
  colorIndex: number;
  alpha: number;
}

const DARK_PASTEL_RGB = [
  [205, 197, 255], // pastel lavender
  [169, 217, 250], // pastel sky
  [163, 228, 201], // pastel mint
  [248, 203, 184]  // pastel peach
];

const LIGHT_PASTEL_RGB = [
  [110, 92, 214],  // soft indigo-lavender
  [52, 134, 194],  // soft sky
  [44, 152, 112],  // soft sage-mint
  [204, 110, 82]   // soft terracotta-peach
];

const Background: React.FC<BackgroundProps> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: width * 0.5,
      y: height * 0.45,
      targetX: width * 0.5,
      targetY: height * 0.45,
      active: false,
      strength: 0
    };

    const motes: Mote[] = [];

    const buildField = () => {
      motes.length = 0;
      // Golden-angle / jittered architectural distribution for organic balance
      const area = width * height;
      const count = Math.min(130, Math.max(48, Math.floor(area / 11500)));
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const cx = width * 0.52;
      const cy = height * 0.48;
      const maxRadius = Math.hypot(width, height) * 0.56;

      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const r = Math.sqrt(t) * maxRadius;
        const theta = i * goldenAngle;

        const jitterX = (Math.sin(i * 12.9898) * 0.5) * 26;
        const jitterY = (Math.cos(i * 78.233) * 0.5) * 26;

        const homeX = cx + Math.cos(theta) * r + jitterX;
        const homeY = cy + Math.sin(theta) * r + jitterY;

        motes.push({
          homeX,
          homeY,
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          length: 4 + (i % 4) * 2.2,
          thickness: 1.25 + (i % 2) * 0.45,
          angle: theta + Math.PI * 0.5,
          phase: i * 0.47,
          speed: 0.00055 + (i % 5) * 0.00014,
          colorIndex: i % 4,
          alpha: 0.28 + (i % 5) * 0.09
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildField();
    };

    resize();

    const palette = isDark ? DARK_PASTEL_RGB : LIGHT_PASTEL_RGB;
    const influenceRadius = Math.min(230, Math.max(150, width * 0.18));

    const render = (now: number, animate: boolean) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Smoothly ease pointer & interaction strength
      pointer.x += (pointer.targetX - pointer.x) * 0.14;
      pointer.y += (pointer.targetY - pointer.y) * 0.14;
      const targetStrength = pointer.active ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.08;

      // Subtle anti-gravity halo ring around cursor
      if (pointer.strength > 0.02) {
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          8,
          pointer.x,
          pointer.y,
          influenceRadius * 0.95
        );
        const haloColor = isDark
          ? `rgba(205, 197, 255, ${(0.075 * pointer.strength).toFixed(3)})`
          : `rgba(110, 92, 214, ${(0.065 * pointer.strength).toFixed(3)})`;
        halo.addColorStop(0, haloColor);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, influenceRadius * 0.95, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const rgb = palette[m.colorIndex];

        if (animate) {
          // Gentle zero-gravity float around home coordinates
          const floatX = Math.sin(now * m.speed + m.phase) * 7;
          const floatY = Math.cos(now * m.speed * 0.85 + m.phase) * 7;
          const targetX = m.homeX + floatX;
          const targetY = m.homeY + floatY;

          // Spring pull back to floating anchor
          m.vx += (targetX - m.x) * 0.045;
          m.vy += (targetY - m.y) * 0.045;

          // Anti-gravity repulsion halo around cursor
          if (pointer.strength > 0.01) {
            const dx = m.x - pointer.x;
            const dy = m.y - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 0.5 && dist < influenceRadius) {
              const force = (1 - dist / influenceRadius) * pointer.strength;
              const push = force * force * 4.4;
              // Radial anti-gravity lift + slight orbital swirl
              m.vx += (dx / dist) * push - (dy / dist) * push * 0.22;
              m.vy += (dy / dist) * push + (dx / dist) * push * 0.22;
            }
          }

          m.vx *= 0.82;
          m.vy *= 0.82;
          m.x += m.vx;
          m.y += m.vy;
        }

        // Orient mote subtly along velocity or orbital tangent
        const speedSq = m.vx * m.vx + m.vy * m.vy;
        const drawAngle =
          speedSq > 0.08
            ? Math.atan2(m.vy, m.vx)
            : m.angle + Math.sin(now * 0.0004 + m.phase) * 0.25;

        const boost = Math.min(0.32, Math.sqrt(speedSq) * 0.08);
        const alpha = Math.min(0.85, m.alpha + boost);

        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(drawAngle);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        const halfLen = m.length * 0.5;
        const r = m.thickness * 0.5;
        ctx.roundRect
          ? ctx.roundRect(-halfLen, -r, m.length, m.thickness, r)
          : ctx.rect(-halfLen, -r, m.length, m.thickness);
        ctx.fill();
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      if (!document.hidden) {
        render(now, true);
      }
      animationId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("mouseleave", onPointerLeave);

    if (prefersReducedMotion) {
      render(0, false);
    } else {
      animationId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (animationId) window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [isDark]);

  return (
    <div
      className={`ambient-backdrop ${isDark ? "is-dark" : "is-light"}`}
      aria-hidden="true"
    >
      {/* Subtle architectural dot-matrix & pastel horizon washes */}
      <div className="ambient-wash ambient-wash-lavender" />
      <div className="ambient-wash ambient-wash-sky" />
      <div className="ambient-wash ambient-wash-peach" />
      <div className="ambient-dot-grid" />

      {/* Delicate orbital arcs inspired by Antigravity spatial geometry */}
      <svg
        className="ambient-orbits"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <g className="orbit-ring orbit-ring-slow">
          <circle cx="620" cy="390" r="240" />
          <circle cx="620" cy="390" r="370" strokeDasharray="4 10" />
        </g>
        <g className="orbit-ring orbit-ring-reverse">
          <circle cx="620" cy="390" r="510" strokeDasharray="2 14" />
        </g>
      </svg>

      {/* Interactive anti-gravity pastel mote field */}
      <canvas ref={canvasRef} className="ambient-canvas" />
    </div>
  );
};

export default memo(Background);
