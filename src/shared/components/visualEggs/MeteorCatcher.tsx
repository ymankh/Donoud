import { useEffect, useRef, useState } from "react";
import { Box, ButtonBase } from "@mui/material";
import { useReducedMotion } from "framer-motion";
import { toast } from "react-toastify";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";

type RGB = readonly [number, number, number];

/**
 * Hayabusa-style reentry: a plasma head with a bow shock, a wake that lingers in place and
 * curls apart, and fragments that peel away with their own trails. Each meteor is a button
 * that follows the head; catching it sets off a burst (the third one breaks a second time).
 */
const meteors = [
  { id: 1, x: 0.06, y: 0.1, angle: 0.5, delay: 0, period: 5.2, flight: 3.1, sheath: [110, 190, 255], plume: [255, 140, 70] },
  { id: 2, x: 0.3, y: 0.04, angle: 0.62, delay: 1.6, period: 5.8, flight: 3.4, sheath: [190, 140, 255], plume: [255, 110, 150] },
  { id: 3, x: 0.52, y: 0.08, angle: 0.44, delay: 3.1, period: 5.5, flight: 3.0, sheath: [120, 240, 210], plume: [255, 190, 90] },
] as const satisfies readonly {
  id: number;
  x: number;
  y: number;
  angle: number;
  delay: number;
  period: number;
  flight: number;
  sheath: RGB;
  plume: RGB;
}[];

type Meteor = (typeof meteors)[number];

type Puff = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number; seed: number; color: RGB };
type Chunk = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number; trail: [number, number][]; color: RGB; rebursts: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number; color: RGB };
type Flash = { x: number; y: number; born: number; color: RGB; big: boolean };

const WHITE: RGB = [255, 248, 228];
const MAX_PUFFS = 900;

