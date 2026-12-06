import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
}

const PALETTE = [
  "#FFD08A",
  "#F0B3F0",
  "#8EE5A8",
  "#A9D4FF",
  "#FFB4AB",
  "#FFE875",
  "#FF80B5",
];

interface FireworksCanvasProps {
  /** Duration in ms to keep launching rockets before finishing cleanly like confetti. */
  durationMs?: number;
}

/**
 * Celebratory non-blocking foreground fireworks show (like react-confetti).
 * Fires when opening the app during Eid 12:00–1:00 AM (or while previewing ?egg=eid-lights).
 */
export const FireworksCanvas = ({ durationMs = 10_000 }: FireworksCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const startTime = performance.now();
    let lastLaunch = 0;
    let rafId = 0;

    const launchRocket = () => {
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const x = width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.15 + Math.random() * 0.34);
      rockets.push({
        x,
        y: height + 12,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -(10 + Math.random() * 4),
        targetY,
        color,
      });
    };

    const burst = (x: number, y: number, primaryColor: string) => {
      const secondaryColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const count = 64;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 2.2 + Math.random() * 5.6;
        sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.011,
          size: 2.2 + Math.random() * 2,
          color: i % 4 === 0 ? "#FFFFFF" : i % 2 === 0 ? secondaryColor : primaryColor,
        });
      }
    };

    // Celebratory opening volley
    launchRocket();
    const t1 = window.setTimeout(launchRocket, 260);
    const t2 = window.setTimeout(launchRocket, 560);

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const withinLaunchWindow = durationMs === 0 || now - startTime < durationMs;
      if (withinLaunchWindow && now - lastLaunch > 680 + Math.random() * 480) {
        launchRocket();
        lastLaunch = now;
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.982;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.vx * 4.5, r.y - r.vy * 3.8);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.shadowBlur = 12;
        ctx.shadowColor = r.color;
        ctx.stroke();
        ctx.restore();

        if (r.y <= r.targetY || r.vy > -1.8) {
          burst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update sparks with glowing motion streaks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.972;
        s.vy = s.vy * 0.972 + 0.075;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = "round";
        ctx.shadowBlur = 10;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.restore();
      }

      if (withinLaunchWindow || rockets.length > 0 || sparks.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [durationMs, prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1300,
        pointerEvents: "none",
      }}
    />
  );
};
