import React, { memo, useEffect, useRef } from "react";
import "./styles.css";

interface BackgroundProps {
  isDark: boolean;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  length: number;
  isPill: boolean;
  phase: number;
  speedMul: number;
  colorIndex: number;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  progress: number;
  duration: number;
  alpha: number;
  peakAlpha: number;
  colorIndex: number;
  seed: number;
  waves: number;
}

const DARK_PALETTE = [
  [196, 181, 253], // pastel lavender
  [147, 213, 255], // pastel sky
  [152, 232, 200], // pastel mint
  [251, 198, 224] // pastel rose-peach
];

const LIGHT_PALETTE = [
  [114, 96, 224], // luminous lavender-indigo
  [48, 144, 218], // clear sky blue
  [40, 166, 122], // fresh mint
  [224, 114, 148] // soft pastel rose
];

const drawWaveRing = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  seed: number,
  phase: number,
  wobble: number
) => {
  if (r <= 1) return;
  const steps = 40;
  ctx.beginPath();
  for (let s = 0; s <= steps; s++) {
    const theta = (s / steps) * Math.PI * 2;
    const delta =
      Math.sin(theta * 3 + seed + phase * 4.5) * wobble +
      Math.cos(theta * 5 - seed * 1.3 + phase * 3.1) * (wobble * 0.45);
    const rr = r + delta;
    const wx = cx + Math.cos(theta) * rr;
    const wy = cy + Math.sin(theta) * rr;
    if (s === 0) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.closePath();
};

const Background: React.FC<BackgroundProps> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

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
    const motionScale = prefersReducedMotion ? 0.28 : 1;

    let animationId = 0;
    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 720;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let lastTime = performance.now();

    const pointer = {
      x: width * 0.5,
      y: height * 0.45,
      targetX: width * 0.5,
      targetY: height * 0.45,
      prevX: width * 0.5,
      prevY: height * 0.45,
      vx: 0,
      vy: 0,
      active: false,
      strength: 0
    };

    const particles: FloatingParticle[] = [];
    const ripples: Ripple[] = [];

    const createParticle = (index: number): FloatingParticle => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -(0.35 + Math.random() * 0.65),
      size: 2.1 + (index % 3) * 0.85,
      length: 9 + (index % 4) * 3.5,
      isPill: index % 3 !== 0,
      phase: Math.random() * Math.PI * 2,
      speedMul: 0.75 + (index % 5) * 0.15,
      colorIndex: index % 4,
      alpha: isDarkRef.current
        ? 0.45 + (index % 4) * 0.12
        : 0.48 + (index % 4) * 0.12
    });

    const populate = () => {
      particles.length = 0;
      const area = width * height;
      const count = Math.min(110, Math.max(40, Math.floor(area / 14000)));
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(i));
      }
    };

    const resize = () => {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 720;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      populate();
    };

    resize();

    const drawFluidRibbons = (t: number) => {
      if (!ctx) return;
      const dark = isDarkRef.current;
      const palette = dark ? DARK_PALETTE : LIGHT_PALETTE;

      for (let r = 0; r < 3; r++) {
        const rgb = palette[r];
        const baseY = height * (0.24 + r * 0.25);
        const amp = Math.min(88, Math.max(36, height * 0.11));
        const speed = 0.00095 + r * 0.00028;
        const phase = r * 2.1;

        const points: Array<{ x: number; y: number }> = [];
        const segments = 9;
        const step = width / segments;

        for (let i = -1; i <= segments + 1; i++) {
          const x = i * step;
          const wave =
            Math.sin(x * 0.0038 + t * speed + phase) * amp +
            Math.cos(x * 0.0021 - t * speed * 0.8 + phase) * (amp * 0.48);

          const pull =
            pointer.strength > 0.02
              ? Math.exp(-Math.pow((x - pointer.x) / 280, 2)) *
                (pointer.y - baseY) *
                0.24 *
                pointer.strength
              : 0;

          points.push({ x, y: baseY + wave + pull });
        }

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length - 1; i++) {
          const midX = (points[i].x + points[i + 1].x) * 0.5;
          const midY = (points[i].y + points[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
        }

        ctx.strokeStyle = dark
          ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.14)`
          : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.18)`;
        ctx.lineWidth = Math.min(82, Math.max(38, height * 0.075));
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      }
    };

    const drawFrame = (now: number) => {
      if (!ctx) return;
      const dark = isDarkRef.current;
      const palette = dark ? DARK_PALETTE : LIGHT_PALETTE;
      const rawDeltaMs = Math.min(36, Math.max(4, now - lastTime));
      const dt = (rawDeltaMs / 16.667) * motionScale;
      const scaledNow = now * motionScale;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Ease pointer & velocity
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x += (pointer.targetX - pointer.x) * Math.min(1, 0.18 * dt);
      pointer.y += (pointer.targetY - pointer.y) * Math.min(1, 0.18 * dt);
      pointer.vx = pointer.x - pointer.prevX;
      pointer.vy = pointer.y - pointer.prevY;
      pointer.strength +=
        ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, 0.1 * dt);

      // 1. Smooth pastel silk ribbons
      drawFluidRibbons(scaledNow);

      // 2. Interactive pointer halo
      const interactRadius = Math.min(240, Math.max(150, width * 0.19));
      if (pointer.strength > 0.02) {
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          4,
          pointer.x,
          pointer.y,
          interactRadius
        );
        const coreAlpha = (dark ? 0.18 : 0.2) * pointer.strength;
        halo.addColorStop(
          0,
          dark
            ? `rgba(196, 181, 253, ${coreAlpha.toFixed(3)})`
            : `rgba(114, 96, 224, ${coreAlpha.toFixed(3)})`
        );
        halo.addColorStop(
          0.55,
          dark
            ? `rgba(147, 213, 255, ${(coreAlpha * 0.45).toFixed(3)})`
            : `rgba(48, 144, 218, ${(coreAlpha * 0.45).toFixed(3)})`
        );
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, interactRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Calm pond water ripples (fish-and-pond concentric surface waves)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.progress += rawDeltaMs / rp.duration;

        if (rp.progress >= 1) {
          ripples.splice(i, 1);
          continue;
        }

        const p = rp.progress;
        // Gentle pond ease-out (fast kiss at the surface, long calm coast)
        const eased = 1 - Math.pow(1 - p, 2.4);
        rp.radius = 4 + (rp.maxRadius - 4) * eased;
        rp.alpha =
          rp.peakAlpha *
          Math.sin(Math.min(1, p * 4.5) * (Math.PI / 2)) *
          Math.pow(1 - p, 1.45);

        const rgb = palette[rp.colorIndex];
        const accentRgb = palette[(rp.colorIndex + 1) % palette.length];
        const wobbleAmp = 2.3 * (1 - p * 0.55);

        // Staggered concentric water-wave train (outer crest + trailing echoes)
        for (let w = 0; w < rp.waves; w++) {
          const lag = w * 0.14;
          const wp = p - lag;
          if (wp <= 0) continue;

          const wEased = 1 - Math.pow(1 - Math.min(1, wp / (1 - lag)), 2.3);
          const wr = 4 + (rp.maxRadius * (1 - w * 0.08) - 4) * wEased;
          const wDecay = Math.pow(1 - Math.min(1, wp / (1 - lag)), 1.5);
          const wAlpha = rp.peakAlpha * (1 - w * 0.24) * wDecay;
          if (wAlpha < 0.012 || wr < 2) continue;

          const tint = w % 2 === 0 ? rgb : accentRgb;

          // Subtle inner trough shadow for 3D meniscus curvature
          if (wr > 8) {
            drawWaveRing(
              ctx,
              rp.x,
              rp.y,
              wr - 3.6,
              rp.seed + w * 0.8,
              p,
              wobbleAmp * 0.85
            );
            ctx.strokeStyle = dark
              ? `rgba(8, 12, 24, ${(wAlpha * 0.42).toFixed(3)})`
              : `rgba(86, 102, 148, ${(wAlpha * 0.22).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.9, 2.2 * (1 - p * 0.55));
            ctx.stroke();
          }

          // Luminous water-surface crest
          drawWaveRing(ctx, rp.x, rp.y, wr, rp.seed + w * 0.8, p, wobbleAmp);
          ctx.strokeStyle = `rgba(${tint[0]}, ${tint[1]}, ${tint[2]}, ${wAlpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, (1.9 - w * 0.28) * (1 - p * 0.5));
          ctx.stroke();

          // Delicate specular highlight along the leading ring
          if (w === 0 && wr > 10) {
            drawWaveRing(
              ctx,
              rp.x,
              rp.y,
              wr + 1.8,
              rp.seed,
              p,
              wobbleAmp * 0.7
            );
            ctx.strokeStyle = dark
              ? `rgba(255, 255, 255, ${(wAlpha * 0.28).toFixed(3)})`
              : `rgba(255, 255, 255, ${(wAlpha * 0.65).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.4, 0.9 * (1 - p * 0.6));
            ctx.stroke();
          }
        }

        // Tiny surface-kiss droplets when a fish/tap breaks the pond
        if (p < 0.38) {
          const dp = p / 0.38;
          const dAlpha = rp.peakAlpha * 0.65 * (1 - dp);
          const count = 5;
          for (let d = 0; d < count; d++) {
            const angle = (d / count) * Math.PI * 2 + rp.seed;
            const dist = 6 + dp * 28 * (0.8 + (d % 2) * 0.25);
            const dx = rp.x + Math.cos(angle) * dist;
            const dy = rp.y + Math.sin(angle) * dist;
            const dr = 1.1 + (1 - dp) * 1.4;
            ctx.beginPath();
            ctx.arc(dx, dy, dr, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${dAlpha.toFixed(3)})`;
            ctx.fill();
          }
        }
      }

      // 4. Fluid drifting pastel capsules & orbs
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const rgb = palette[p.colorIndex];

        // Flowing spatial field + upward zero-gravity buoyancy
        const flowAngle =
          Math.sin(p.x * 0.0042 + scaledNow * 0.00065) * 1.55 +
          Math.cos(p.y * 0.0042 + scaledNow * 0.00055 + p.phase) * 1.25;

        p.vx += Math.cos(flowAngle) * 0.036 * p.speedMul * dt;
        p.vy += (Math.sin(flowAngle) * 0.028 - 0.018) * p.speedMul * dt;

        // Cursor anti-gravity repulsion + wake swirl + subtle glow tether
        if (pointer.strength > 0.02) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < interactRadius) {
            const falloff = 1 - dist / interactRadius;
            const push = falloff * falloff * 1.45 * pointer.strength * dt;
            p.vx += (dx / dist) * push + pointer.vx * 0.055 * falloff;
            p.vy += (dy / dist) * push + pointer.vy * 0.055 * falloff;

            // Delicate pastel tether to nearby particles around cursor
            if (dist < interactRadius * 0.72) {
              ctx.beginPath();
              ctx.moveTo(pointer.x, pointer.y);
              ctx.lineTo(p.x, p.y);
              ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(falloff * 0.22 * pointer.strength).toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.stroke();
            }
          }
        }

        // Gentle pond-wave bob & swirl as ripples pass floating petals/capsules
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const rdx = p.x - rp.x;
          const rdy = p.y - rp.y;
          const rdist = Math.hypot(rdx, rdy);
          const band = Math.abs(rdist - rp.radius);
          if (band < 44 && rdist > 1) {
            const crest = 1 - band / 44;
            const nx = rdx / rdist;
            const ny = rdy / rdist;
            const impulse = crest * (0.38 + rp.alpha * 0.85) * dt;
            // Radial push + subtle tangential swirl like surface water drift
            p.vx += (nx - ny * 0.22) * impulse;
            p.vy += (ny + nx * 0.22) * impulse;
          }
        }

        const damping = Math.pow(0.955, dt);
        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.x < -24) p.x = width + 24;
        if (p.x > width + 24) p.x = -24;
        if (p.y < -24) p.y = height + 24;
        if (p.y > height + 24) p.y = -24;

        const speed = Math.hypot(p.vx, p.vy);
        const dynamicAlpha = Math.min(0.92, p.alpha + speed * 0.12);

        if (p.isPill) {
          const angle = Math.atan2(p.vy, p.vx);
          const half = p.length * 0.5;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(-half, 0);
          ctx.lineTo(half, 0);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${dynamicAlpha.toFixed(3)})`;
          ctx.lineWidth = p.size;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.95, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${dynamicAlpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    const stopLoop = () => {
      if (animationId) {
        window.cancelAnimationFrame(animationId);
        animationId = 0;
      }
    };

    const tick = (now: number) => {
      animationId = 0;
      if (document.hidden) return;
      drawFrame(now);
      animationId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (document.hidden || animationId) return;
      lastTime = performance.now();
      animationId = window.requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const onResize = () => {
      resize();
    };

    const spawnRipple = (x: number, y: number) => {
      if (ripples.length >= 6) {
        ripples.shift();
      }
      const dark = isDarkRef.current;
      const palette = dark ? DARK_PALETTE : LIGHT_PALETTE;
      const peakAlpha = dark ? 0.44 : 0.48;
      ripples.push({
        x,
        y,
        radius: 4,
        maxRadius: Math.min(310, Math.max(190, width * 0.25)),
        progress: 0,
        duration: 1850,
        alpha: peakAlpha,
        peakAlpha,
        colorIndex: Math.floor(Math.random() * palette.length),
        seed: Math.random() * Math.PI * 2,
        waves: 4
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      spawnRipple(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        pointer.targetX = e.touches[0].clientX;
        pointer.targetY = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("mouseleave", onPointerLeave);
    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      className={`ambient-backdrop ${isDark ? "is-dark" : "is-light"}`}
      aria-hidden="true"
    >
      <div className="ambient-mesh ambient-mesh-one" />
      <div className="ambient-mesh ambient-mesh-two" />
      <div className="ambient-mesh ambient-mesh-three" />
      <canvas ref={canvasRef} className="ambient-canvas" />
    </div>
  );
};

export default memo(Background);