const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r | 0},${g | 0},${b | 0},${Math.max(0, Math.min(1, a))})`;
const mix = (a: RGB, b: RGB, m: number): RGB => [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m];

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: RGB, a: number) {
  if (a <= 0.004 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a));
  g.addColorStop(0.3, rgba(color, a * 0.45));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Head position and travel direction for a meteor at absolute time `t` (seconds). */
function headAt(m: Meteor, t: number, w: number, h: number) {
  const local = t - m.delay;
  if (local < 0) return null;
  const phase = local % m.period;
  if (phase > m.flight) return null;
  const p = phase / m.flight;
  const run = Math.hypot(w, h) * 0.62;
  const dx = Math.cos(m.angle);
  const dy = Math.sin(m.angle);
  return {
    x: m.x * w + dx * run * p,
    y: m.y * h + dy * run * p,
    dx,
    dy,
    speed: run / m.flight,
    // Fades in, peaks mid-flight, then burns out.
    power: Math.min(1, p * 5) * Math.min(1, (1 - p) * 4),
    cycle: Math.floor(local / m.period),
    p,
  };
}

function MeteorCanvas({ caught, onCatch }: { caught: number[]; onCatch: (m: Meteor, x: number, y: number, finale: boolean) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const caughtRef = useRef(caught);
  const burstsRef = useRef<{ x: number; y: number; m: Meteor; finale: boolean }[]>([]);
  const onCatchRef = useRef(onCatch);
  useEffect(() => {
    caughtRef.current = caught;
    onCatchRef.current = onCatch;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const puffs: Puff[] = [];
    const chunks: Chunk[] = [];
    const sparks: Spark[] = [];
    const flashes: Flash[] = [];
    const nextBreak = new Map<number, number>();
    let clock = 0;
    let last = performance.now();
    let raf = 0;

    const explode = (x: number, y: number, m: Meteor, finale: boolean, now: number) => {
      flashes.push({ x, y, born: now, color: m.plume, big: finale });
      const count = finale ? 90 : 55;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = (finale ? 160 : 110) * (0.35 + Math.random() * 0.9);
        sparks.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, born: now,
          life: 0.7 + Math.random() * 0.9, size: 0.8 + Math.random() * 1.8,
          color: i % 4 === 0 ? WHITE : i % 2 ? m.plume : m.sheath,
        });
      }
      const pieces = finale ? 9 : 4;
      for (let i = 0; i < pieces; i++) {
        const a = (i / pieces) * Math.PI * 2 + Math.random() * 0.5;
        const v = finale ? 150 + Math.random() * 90 : 90 + Math.random() * 60;
        chunks.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, born: now,
          life: finale ? 0.85 + Math.random() * 0.3 : 0.9 + Math.random() * 0.6,
          size: 1.4 + Math.random() * 1.2, trail: [], color: mix(m.plume, WHITE, 0.3), rebursts: finale,
        });
      }
    };

    const tick = (stamp: number) => {
      const dt = Math.min(0.05, (stamp - last) / 1000);
      last = stamp;
      const focused = buttonRefs.current.some((b) => b && b === document.activeElement);
      if (!focused) clock += dt;
      const now = clock;

      for (const b of burstsRef.current.splice(0)) explode(b.x, b.y, b.m, b.finale, now);

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // Lingering wake: puffs stay where they were emitted, then drift, curl and cool.
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        const age = now - p.born;
        if (age > p.life) { puffs.splice(i, 1); continue; }
        const k = age / p.life;
        const curl = Math.sin(p.seed * 9 + age * 2.4) * 6 * k;
        const x = p.x + p.vx * age + curl;
        const y = p.y + p.vy * age + Math.cos(p.seed * 7 + age * 1.9) * 4 * k;
        const heat = (1 - k) ** 2;
        const tint = mix([70, 90, 160], p.color, heat);
        glow(ctx, x, y, p.size * (1 + k * 3.2), tint, heat * 0.22 + (1 - k) * 0.05);
      }

      meteors.forEach((m, index) => {
        const button = buttonRefs.current[index];
        const head = caughtRef.current.includes(m.id) ? null : headAt(m, now, w, h);
        if (button) {
          button.style.visibility = head ? "visible" : "hidden";
          if (head) button.style.transform = `translate(${head.x - 24}px, ${head.y - 24}px)`;
        }
        if (!head) { nextBreak.delete(m.id); return; }
        const { x, y, dx, dy, speed, power } = head;
        const nx = -dy;
        const ny = dx;

        // Emit wake puffs along the path travelled this frame, so the trail stays continuous.
        if (!focused) {
          const steps = 4;
          for (let s = 0; s < steps; s++) {
            const back = (s / steps) * speed * dt;
            const jitter = (Math.random() - 0.5) * 7;
            puffs.push({
              x: x - dx * back + nx * jitter,
              y: y - dy * back + ny * jitter,
              vx: -dx * 14 + nx * (Math.random() - 0.5) * 16,
              vy: -dy * 14 + ny * (Math.random() - 0.5) * 16 + 4,
              born: now, life: 0.9 + Math.random() * 1.6,
              size: 5 + Math.random() * 7 * power,
              seed: Math.random(),
              color: Math.random() < 0.6 ? m.plume : m.sheath,
            });
          }
          if (puffs.length > MAX_PUFFS) puffs.splice(0, puffs.length - MAX_PUFFS);

          // Fragments break off at irregular moments mid-flight.
          const due = nextBreak.get(m.id) ?? now + 0.5 + Math.random() * 0.6;
          if (!nextBreak.has(m.id)) nextBreak.set(m.id, due);
          if (now >= due && head.p > 0.15 && head.p < 0.85) {
            const n = 2 + Math.floor(Math.random() * 3);
            for (let i = 0; i < n; i++) {
              const side = (Math.random() - 0.5) * 140;
              chunks.push({
                x, y,
                vx: dx * speed * (0.55 + Math.random() * 0.3) + nx * side,
                vy: dy * speed * (0.55 + Math.random() * 0.3) + ny * side,
                born: now, life: 0.6 + Math.random() * 0.7, size: 0.9 + Math.random() * 1.3,
                trail: [], color: mix(m.plume, WHITE, Math.random() * 0.4), rebursts: false,
              });
            }
            flashes.push({ x, y, born: now, color: m.plume, big: false });
            nextBreak.set(m.id, now + 0.45 + Math.random() * 0.7);
          }
        }

        // Plasma plume: a tapered streak of glows behind the head, wobbling with turbulence.
        const len = 150 * (0.4 + power * 0.6);
        for (let s = 24; s >= 0; s--) {
          const k = s / 24;
          const wob = Math.sin(now * 23 + s * 1.7 + m.id) * 3 * k;
          const px = x - dx * len * k + nx * wob;
          const py = y - dy * len * k + ny * wob;
          glow(ctx, px, py, 4 + 16 * k, mix(m.plume, [255, 70, 40], k), (1 - k) * 0.32 * power);
          if (k < 0.5) glow(ctx, px, py, 3 + 6 * k, m.sheath, (0.5 - k) * 0.7 * power);
        }

        // Head: blue sheath, orange body, white core, with a bow-shock arc in front.
        const flicker = 0.88 + Math.sin(now * 37 + m.id * 3) * 0.12;
        glow(ctx, x, y, 46 * power, m.sheath, 0.28 * power * flicker);
        glow(ctx, x, y, 24 * power, m.plume, 0.75 * power * flicker);
        glow(ctx, x, y, 9, WHITE, power);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(dy, dx));
        ctx.strokeStyle = rgba(mix(m.sheath, WHITE, 0.5), 0.55 * power);
        ctx.lineWidth = 1.4;
        ctx.shadowColor = rgba(m.sheath, 0.9);
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(-4, 0, 13, 15, 0, -1.15, 1.15);
        ctx.stroke();
        ctx.restore();
      });

      // Fragments: each carries its own short trail; finale pieces burst a second time.
      for (let i = chunks.length - 1; i >= 0; i--) {
        const c = chunks[i];
        const age = now - c.born;
        if (age > c.life) {
          if (c.rebursts) {
            for (let s = 0; s < 14; s++) {
              const a = Math.random() * Math.PI * 2;
              const v = 40 + Math.random() * 70;
              sparks.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, born: now, life: 0.5 + Math.random() * 0.6, size: 0.8 + Math.random(), color: s % 3 ? c.color : WHITE });
            }
            flashes.push({ x: c.x, y: c.y, born: now, color: c.color, big: false });
          }
          chunks.splice(i, 1);
          continue;
        }
        if (!focused) {
          const drag = Math.exp(-1.6 * dt);
          c.vx *= drag;
          c.vy = c.vy * drag + 60 * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.trail.unshift([c.x, c.y]);
          if (c.trail.length > 14) c.trail.pop();
        }
        const heat = 1 - age / c.life;
        ctx.lineCap = "round";
        for (let s = 1; s < c.trail.length; s++) {
          const [ax, ay] = c.trail[s - 1];
          const [bx, by] = c.trail[s];
          ctx.strokeStyle = rgba(mix([200, 60, 90], c.color, heat), heat * (1 - s / c.trail.length) * 0.8);
          ctx.lineWidth = c.size * 1.6 * (1 - s / c.trail.length) + 0.3;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
        glow(ctx, c.x, c.y, 4 + c.size * 4, c.color, heat * 0.9);
        glow(ctx, c.x, c.y, 1.5 + c.size, WHITE, heat);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const age = now - s.born;
        if (age > s.life) { sparks.splice(i, 1); continue; }
        if (!focused) {
          const drag = Math.exp(-2.4 * dt);
          s.vx *= drag;
          s.vy = s.vy * drag + 90 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
        const k = 1 - age / s.life;
        ctx.strokeStyle = rgba(s.color, k);
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
        ctx.stroke();
        glow(ctx, s.x, s.y, s.size * 3, s.color, k * 0.5);
      }

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const age = now - f.born;
        const span = f.big ? 0.9 : 0.45;
        if (age > span) { flashes.splice(i, 1); continue; }
        const k = Math.exp(-age * (f.big ? 5 : 10));
        glow(ctx, f.x, f.y, (f.big ? 140 : 40) * (0.4 + age * 2), f.color, k * 0.7);
        glow(ctx, f.x, f.y, f.big ? 34 : 12, WHITE, k);
        if (f.big || age < 0.3) {
          ctx.strokeStyle = rgba(mix(f.color, WHITE, 0.4), (1 - age / span) * 0.7);
          ctx.lineWidth = f.big ? 2.2 : 1;
          ctx.beginPath();
          ctx.arc(f.x, f.y, (f.big ? 260 : 70) * (age / span) ** 0.6, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      />
      {meteors.map((m, index) => (
        <ButtonBase
          key={m.id}
          ref={(node: HTMLButtonElement | null) => { buttonRefs.current[index] = node; }}
          aria-label={`Catch falling star ${m.id}`}
          disableRipple
          onClick={(event) => {
            if (caught.includes(m.id)) return;
            const r = event.currentTarget.getBoundingClientRect();
            const x = r.left + r.width / 2;
            const y = r.top + r.height / 2;
            const finale = caught.length + 1 === meteors.length;
            burstsRef.current.push({ x, y, m, finale });
            onCatchRef.current(m, x, y, finale);
          }}
          sx={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 48,
            height: 48,
            borderRadius: "50%",
            pointerEvents: "auto",
            visibility: "hidden",
            display: caught.includes(m.id) ? "none" : undefined,
            "&.Mui-focusVisible": { outline: `2px solid ${rgba(m.sheath, 1)}`, outlineOffset: 1 },
          }}
        />
      ))}
    </>
  );
}

/** Reduced motion: stars hold still and a catch shows a single soft ring. */
function StillMeteors({ caught, onCatch }: { caught: number[]; onCatch: (m: Meteor, x: number, y: number, finale: boolean) => void }) {
  const [rings, setRings] = useState<{ id: number; x: number; y: number; color: RGB }[]>([]);
  return (
    <>
      {meteors.filter((m) => !caught.includes(m.id)).map((m) => (
        <ButtonBase
          key={m.id}
          aria-label={`Catch falling star ${m.id}`}
          onClick={(event) => {
            const r = event.currentTarget.getBoundingClientRect();
            const x = r.left + r.width / 2;
            const y = r.top + r.height / 2;
            setRings((prev) => [...prev, { id: m.id, x, y, color: m.plume }]);
            onCatch(m, x, y, caught.length + 1 === meteors.length);
          }}
          sx={{
            position: "fixed",
            left: `calc(${(m.x + 0.12) * 100}% - 24px)`,
            top: `calc(${(m.y + 0.1) * 100}% - 24px)`,
            width: 48,
            height: 48,
            borderRadius: "50%",
            pointerEvents: "auto",
            "&.Mui-focusVisible": { outline: `2px solid ${rgba(m.sheath, 1)}`, outlineOffset: 1 },
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: "#fff",
              boxShadow: `0 0 8px 3px ${rgba(m.plume, 1)}, 0 0 22px 8px ${rgba(m.sheath, 0.6)}`,
            }}
          />
        </ButtonBase>
      ))}
      {rings.map((ring) => (
        <Box
          key={ring.id}
          aria-hidden="true"
          data-meteor-burst
          sx={{
            position: "fixed",
            left: ring.x - 18,
            top: ring.y - 18,
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: `1px solid ${rgba(ring.color, 1)}`,
            boxShadow: `0 0 14px ${rgba(ring.color, 1)}`,
            "@keyframes meteor-ring": { from: { opacity: 1 }, to: { opacity: 0 } },
            animation: "meteor-ring 400ms ease-out forwards",
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
}

export function MeteorCatcher() {
  const reducedMotion = Boolean(useReducedMotion());
  const [caught, setCaught] = useState<number[]>([]);

  const handleCatch = (m: Meteor) => {
    if (caught.includes(m.id)) return;
    const next = [...caught, m.id];
    setCaught(next);
    if (next.length === meteors.length) {
      unlockEasterEgg("meteor-catcher", "visual:meteor-catcher");
      toast.success("Meteor Catcher unlocked! All three stars caught.", {
        toastId: "meteor-complete",
        position: "bottom-center",
      });
    } else {
      toast.info(`Falling stars caught: ${next.length}/${meteors.length}`, {
        toastId: `meteor-${next.length}`,
        position: "bottom-center",
      });
    }
  };

  return reducedMotion ? (
    <StillMeteors caught={caught} onCatch={handleCatch} />
  ) : (
    <MeteorCanvas caught={caught} onCatch={handleCatch} />
  );
}
