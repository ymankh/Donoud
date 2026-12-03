import { useEffect, useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GiSwan } from "react-icons/gi";
import { toast } from "react-toastify";
import { m3Tokens } from "@/app/theme/m3Expressive";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";
import type { VisualEggId } from "@/shared/utils/visualEasterEggs";
import { FullMoonSvg } from "./FullMoonBadge";

const EID_BULB_COLORS = ["#F0B3F0", "#FFD08A", "#8EE5A8", "#A9D4FF", "#FFB4AB"];

const CONSTELLATION_STARS = [
  { id: 0, x: 14, y: 58, label: "Star 1" },
  { id: 1, x: 32, y: 28, label: "Star 2" },
  { id: 2, x: 52, y: 64, label: "Star 3" },
  { id: 3, x: 72, y: 30, label: "Star 4" },
  { id: 4, x: 88, y: 52, label: "Star 5" },
];

const SNOWFLAKES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 96}%`,
  size: 4 + (i % 4) * 2,
  duration: 6 + (i % 5) * 1.4,
  delay: (i % 7) * 0.65,
  drift: i % 2 === 0 ? 18 : -18,
}));

const METEORS = [
  { id: 1, top: "14%", left: "18%", delay: 0.2 },
  { id: 2, top: "22%", left: "52%", delay: 1.4 },
  { id: 3, top: "11%", left: "74%", delay: 2.6 },
];

const FEATHERS = [
  { id: 1, left: "22%", top: "18%", delay: 0.25, rotate: -18 },
  { id: 2, left: "38%", top: "24%", delay: 0.45, rotate: 22 },
  { id: 3, left: "56%", top: "16%", delay: 0.65, rotate: -12 },
  { id: 4, left: "72%", top: "22%", delay: 0.85, rotate: 16 },
];

interface AmbientEffectsLayerProps {
  activeEgg: VisualEggId | null;
}

export const AmbientEffectsLayer = ({ activeEgg }: AmbientEffectsLayerProps) => {
  const prefersReduced = useReducedMotion();
  const [caughtMeteors, setCaughtMeteors] = useState<number[]>([]);
  const [poppedFeathers, setPoppedFeathers] = useState<number[]>([]);
  const [connectedStars, setConnectedStars] = useState<number[]>([]);

  useEffect(() => {
    setCaughtMeteors([]);
    setPoppedFeathers([]);
    setConnectedStars([]);
  }, [activeEgg]);

  // Register discovery automatically when date/search visual eggs appear
  useEffect(() => {
    if (!activeEgg) return;
    if (activeEgg === "full-moon-wolf") {
      if (unlockEasterEgg("full-moon-wolf", "visual:full-moon")) {
        toast.info("Something stirs beneath the full moon… 🌕🐺", {
          toastId: "egg-full-moon",
        });
      }
    } else if (activeEgg === "eid-lights") {
      if (unlockEasterEgg("eid-lights", "visual:eid")) {
        toast.success("Eid Mubarak! عيد مبارك 🎉🎆", { toastId: "egg-eid" });
      }
    } else if (activeEgg === "black-swan") {
      if (unlockEasterEgg("black-swan", "visual:friday13")) {
        toast.info("Statistically improbable. Here anyway. 🦢🖤", {
          toastId: "egg-black-swan",
        });
      }
    } else if (activeEgg === "solstice-aurora") {
      if (unlockEasterEgg("solstice-aurora", "visual:solstice")) {
        toast.info("Longest night, brightest sky. 🌌✨", {
          toastId: "egg-solstice",
        });
      }
    } else if (activeEgg === "midnight-owl") {
      if (unlockEasterEgg("midnight-owl", "visual:midnight-owl")) {
        toast.info("Hoo's still up? 🦉 Go to bed after this one.", {
          toastId: "egg-midnight-owl",
        });
      }
    } else if (activeEgg === "let-it-snow") {
      if (unlockEasterEgg("let-it-snow", "search:snow")) {
        toast.info("Let it snow! Frosted pond mode active. ❄️", {
          toastId: "egg-snow",
        });
      }
    }
  }, [activeEgg]);

  if (!activeEgg) return null;

  const handleCatchMeteor = (id: number) => {
    if (caughtMeteors.includes(id)) return;
    const next = [...caughtMeteors, id];
    setCaughtMeteors(next);
    if (next.length >= 3) {
      unlockEasterEgg("meteor-catcher", "visual:meteor-catcher");
      toast.success("Meteor catcher unlocked! 3/3 falling stars caught! ☄️✨", {
        toastId: "meteor-complete",
      });
    } else {
      toast.info(`Caught a falling star! ☄️ ${next.length}/3`, {
        toastId: `meteor-${next.length}`,
      });
    }
  };

  const handleStarClick = (id: number) => {
    if (connectedStars.includes(id)) return;
    const next = [...connectedStars, id];
    setConnectedStars(next);
    if (next.length === CONSTELLATION_STARS.length) {
      unlockEasterEgg("starlight", "search:starlight");
      toast.success("The Swan constellation shines bright! ✨🦢", {
        toastId: "starlight-complete",
      });
    }
  };

  const isInteractiveOverlay =
    activeEgg === "starlight" ||
    activeEgg === "meteor-catcher" ||
    activeEgg === "swan-flight";

  return (
    <Box
      data-visual-egg={activeEgg}
      sx={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        // Keep decorative ambient effects strictly behind page UI (inside #root stacking context);
        // only interactive mini-game overlays sit above.
        zIndex: (theme) =>
          isInteractiveOverlay ? theme.zIndex.appBar + 2 : -1,
        overflow: "hidden",
      }}
    >
      {/* 1. FULL MOON WOLF: Atmospheric moonbeam halo + delicate night-sky stars (no clipped circles on mobile) */}
      {activeEgg === "full-moon-wolf" && (
        <>
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 320,
              background:
                "radial-gradient(ellipse at 12% 0%, rgba(190, 214, 255, 0.22) 0%, rgba(115, 145, 225, 0.08) 42%, transparent 74%)",
            }}
          />
          {[
            { left: "14%", top: "14%", size: 3 },
            { left: "31%", top: "11%", size: 2.5 },
            { left: "52%", top: "16%", size: 3 },
            { left: "69%", top: "12%", size: 2.5 },
            { left: "86%", top: "15%", size: 3 },
            { left: "22%", top: "82%", size: 2.5 },
            { left: "78%", top: "78%", size: 3 },
          ].map((s, idx) => (
            <motion.span
              key={idx}
              animate={
                prefersReduced
                  ? undefined
                  : { opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.2, 0.85] }
              }
              transition={{ duration: 3 + idx * 0.4, repeat: Infinity }}
              style={{
                position: "absolute",
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                borderRadius: "50%",
                backgroundColor: "#E8F0FF",
                boxShadow: "0 0 8px rgba(200, 220, 255, 0.85)",
              }}
            />
          ))}
          {/* On wide desktop screens where the right sky margin is open, show a large glowing Full Moon */}
          <Box
            sx={{
              display: { xs: "none", lg: "block" },
              position: "absolute",
              top: 86,
              right: 28,
            }}
          >
            <motion.div
              initial={prefersReduced ? false : { y: 12, opacity: 0.3, scale: 0.94 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              style={{
                filter: "drop-shadow(0 0 42px rgba(205, 224, 255, 0.65))",
              }}
            >
              <FullMoonSvg size={100} idSuffix="sky" />
            </motion.div>
          </Box>
        </>
      )}

      {/* 2. RAMADAN: Warm golden lantern glow + subtle twinkling stars */}
      {activeEgg === "ramadan-fanoos" && (
        <>
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 240,
              background:
                "radial-gradient(ellipse at 50% 0%, rgba(245, 198, 86, 0.18) 0%, transparent 70%)",
            }}
          />
          {[
            { left: "16%", top: "14%" },
            { left: "34%", top: "19%" },
            { left: "66%", top: "13%" },
            { left: "84%", top: "18%" },
          ].map((star, idx) => (
            <motion.span
              key={idx}
              animate={prefersReduced ? undefined : { opacity: [0.25, 0.9, 0.25], scale: [0.85, 1.2, 0.85] }}
              transition={{ duration: 2.6 + idx * 0.4, repeat: Infinity }}
              style={{
                position: "absolute",
                left: star.left,
                top: star.top,
                fontSize: 16,
                color: "#F5D06B",
              }}
            >
              ✦
            </motion.span>
          ))}
        </>
      )}

      {/* 3. EID LIGHTS: Festive string lights + SVG firework bursts */}
      {activeEgg === "eid-lights" && (
        <>
          <Box
            sx={{
              position: "absolute",
              top: { xs: 60, sm: 66 },
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "space-around",
              px: 2,
            }}
          >
            {Array.from({ length: 14 }).map((_, i) => {
              const color = EID_BULB_COLORS[i % EID_BULB_COLORS.length];
              return (
                <motion.div
                  key={i}
                  animate={prefersReduced ? undefined : { opacity: [0.55, 1, 0.55] }}
                  transition={{
                    duration: 1.4 + (i % 3) * 0.4,
                    repeat: Infinity,
                    delay: i * 0.12,
                  }}
                  style={{
                    width: 10,
                    height: 14,
                    borderRadius: "50% 50% 60% 60%",
                    backgroundColor: color,
                    boxShadow: `0 0 14px 3px ${color}`,
                  }}
                />
              );
            })}
          </Box>
          {/* SVG Firework rosettes */}
          {[
            { left: "18%", top: "15%", color: "#FFD08A" },
            { left: "78%", top: "17%", color: "#F0B3F0" },
            { left: "50%", top: "12%", color: "#8EE5A8" },
          ].map((fw, idx) => (
            <motion.svg
              key={idx}
              width="72"
              height="72"
              viewBox="0 0 72 72"
              initial={prefersReduced ? false : { scale: 0.4, opacity: 0 }}
              animate={
                prefersReduced
                  ? { scale: 1, opacity: 0.7 }
                  : { scale: [0.5, 1.15, 1.05], opacity: [0, 0.9, 0.35] }
              }
              transition={{ duration: 2.2, repeat: Infinity, delay: idx * 0.6 }}
              style={{ position: "absolute", left: fw.left, top: fw.top }}
            >
              {Array.from({ length: 12 }).map((_, ray) => {
                const angle = (ray * 30 * Math.PI) / 180;
                const x2 = 36 + Math.cos(angle) * 28;
                const y2 = 36 + Math.sin(angle) * 28;
                return (
                  <line
                    key={ray}
                    x1="36"
                    y1="36"
                    x2={x2}
                    y2={y2}
                    stroke={fw.color}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                );
              })}
            </motion.svg>
          ))}
        </>
      )}

      {/* 4. BLACK SWAN: Crimson-obsidian aura + drifting dark feathers */}
      {activeEgg === "black-swan" && (
        <>
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 20% 0%, rgba(255, 77, 109, 0.14) 0%, transparent 45%)",
            }}
          />
          {FEATHERS.slice(0, 3).map((f) => (
            <motion.span
              key={f.id}
              animate={prefersReduced ? undefined : { y: [0, 26, 0], rotate: [f.rotate, -f.rotate, f.rotate] }}
              transition={{ duration: 5 + f.id, repeat: Infinity, ease: "easeInOut" }}
              style={{
                position: "absolute",
                left: f.left,
                top: f.top,
                fontSize: 22,
                filter: "drop-shadow(0 0 8px rgba(255, 77, 109, 0.55))",
              }}
            >
              🪶
            </motion.span>
          ))}
        </>
      )}

      {/* 5. SOLSTICE AURORA: Blurred Northern Lights ribbons */}
      {activeEgg === "solstice-aurora" && (
        <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 280, overflow: "hidden" }}>
          <motion.div
            animate={prefersReduced ? undefined : { x: ["-6%", "6%", "-6%"] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: -40,
              left: "-12%",
              right: "-12%",
              height: 220,
              background:
                "linear-gradient(105deg, transparent 5%, rgba(77, 242, 201, 0.34) 28%, rgba(212, 140, 255, 0.36) 55%, rgba(125, 255, 155, 0.3) 80%, transparent 96%)",
              filter: "blur(32px)",
              transform: "skewY(-4deg)",
            }}
          />
          <motion.div
            animate={prefersReduced ? undefined : { x: ["5%", "-5%", "5%"] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: 20,
              left: "-10%",
              right: "-10%",
              height: 150,
              background:
                "linear-gradient(95deg, transparent 10%, rgba(169, 212, 255, 0.28) 40%, rgba(240, 179, 240, 0.3) 70%, transparent 92%)",
              filter: "blur(28px)",
            }}
          />
        </Box>
      )}

      {/* 6. SWAN TAKES FLIGHT: Soaring swan + tappable trailing feathers */}
      {activeEgg === "swan-flight" && (
        <>
          <motion.div
            initial={prefersReduced ? { x: "45vw", y: 110 } : { x: "-10vw", y: 140, scale: 0.9 }}
            animate={
              prefersReduced
                ? { x: "45vw", y: 110 }
                : {
                    x: ["6vw", "42vw", "78vw", "42vw", "6vw"],
                    y: [140, 92, 130, 108, 140],
                    rotate: [-6, 4, 8, -4, -6],
                  }
            }
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              fontSize: 44,
              color: m3Tokens.onPrimaryContainer,
              filter: `drop-shadow(0 0 18px ${alpha(m3Tokens.primary, 0.8)})`,
            }}
          >
            <GiSwan />
          </motion.div>
          <AnimatePresence>
            {FEATHERS.filter((f) => !poppedFeathers.includes(f.id)).map((f) => (
              <motion.button
                key={f.id}
                type="button"
                aria-label="Tap floating feather"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: [0, 12, 0], rotate: [f.rotate, -f.rotate, f.rotate] }}
                exit={{ scale: 1.7, opacity: 0 }}
                transition={{ duration: 3, repeat: Infinity, delay: f.delay }}
                onClick={() => {
                  setPoppedFeathers((prev) => [...prev, f.id]);
                  toast.info("Sparkle! ✨🪶", { toastId: `feather-${f.id}` });
                }}
                style={{
                  position: "absolute",
                  left: f.left,
                  top: f.top,
                  pointerEvents: "auto",
                  background: alpha(m3Tokens.primaryContainer, 0.65),
                  border: `1px solid ${alpha(m3Tokens.primary, 0.6)}`,
                  borderRadius: 9999,
                  width: 44,
                  height: 44,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  fontSize: 20,
                }}
              >
                🪶
              </motion.button>
            ))}
          </AnimatePresence>
        </>
      )}

      {/* 7. METEOR CATCHER: Interactive shooting stars */}
      {activeEgg === "meteor-catcher" && (
        <>
          {METEORS.filter((m) => !caughtMeteors.includes(m.id)).map((m) => (
            <motion.button
              key={m.id}
              type="button"
              aria-label={`Catch falling star ${m.id}`}
              onClick={() => handleCatchMeteor(m.id)}
              initial={prefersReduced ? { opacity: 1 } : { x: -40, y: -20, opacity: 0.9 }}
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : { x: [0, 90, 0], y: [0, 36, 0], opacity: [0.85, 1, 0.85] }
              }
              transition={{ duration: 3.2, repeat: Infinity, delay: m.delay, ease: "easeInOut" }}
              style={{
                position: "absolute",
                top: m.top,
                left: m.left,
                pointerEvents: "auto",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: 8,
                display: "flex",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: 84,
                  height: 3,
                  borderRadius: 9999,
                  background: "linear-gradient(90deg, transparent 0%, #A9D4FF 55%, #FFFFFF 100%)",
                  transform: "rotate(18deg)",
                  boxShadow: "0 0 14px 3px rgba(169, 212, 255, 0.8)",
                }}
              />
              <span style={{ fontSize: 18, marginLeft: -6 }}>☄️</span>
            </motion.button>
          ))}
        </>
      )}

      {/* 8. LET IT SNOW: Gentle snowfall */}
      {activeEgg === "let-it-snow" && (
        <>
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 180,
              background:
                "linear-gradient(180deg, rgba(210, 232, 255, 0.14) 0%, transparent 100%)",
            }}
          />
          {SNOWFLAKES.map((flake) => (
            <motion.span
              key={flake.id}
              initial={{ y: -20, opacity: 0.85 }}
              animate={
                prefersReduced
                  ? { y: 120 + (flake.id % 6) * 60, opacity: 0.7 }
                  : { y: "105vh", x: [0, flake.drift, 0], opacity: [0.9, 0.8, 0.2] }
              }
              transition={{
                duration: flake.duration,
                repeat: Infinity,
                delay: flake.delay,
                ease: "linear",
              }}
              style={{
                position: "absolute",
                left: flake.left,
                top: 0,
                width: flake.size,
                height: flake.size,
                borderRadius: "50%",
                backgroundColor: "#EEF6FF",
                boxShadow: "0 0 8px rgba(220, 240, 255, 0.85)",
              }}
            />
          ))}
        </>
      )}

      {/* 9. STARLIGHT: Interactive 5-star constellation bar */}
      {activeEgg === "starlight" && (
        <Box
          sx={{
            position: "fixed",
            top: { xs: 72, sm: 78 },
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(440px, calc(100vw - 24px))",
            p: 1.75,
            borderRadius: "24px",
            backgroundColor: alpha(m3Tokens.surfaceContainerHigh, 0.94),
            backdropFilter: "blur(16px)",
            border: `1px solid ${alpha(m3Tokens.primary, 0.4)}`,
            boxShadow: `0 16px 40px ${alpha("#040208", 0.65)}`,
            pointerEvents: "auto",
            zIndex: (theme) => theme.zIndex.appBar + 2,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              display: "block",
              textAlign: "center",
              fontWeight: 700,
              color: m3Tokens.onPrimaryContainer,
              mb: 1,
            }}
          >
            ✨ Connect the 5 stars ({connectedStars.length}/5)
          </Typography>
          <Box sx={{ position: "relative", height: 84, width: "100%" }}>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            >
              {connectedStars.map((starId, i) => {
                if (i === 0) return null;
                const a = CONSTELLATION_STARS[connectedStars[i - 1]];
                const b = CONSTELLATION_STARS[starId];
                return (
                  <line
                    key={`${a.id}-${b.id}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#F0B3F0"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
            {CONSTELLATION_STARS.map((star) => {
              const lit = connectedStars.includes(star.id);
              return (
                <ButtonBase
                  key={star.id}
                  aria-label={star.label}
                  onClick={() => handleStarClick(star.id)}
                  sx={{
                    position: "absolute",
                    left: `${star.x}%`,
                    top: `${star.y}%`,
                    transform: "translate(-50%, -50%)",
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    color: lit ? "#FFE28A" : m3Tokens.onSurfaceVariant,
                    fontSize: lit ? 24 : 18,
                    filter: lit ? "drop-shadow(0 0 10px #FFE28A)" : "none",
                    transition: "transform 160ms ease, color 160ms ease",
                    "&:hover": { transform: "translate(-50%, -50%) scale(1.2)" },
                  }}
                >
                  ✦
                </ButtonBase>
              );
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
};
