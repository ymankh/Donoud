import { useState } from "react";
import { Box, ButtonBase, Tooltip } from "@mui/material";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toast } from "react-toastify";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";

/**
 * Glowing gold Crescent Moon + gently swaying SVG Fanoos (Ramadan lantern).
 * Tapping swings the lantern and releases warm golden motes.
 */
export const RamadanFanoos = () => {
  const prefersReduced = useReducedMotion();
  const [burstId, setBurstId] = useState(0);
  const isEvening = new Date().getHours() >= 18 || new Date().getHours() < 5;

  const handleTap = () => {
    setBurstId((n) => n + 1);
    if (unlockEasterEgg("ramadan-fanoos", "navbar:fanoos")) {
      toast.info("Ramadan Kareem · رمضان كريم 🏮✨");
    } else {
      toast.info("Ramadan Kareem — may your lists be light and your heart full 🏮", {
        toastId: "ramadan-fanoos-tap",
      });
    }
  };

  return (
    <Tooltip title="Ramadan Kareem — tap the fanoos">
      <ButtonBase
        aria-label="Ramadan crescent and lantern"
        onClick={handleTap}
        sx={{
          position: "relative",
          width: 48,
          height: 44,
          borderRadius: "16px",
          overflow: "visible",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {/* Warm golden motes burst on tap */}
        <AnimatePresence>
          {burstId > 0 && !prefersReduced && (
            <Box
              key={burstId}
              aria-hidden
              sx={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                overflow: "visible",
              }}
            >
              {[
                { x: -16, y: -20, delay: 0 },
                { x: 4, y: -26, delay: 0.05 },
                { x: 18, y: -18, delay: 0.1 },
                { x: -10, y: -12, delay: 0.08 },
                { x: 12, y: -24, delay: 0.12 },
              ].map((mote, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                  animate={{ x: mote.x, y: mote.y, opacity: 0, scale: 1.25 }}
                  transition={{ duration: 0.85, delay: mote.delay, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: "#FFE28A",
                    boxShadow: "0 0 8px #F5C351",
                  }}
                />
              ))}
            </Box>
          )}
        </AnimatePresence>

        {/* Crescent + Swaying Fanoos SVG */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  rotate: burstId > 0 ? [-11, 10, -7, 5, -4, 4] : [-4, 4, -4],
                }
          }
          transition={
            prefersReduced
              ? undefined
              : {
                  duration: 3.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          style={{
            transformOrigin: "top center",
            display: "grid",
            placeItems: "center",
            filter: isEvening
              ? "drop-shadow(0 0 10px rgba(245, 200, 92, 0.72))"
              : "drop-shadow(0 0 6px rgba(245, 200, 92, 0.5))",
          }}
        >
          <svg width="42" height="42" viewBox="0 0 44 44" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="fanoos-glow" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#FFF4C2" />
                <stop offset="65%" stopColor="#F5B942" />
                <stop offset="100%" stopColor="#C97A1B" />
              </radialGradient>
            </defs>
            {/* Gold Crescent Moon on the left */}
            <path
              d="M15.5 7.5C11.4 8.2 8.2 11.8 8.2 16.1C8.2 21 12.1 24.9 17 24.9C19.5 24.9 21.7 23.9 23.3 22.3C22.4 22.6 21.5 22.8 20.5 22.8C15.9 22.8 12.2 19.1 12.2 14.5C12.2 11.6 13.5 9.1 15.5 7.5Z"
              fill="#F5D06B"
            />
            {/* Tiny hanging chain */}
            <line x1="29" y1="3" x2="29" y2="11" stroke="#E8C26A" strokeWidth="1.5" />
            {/* Fanoos cap */}
            <path d="M24.5 14L29 10.5L33.5 14H24.5Z" fill="#E8C26A" />
            {/* Fanoos glowing stained-glass body */}
            <path
              d="M24 14.5H34L36.2 22.5L32.8 32.5H25.2L21.8 22.5L24 14.5Z"
              fill="url(#fanoos-glow)"
              stroke="#F5D06B"
              strokeWidth="1.3"
            />
            {/* Geometric teal & gold panes */}
            <path d="M29 14.5V32.5M22.8 22.5H35.2" stroke="#6E4412" strokeWidth="1" opacity="0.7" />
            <circle cx="29" cy="22.5" r="2.6" fill="#5CE1D6" opacity="0.82" />
            {/* Fanoos base */}
            <path d="M24.5 32.5H33.5L34.5 36H23.5L24.5 32.5Z" fill="#E8C26A" />
          </svg>
        </motion.div>
      </ButtonBase>
    </Tooltip>
  );
};
