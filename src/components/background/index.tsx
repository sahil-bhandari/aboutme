import React, { memo, useEffect, useRef } from "react";
import "./styles.css";

interface BackgroundProps {
  isDark: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  sat: number;
  light: number;
}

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

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Pastel hue spread: lavender(258), sky(199), mint(152), rose(330)
    const hues = [258, 199, 152, 330, 236, 280];
    const count = Math.min(36, Math.max(16, Math.floor((width * height) / 42000)));
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      radius: 1.0 + (i % 3) * 0.5,
      hue: hues[i % hues.length],
      sat: isDark ? 85 : 68,
      light: isDark ? 76 : 58
    }));

    const drawFrame = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const lineAlpha = isDark ? 0.12 : 0.1;
      const dotAlpha = isDark ? 0.5 : 0.42;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${dotAlpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 120) {
            const alpha = (1 - dist / 120) * lineAlpha;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    };

    const tick = () => {
      if (!document.hidden) drawFrame();
      animationId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    animationId = window.requestAnimationFrame(tick);

    return () => {
      if (animationId) window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [isDark]);

  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div className="ambient-gradient" />
      <canvas ref={canvasRef} className="ambient-canvas" />
    </div>
  );
};

export default memo(Background);
