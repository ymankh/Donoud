import {
  BarChartRounded,
  StickyNote2Rounded,
  TaskAltRounded,
} from "@mui/icons-material";
import { Box, ButtonBase, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { motion } from "framer-motion";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { m3Motion, m3Tokens, slideOnly } from "@/app/theme/m3Expressive";

const navItems = [
  { label: "Notes", value: "notes", path: "/notes", icon: StickyNote2Rounded },
  { label: "Tasks", value: "tasks", path: "/tasks", icon: TaskAltRounded },
  { label: "Stats", value: "stats", path: "/tasks/stats", icon: BarChartRounded },
] as const;

/** Width reserved for the navigation rail on expanded (md+) screens. */
export const NAV_RAIL_WIDTH = 88;

const useActiveValue = () => {
  const location = useLocation();
  if (location.pathname.includes("/tasks/stats")) return "stats";
  if (location.pathname.includes("/tasks")) return "tasks";
  if (location.pathname.startsWith("/notes")) return "notes";
  return null;
};

/** Floating bottom bar on compact screens. */
const NavBar = () => {
  const activeValue = useActiveValue();

  return (
    <Box
      component="nav"
      aria-label="Primary navigation"
      sx={{
        display: { xs: "block", md: "none" },
        position: "fixed",
        bottom: { xs: 14, sm: 18 },
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: (theme) => theme.zIndex.appBar,
        width: "min(360px, calc(100vw - 28px))",
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          alignItems: "center",
          p: 0.75,
          borderRadius: 9999,
          backgroundColor: alpha(m3Tokens.surfaceContainerHigh, 0.92),
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: `1px solid ${alpha(m3Tokens.onSurface, 0.08)}`,
          boxShadow: `0 14px 36px ${alpha("#060309", 0.5)}`,
        }}
      >
        {navItems.map(({ label, value, path, icon: Icon }) => {
          const isActive = activeValue === value;
          return (
            <ButtonBase
              key={value}
              component={RouterLink}
              to={path}
              aria-current={isActive ? "page" : undefined}
              sx={{
                textDecoration: "none",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.25,
                minHeight: 48,
                px: 1,
                borderRadius: 9999,
                color: isActive ? m3Tokens.onPrimaryContainer : m3Tokens.onSurfaceVariant,
                transition: "color 180ms ease",
                "&:hover": { color: m3Tokens.onSurface },
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="m3-active-nav-indicator"
                  {...slideOnly}
                  transition={m3Motion.expressiveSpring}
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 9999,
                    backgroundColor: m3Tokens.primaryContainer,
                    zIndex: 0,
                  }}
                />
              )}
              <Icon sx={{ fontSize: 21, position: "relative", zIndex: 1 }} />
              <Typography
                variant="caption"
                sx={{
                  position: "relative",
                  zIndex: 1,
                  fontSize: "0.72rem",
                  lineHeight: 1.1,
                  fontWeight: isActive ? 800 : 600,
                  letterSpacing: "0.015em",
                }}
              >
                {label}
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
};

/** M3 navigation rail on expanded screens. */
const NavRail = () => {
  const activeValue = useActiveValue();

  return (
    <Box
      component="nav"
      aria-label="Primary navigation"
      sx={{
        display: { xs: "none", md: "flex" },
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: NAV_RAIL_WIDTH,
        zIndex: (theme) => theme.zIndex.appBar + 1,
        flexDirection: "column",
        alignItems: "center",
        gap: 1.5,
        pt: 1.75,
        backgroundColor: m3Tokens.surface,
        borderRight: `1px solid ${alpha(m3Tokens.onSurface, 0.06)}`,
      }}
    >
      {navItems.map(({ label, value, path, icon: Icon }) => {
        const isActive = activeValue === value;
        return (
          <ButtonBase
            key={value}
            component={RouterLink}
            to={path}
            aria-current={isActive ? "page" : undefined}
            disableRipple
            sx={{
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 0.5,
              width: 72,
              py: 0.5,
              borderRadius: "16px",
              color: isActive ? m3Tokens.onSurface : m3Tokens.onSurfaceVariant,
              "&:hover .rail-indicator": {
                backgroundColor: isActive
                  ? m3Tokens.primaryContainer
                  : alpha(m3Tokens.onSurface, 0.08),
              },
              // Only the pill shows the focus ring (suppress the theme's ButtonBase outline).
              "&:focus-visible": { outline: "none" },
              "&.Mui-focusVisible .rail-indicator": {
                outline: `2px solid ${m3Tokens.primary}`,
                outlineOffset: 2,
              },
            }}
          >
            <Box
              className="rail-indicator"
              sx={{
                position: "relative",
                width: 56,
                height: 32,
                borderRadius: 9999,
                display: "grid",
                placeItems: "center",
                transition: "background-color 150ms ease",
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="m3-active-rail-indicator"
                  {...slideOnly}
                  transition={m3Motion.expressiveSpring}
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 9999,
                    backgroundColor: m3Tokens.primaryContainer,
                  }}
                />
              )}
              <Icon
                sx={{
                  fontSize: 22,
                  position: "relative",
                  color: isActive ? m3Tokens.onPrimaryContainer : "inherit",
                }}
              />
            </Box>
            <Typography
              variant="caption"
              sx={{ fontSize: "0.75rem", fontWeight: isActive ? 800 : 600, lineHeight: 1.2 }}
            >
              {label}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

const BottomNavigator = () => {
  const location = useLocation();
  if (location.pathname.startsWith("/notes/note/")) return null;
  return (
    <>
      <NavBar />
      <NavRail />
    </>
  );
};

export default BottomNavigator;
