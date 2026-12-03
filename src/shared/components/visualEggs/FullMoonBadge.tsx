import { Box, ButtonBase, Tooltip } from "@mui/material";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface FullMoonGraphicProps {
  size: number;
  idSuffix: string;
}

export const FullMoonSvg = ({ size, idSuffix }: FullMoonGraphicProps) => {
  const gradId = `full-moon-surface-${idSuffix}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="34%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#E9F0FF" />
          <stop offset="82%" stopColor="#B8C7E6" />
          <stop offset="100%" stopColor="#8597BE" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill={`url(#${gradId})`} />
      {/* Realistic lunar maria & craters */}
      <ellipse
        cx="33"
        cy="35"
        rx="13"
        ry="9.5"
        fill="#8E9EC4"
        opacity="0.34"
        transform="rotate(-18 33 35)"
      />
      <ellipse
        cx="59"
        cy="43"
        rx="14"
        ry="11"
        fill="#7E8FB8"
        opacity="0.3"
        transform="rotate(14 59 43)"
      />
      <circle cx="45" cy="65" r="9.5" fill="#7E8FB8" opacity="0.28" />
      <circle cx="67" cy="62" r="5.5" fill="#6F80AA" opacity="0.3" />
      <circle cx="26" cy="57" r="5" fill="#8597BE" opacity="0.26" />
      <circle cx="52" cy="23" r="4.5" fill="#92A3C7" opacity="0.26" />
      <circle
        cx="48"
        cy="48"
        r="44"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
    </svg>
  );
};

interface FullMoonBadgeProps {
  howling: boolean;
  onHowl: () => void;
}

/** Crisp glowing Full Moon displayed in the AppBar so it is 100% unobstructed on phones and desktop. */
export const FullMoonBadge = ({ howling, onHowl }: FullMoonBadgeProps) => {
  const prefersReduced = useReducedMotion();

  return (
    <Tooltip title="Full Moon — tap to howl">
      <ButtonBase
        aria-label="Full moon"
        onClick={onHowl}
        sx={{
          position: "relative",
          width: 44,
          height: 44,
          borderRadius: "50%",
          display: { xs: "grid", lg: "none" },
          placeItems: "center",
          flexShrink: 0,
          overflow: "visible",
        }}
      >
        <AnimatePresence>
          {howling && !prefersReduced && (
            <>
              {[0, 0.16].map((delay) => (
                <motion.span
                  key={delay}
                  initial={{ scale: 0.85, opacity: 0.75 }}
                  animate={{ scale: 2.3, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, delay, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    inset: 4,
                    borderRadius: "50%",
                    border: "1.5px solid #D8E6FF",
                    pointerEvents: "none",
                  }}
                />
              ))}
            </>
          )}
        </AnimatePresence>

        <motion.div
          animate={
            prefersReduced
              ? undefined
              : howling
              ? { scale: [1, 1.15, 1] }
              : { y: [0, -2, 0] }
          }
          transition={
            prefersReduced
              ? undefined
              : howling
              ? { duration: 0.65, ease: "easeOut" }
              : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
          }
          style={{
            display: "grid",
            placeItems: "center",
            filter: "drop-shadow(0 0 12px rgba(200, 222, 255, 0.75))",
          }}
        >
          <Box sx={{ position: "relative", display: "grid", placeItems: "center" }}>
            <FullMoonSvg size={30} idSuffix="navbar" />
          </Box>
        </motion.div>
      </ButtonBase>
    </Tooltip>
  );
};
