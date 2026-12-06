import { useLayoutEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Box } from "@mui/material";
import { motion, useReducedMotion } from "framer-motion";
import { m3Tokens } from "@/app/theme/m3Expressive";

const flightDuration = 3.8;
const trail = ["#eafcff", "#c2ffe9", "#e1ceff", "#f9eeff", "#b2ebff", "#c2ffe9", "#e1ceff"];

const folds = [
  { shape: "75% 61%, 78% 43%, 85% 31%, 99% 30%, 87% 22%, 76% 23%, 64% 43%, 66% 61%", color: "#f4fffc" },
  { shape: "76% 23%, 85% 31%, 78% 43%, 75% 61%, 70% 58%, 70% 44%", color: "#b1cce9" },
  { shape: "85% 31%, 99% 30%, 89% 26%", color: "#ffcf9e" },
  { shape: "6% 56%, 47% 61%, 81% 55%, 71% 74%, 35% 79%", color: "#b5cce9" },
  { shape: "6% 56%, 48% 64%, 71% 74%, 35% 79%", color: "#8fa7cd" },
  { shape: "35% 79%, 48% 64%, 81% 55%, 71% 74%", color: "#e4f2ff" },
];

const openWing = "polygon(12% 19%, 43% 26%, 70% 62%, 39% 71%, 26% 51%)";
const foldedWing = "polygon(17% 43%, 43% 41%, 70% 62%, 39% 71%, 27% 57%)";

function PaperSwan({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          clipPath: "polygon(27% 8%, 55% 21%, 73% 62%, 45% 58%)",
          bgcolor: "#9fc8e3",
        }}
      />
      {folds.map(({ shape, color }) => (
        <Box key={shape} sx={{ position: "absolute", inset: 0, clipPath: `polygon(${shape})`, bgcolor: color }} />
      ))}
      <Box
        component={motion.div}
        initial={false}
        animate={{ clipPath: reducedMotion ? openWing : [foldedWing, openWing, foldedWing, openWing, foldedWing] }}
        transition={{ duration: flightDuration, ease: "easeInOut" }}
        sx={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(144deg, #ffffff 30%, #e2faff 49%, #809fcd 50%, #c4e7f6 72%)",
        }}
      />
      <Box sx={{ position: "absolute", left: "85%", top: "25%", width: "2%", height: "2%", borderRadius: "50%", bgcolor: "#405372" }} />
    </>
  );
}

function measureFlight(perch: HTMLElement) {
  const bounds = perch.getBoundingClientRect();
  const x = bounds.left + bounds.width / 2;
  const y = bounds.top + bounds.height / 2;
  const span = Math.max(0, window.innerWidth - x);
  const depth = Math.min(Math.max(0, window.innerHeight - y), 520);

  // Two curves carry the swan away from the badge and bring it back on a higher arc.
  const path = [
    `M ${x} ${y}`,
    `C ${x + span * 0.13} ${y + depth * 0.31}, ${x + span * 0.78} ${y + depth * 0.62}, ${x + span * 0.82} ${y + depth * 0.27}`,
    `C ${x + span * 0.87} ${y - depth * 0.09}, ${x + span * 0.29} ${y + depth * 0.22}, ${x} ${y}`,
  ].join(" ");

  return { x, y, width: bounds.width, height: bounds.height, offsetPath: `path("${path}")` };
}

export function SwanFlight({
  perch,
  coverPerch = true,
}: {
  perch: RefObject<HTMLButtonElement | null>;
  coverPerch?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [flight, setFlight] = useState<ReturnType<typeof measureFlight> | null>(null);

  useLayoutEffect(() => {
    const updateFlight = () => {
      if (perch.current) setFlight(measureFlight(perch.current));
    };
    updateFlight();
    window.addEventListener("resize", updateFlight);
    return () => window.removeEventListener("resize", updateFlight);
  }, [perch]);

  if (!flight) return null;

  const track = {
    position: "absolute",
    top: 0,
    left: 0,
    offsetPath: flight.offsetPath,
    offsetRotate: "0deg",
  } as const;

  return createPortal(
    <Box
      aria-hidden="true"
      data-swan-flight
      sx={{ position: "fixed", inset: 0, zIndex: (theme) => theme.zIndex.appBar + 2, pointerEvents: "none", overflow: "hidden" }}
    >
      {!reducedMotion && coverPerch && (
        <Box
          component={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: flightDuration, times: [0, 0.1, 0.88, 1] }}
          sx={{
            position: "absolute",
            left: flight.x,
            top: flight.y,
            width: flight.width,
            height: flight.height,
            translate: "-50% -50%",
            borderRadius: "14px",
            bgcolor: m3Tokens.primaryContainer,
            boxShadow: "inset 0 0 0 1px rgba(191, 229, 254, 0.48), 0 0 16px rgba(116, 186, 234, 0.36)",
          }}
        />
      )}
      {!reducedMotion && trail.map((color, i) => (
        <motion.span
          key={i}
          initial={{ offsetDistance: "0%", opacity: 0 }}
          animate={{ offsetDistance: "100%", opacity: [0, 0.9 - i * 0.1, 0.9 - i * 0.1, 0] }}
          transition={{
            duration: flightDuration,
            delay: 0.05 * (i + 1),
            ease: "easeInOut",
            opacity: {
              duration: flightDuration,
              delay: 0.05 * (i + 1),
              times: [0, 0.15, 0.78, 1],
            },
          }}
          style={{
            ...track,
            width: 7 - i * 0.65,
            height: 7 - i * 0.65,
            borderRadius: "28%",
            rotate: 45,
            backgroundColor: color,
            boxShadow: `0 0 10px 2px ${color}`,
          }}
        />
      ))}
      <Box
        component={motion.div}
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: reducedMotion ? "0%" : "100%" }}
        transition={{ duration: reducedMotion ? 0 : flightDuration, ease: "easeInOut" }}
        sx={{
          ...track,
          ...(reducedMotion && { offsetPath: "none", left: flight.x - 19, top: flight.y - 19 }),
          width: reducedMotion ? 38 : "clamp(72px, 14vw, 106px)",
          aspectRatio: "1",
        }}
      >
        <Box
          component={motion.div}
          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.27 }}
          animate={reducedMotion
            ? { opacity: [0, 1, 1, 0] }
            : {
                opacity: [0, 1, 1, 1, 1, 1, 0],
                scale: [0.27, 0.7, 1, 0.95, 0.91, 0.65, 0.27],
                rotate: [0, 13, 5, -12, 7, -2, 0],
                scaleX: [1, 1, 1, 0.15, -1, -1, -1],
              }}
          transition={reducedMotion
            ? { duration: 1.35, times: [0, 0.16, 0.72, 1] }
            : { duration: flightDuration, times: [0, 0.16, 0.37, 0.52, 0.61, 0.82, 1] }}
          sx={{
            position: "absolute",
            inset: 0,
            borderRadius: reducedMotion ? "14px" : undefined,
            bgcolor: reducedMotion ? "#233450" : undefined,
            filter: "drop-shadow(0 2px 4px #293b67) drop-shadow(0 0 9px rgba(151, 215, 248, 0.75))",
          }}
        >
          <PaperSwan reducedMotion={Boolean(reducedMotion)} />
        </Box>
      </Box>
    </Box>,
    document.body,
  );
}
