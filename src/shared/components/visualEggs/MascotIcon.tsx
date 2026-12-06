import { useEffect, useState } from "react";
import { GiSwan, GiWolfHowl } from "react-icons/gi";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Box } from "@mui/material";
import type { VisualEggId } from "@/shared/utils/visualEasterEggs";

const WolfIcon = ({ howling }: { howling: boolean }) => {
  const prefersReduced = useReducedMotion();
  return (
    <motion.span
      animate={
        !prefersReduced && howling
          ? { rotate: [0, -10, -6, 0], scale: [1, 1.14, 1.08, 1] }
          : { rotate: 0, scale: 1 }
      }
      transition={{ duration: 0.75, ease: "easeOut" }}
      style={{
        display: "grid",
        placeItems: "center",
        fontSize: 24,
        color: "#F2F6FF",
        filter: "drop-shadow(0 0 6px rgba(180, 208, 255, 0.8))",
      }}
    >
      <GiWolfHowl aria-hidden />
    </motion.span>
  );
};

const OwlSvg = () => {
  const prefersReduced = useReducedMotion();
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPupil({
        x: Math.max(-1.6, Math.min(1.6, nx * 1.6)),
        y: Math.max(-1.4, Math.min(1.4, ny * 1.4)),
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;
    const id = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 160);
    }, 4600);
    return () => clearInterval(id);
  }, [prefersReduced]);

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      {/* Ear tufts & round body */}
      <path
        d="M8 9L11.5 11.5C13 10.8 14.5 10.5 16 10.5C17.5 10.5 19 10.8 20.5 11.5L24 9L23.5 14C24.8 15.8 25.5 18 25.5 20.5C25.5 24.8 21.5 27.5 16 27.5C10.5 27.5 6.5 24.8 6.5 20.5C6.5 18 7.2 15.8 8.5 14L8 9Z"
        fill="#E5D5F2"
      />
      {/* Big amber eyes */}
      <circle cx="12.2" cy="17.2" r="3.6" fill="#FFD08A" />
      <circle cx="19.8" cy="17.2" r="3.6" fill="#FFD08A" />
      {blinking ? (
        <>
          <line
            x1="9.4"
            y1="17.2"
            x2="15"
            y2="17.2"
            stroke="#241B2D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <line
            x1="17"
            y1="17.2"
            x2="22.6"
            y2="17.2"
            stroke="#241B2D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx={12.2 + pupil.x} cy={17.2 + pupil.y} r="1.6" fill="#1A1221" />
          <circle cx={19.8 + pupil.x} cy={17.2 + pupil.y} r="1.6" fill="#1A1221" />
          <circle cx={12.8 + pupil.x} cy={16.5 + pupil.y} r="0.55" fill="#FFFFFF" />
          <circle cx={20.4 + pupil.x} cy={16.5 + pupil.y} r="0.55" fill="#FFFFFF" />
        </>
      )}
      {/* Tiny beak */}
      <path d="M16 19.2L14.4 21.4L16 22.8L17.6 21.4L16 19.2Z" fill="#FF9E5E" />
    </svg>
  );
};

interface MascotIconProps {
  activeEgg: VisualEggId | null;
  howling?: boolean;
}

export const MascotIcon = ({ activeEgg, howling = false }: MascotIconProps) => {
  const prefersReduced = useReducedMotion();
  const variant =
    activeEgg === "full-moon-wolf"
      ? "wolf"
      : activeEgg === "midnight-owl"
      ? "owl"
      : activeEgg === "black-swan"
      ? "black-swan"
      : "swan";

  return (
    <Box
      sx={{
        position: "relative",
        display: "grid",
        placeItems: "center",
        width: "100%",
        height: "100%",
      }}
    >
      {/* Wolf moonlight howl pulse rings */}
      <AnimatePresence>
        {variant === "wolf" && howling && !prefersReduced && (
          <>
            {[0, 0.16, 0.32].map((delay) => (
              <motion.span
                key={delay}
                initial={{ scale: 0.9, opacity: 0.8 }}
                animate={{ scale: 2.8, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.95, delay, ease: "easeOut" }}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  border: "2px solid #C8D9FF",
                  pointerEvents: "none",
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.span
          key={variant}
          initial={prefersReduced ? false : { scale: 0.65, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { scale: 0.65, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 24 }}
          style={{ display: "grid", placeItems: "center" }}
        >
          {variant === "wolf" ? (
            <WolfIcon howling={howling} />
          ) : variant === "owl" ? (
            <OwlSvg />
          ) : variant === "black-swan" ? (
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                color: "#0D0810",
                fontSize: 23,
                filter: "drop-shadow(0 1px 2px rgba(176, 24, 62, 0.35))",
              }}
            >
              <GiSwan aria-hidden />
            </Box>
          ) : (
            <GiSwan aria-hidden />
          )}
        </motion.span>
      </AnimatePresence>
    </Box>
  );
};
