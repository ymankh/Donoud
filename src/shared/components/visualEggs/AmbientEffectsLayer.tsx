import { useEffect, useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toast } from "react-toastify";
import { m3Tokens } from "@/app/theme/m3Expressive";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";
import {
  getUrlVisualEggOverride,
  getVisualEggOverride,
  isMidnightHour,
  type VisualEggId,
} from "@/shared/utils/visualEasterEggs";
import { FullMoonSvg } from "./FullMoonBadge";
import { FireworksCanvas } from "./FireworksCanvas";
import { MeteorCatcher } from "./MeteorCatcher";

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

interface AmbientEffectsLayerProps {
  activeEgg: VisualEggId | null;
}

export const AmbientEffectsLayer = ({ activeEgg }: AmbientEffectsLayerProps) => {
  const prefersReduced = useReducedMotion();
  const [connectedStars, setConnectedStars] = useState<number[]>([]);

  useEffect(() => {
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
    activeEgg === "meteor-catcher";

  const showEidFireworks =
    activeEgg === "eid-lights" &&
    (isMidnightHour() ||
      getVisualEggOverride() === "eid-lights" ||
      getUrlVisualEggOverride() === "eid-lights");

  return (
    <>
      {showEidFireworks && <FireworksCanvas durationMs={10_000} />}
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

      {/* 3. EID LIGHTS: Festive string lights (midnight fireworks render in their own confetti-style overlay) */}
      {activeEgg === "eid-lights" && (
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
      )}

      {/* 4. BLACK SWAN: Dramatic crimson-obsidian mist + sleek drifting vector feathers */}
      {activeEgg === "black-swan" && (
        <>
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse at 14% 0%, rgba(220, 46, 86, 0.2) 0%, rgba(95, 16, 40, 0.08) 42%, transparent 72%)",
            }}
          />
          {[
            { left: "8%", top: "24%", delay: 0, rotate: -22, scale: 1 },
            { left: "86%", top: "20%", delay: 1.2, rotate: 24, scale: 0.9 },
            { left: "14%", top: "74%", delay: 0.6, rotate: 16, scale: 0.85 },
            { left: "84%", top: "70%", delay: 1.8, rotate: -18, scale: 1.05 },
          ].map((f, idx) => (
            <motion.div
              key={idx}
              animate={
                prefersReduced
                  ? undefined
                  : {
                      y: [0, 18, 0],
                      x: [0, idx % 2 === 0 ? 8 : -8, 0],
                      rotate: [f.rotate, f.rotate + 10, f.rotate],
                    }
              }
              transition={{
                duration: 6 + idx * 0.9,
                delay: f.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                position: "absolute",
                left: f.left,
                top: f.top,
                transform: `scale(${f.scale})`,
                opacity: 0.72,
                filter: "drop-shadow(0 0 10px rgba(255, 77, 109, 0.35))",
              }}
            >
              <svg width="28" height="40" viewBox="0 0 28 40" fill="none" aria-hidden="true">
                <path
                  d="M19 3C11 7 6 16 7 28L5 37L9 31C16 28 22 19 22 9C22 6 21 4 19 3Z"
                  fill="#0D0810"
                  stroke="#FF6B8A"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <path
                  d="M7 33C10 24 14 14 19 5"
                  stroke="#FF8FA6"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>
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

      {activeEgg === "meteor-catcher" && <MeteorCatcher />}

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
    </>
  );
};
