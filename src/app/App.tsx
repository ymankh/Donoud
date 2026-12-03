import { useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import Navbar from "./layout/Navbar";
import BottomNavigator, { NAV_RAIL_WIDTH } from "./layout/BottomNavigator";
import { BrowserRouter, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import { MotionConfig } from "framer-motion";

import { alpha, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import GlobalStyles from "@mui/material/GlobalStyles";
import AppRoutes from "./routes";
import {
  expressiveFontFamily,
  m3ExpressiveTheme,
  m3Tokens,
} from "./theme/m3Expressive";
import {
  recordMessageHistory,
  unlockEasterEgg,
} from "@/shared/utils/engagementTracker";
import { useActiveVisualEgg } from "@/shared/hooks/useActiveVisualEgg";
import { AmbientEffectsLayer } from "@/shared/components/visualEggs/AmbientEffectsLayer";

import "react-toastify/dist/ReactToastify.css";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

const mdxDarkVars = {
  "--baseBase": m3Tokens.surfaceContainerLow,
  "--baseBgSubtle": m3Tokens.surfaceContainer,
  "--baseBg": m3Tokens.surfaceContainerHigh,
  "--baseBgHover": m3Tokens.surfaceContainerHighest,
  "--baseBgActive": alpha(m3Tokens.primaryContainer, 0.72),
  "--baseLine": alpha(m3Tokens.outlineVariant, 0.45),
  "--baseBorder": alpha(m3Tokens.outlineVariant, 0.5),
  "--baseBorderHover": m3Tokens.outline,
  "--baseSolid": m3Tokens.primary,
  "--baseSolidHover": m3Tokens.onPrimaryContainer,
  "--baseText": m3Tokens.onSurfaceVariant,
  "--baseTextContrast": m3Tokens.onSurface,
  "--accentBase": m3Tokens.primaryContainer,
  "--accentBgSubtle": alpha(m3Tokens.primaryContainer, 0.4),
  "--accentBg": m3Tokens.primaryContainer,
  "--accentBgHover": alpha(m3Tokens.primary, 0.25),
  "--accentBgActive": m3Tokens.primary,
  "--accentLine": m3Tokens.primary,
  "--accentBorder": m3Tokens.primary,
  "--accentBorderHover": m3Tokens.onPrimaryContainer,
  "--accentSolid": m3Tokens.primary,
  "--accentSolidHover": m3Tokens.onPrimaryContainer,
  "--accentText": m3Tokens.primary,
  "--accentTextContrast": m3Tokens.onPrimaryContainer,
  "--admonitionTipBg": alpha(m3Tokens.successContainer, 0.5),
  "--admonitionTipBorder": m3Tokens.success,
  "--font-body": expressiveFontFamily,
  "--radius-small": "10px",
  "--radius-medium": "14px",
  "--radius-large": "18px",
} as const;

const AppShell = () => {
  const { pathname } = useLocation();
  const isEditor = pathname.startsWith("/notes/note/");
  const { activeEgg } = useActiveVisualEgg();
  return (
    <>
      <AmbientEffectsLayer activeEgg={activeEgg} />
      <Box
        sx={{
          pl: { md: isEditor ? 0 : `${NAV_RAIL_WIDTH}px` },
          ...(activeEgg === "let-it-snow"
            ? {
                "& .MuiCard-root": {
                  borderTop: "3px solid rgba(235, 245, 255, 0.72)",
                },
              }
            : {}),
        }}
      >
        <Navbar />
        <Box component="main">
          <AppRoutes />
        </Box>
      </Box>
      <BottomNavigator />
    </>
  );
};

function App() {
  useEffect(() => {
    type ToastType = "success" | "info" | "warning" | "error";
    type ToastMethod = (...args: unknown[]) => unknown;

    const getMessage = (value: unknown): string => {
      if (typeof value === "string") return value;
      if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
      }
      return "[non-text toast message]";
    };

    const wrap = (
      methodName: ToastType,
      original: ToastMethod
    ): ToastMethod => {
      return (...args: unknown[]) => {
        const message = getMessage(args[0]);
        recordMessageHistory({
          message,
          type: methodName,
          source: `toast:${methodName}`,
        });
        return original(...args);
      };
    };

    const originalSuccess = toast.success as ToastMethod;
    const originalInfo = toast.info as ToastMethod;
    const originalWarning = toast.warning as ToastMethod;
    const originalError = toast.error as ToastMethod;

    toast.success = wrap("success", originalSuccess) as typeof toast.success;
    toast.info = wrap("info", originalInfo) as typeof toast.info;
    toast.warning = wrap("warning", originalWarning) as typeof toast.warning;
    toast.error = wrap("error", originalError) as typeof toast.error;

    return () => {
      toast.success = originalSuccess as typeof toast.success;
      toast.info = originalInfo as typeof toast.info;
      toast.warning = originalWarning as typeof toast.warning;
      toast.error = originalError as typeof toast.error;
    };
  }, []);

  useEffect(() => {
    const now = new Date();
    const isBirthday = now.getMonth() === 1 && now.getDate() === 17; // February 17
    if (!isBirthday) return;

    const shownKey = `birthday-toast-${now.getFullYear()}-02-17`;
    if (sessionStorage.getItem(shownKey)) return;

    const message =
      "Happy birthday! The swan baked you a cake. It's mostly breadcrumbs. 🎂";
    toast.success(message);
    unlockEasterEgg("birthday-toast", "app:birthday");
    sessionStorage.setItem(shownKey, "true");
  }, []);

  useEffect(() => {
    const now = new Date();
    const inMidnightWindow = now.getHours() === 0 && now.getMinutes() < 5;
    if (!inMidnightWindow) return;

    const dayKey = now.toISOString().slice(0, 10);
    const shownKey = `night-owl-toast-${dayKey}`;
    if (sessionStorage.getItem(shownKey)) return;

    const message =
      "You caught the swan in pajamas. Midnight check-in logged. 🌙";
    toast.info(message);
    unlockEasterEgg("night-owl", "app:night-owl");
    sessionStorage.setItem(shownKey, "true");
  }, []);

  return (
    <ThemeProvider theme={m3ExpressiveTheme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          ":root": {
            "--toastify-color-dark": m3Tokens.surfaceContainerHighest,
            "--toastify-text-color-dark": m3Tokens.onSurface,
            "--toastify-color-success": m3Tokens.success,
            "--toastify-color-warning": m3Tokens.warning,
            "--toastify-color-error": m3Tokens.error,
            "--toastify-color-info": m3Tokens.primary,
            "--toastify-color-progress-dark": m3Tokens.primary,
            "--toastify-icon-color-success": m3Tokens.success,
            "--toastify-icon-color-warning": m3Tokens.warning,
            "--toastify-icon-color-error": m3Tokens.error,
            "--toastify-icon-color-info": m3Tokens.primary,
          },
          "#root": { minHeight: "100vh", position: "relative", zIndex: 0 },
          // Visible focus for custom interactive elements that don't use ButtonBase.
          "[role='button'][tabindex]:focus-visible, [role='link'][tabindex]:focus-visible":
            {
              outline: `2px solid ${m3Tokens.primary}`,
              outlineOffset: "2px",
            },
          // Honour the OS "reduce motion" setting for CSS transitions/animations too.
          "@media (prefers-reduced-motion: reduce)": {
            "*, *::before, *::after": {
              animationDuration: "0.01ms !important",
              animationIterationCount: "1 !important",
              transitionDuration: "0.01ms !important",
              scrollBehavior: "auto !important",
            },
          },
          ".Toastify__toast-container": {
            padding: "8px 12px",
          },
          // Keep undo snackbars above the floating bottom navigation on phones.
          "@media (max-width: 899.95px)": {
            ".Toastify__toast-container--bottom-center": {
              bottom: "calc(84px + env(safe-area-inset-bottom)) !important",
            },
          },
          ".Toastify__toast": {
            borderRadius: "20px !important",
            backgroundColor: `${m3Tokens.surfaceContainerHighest} !important`,
            color: `${m3Tokens.onSurface} !important`,
            border: `1px solid ${alpha(m3Tokens.onSurface, 0.08)}`,
            boxShadow: `0 16px 40px ${alpha("#050307", 0.55)}`,
            fontFamily: expressiveFontFamily,
            fontWeight: 600,
            fontSize: "0.9rem",
            padding: "12px 16px",
          },
          ".Toastify__close-button": {
            color: m3Tokens.onSurfaceVariant,
            opacity: 0.75,
          },
          ".mdxeditor, .mdxeditor-popup-container": {
            ...mdxDarkVars,
            fontFamily: expressiveFontFamily,
            color: m3Tokens.onSurface,
          },
          ".mdxeditor": {
            backgroundColor: "transparent",
          },
          ".mdxeditor-toolbar, .mdxeditor [role='toolbar']": {
            backgroundColor: `${m3Tokens.surfaceContainerHigh} !important`,
            borderRadius: "18px !important",
            padding: "6px 8px !important",
            gap: "4px",
            border: "none !important",
            boxShadow: "none !important",
            marginBottom: "12px",
          },
          ".mdxeditor [role='toolbar'] button": {
            borderRadius: "12px !important",
            color: `${m3Tokens.onSurface} !important`,
            transition: "background-color 150ms ease, color 150ms ease",
          },
          ".mdxeditor [role='toolbar'] button:hover": {
            backgroundColor: `${m3Tokens.surfaceContainerHighest} !important`,
          },
          ".mdxeditor [role='toolbar'] button:focus-visible, .mdxeditor [role='toolbar'] [role='combobox']:focus-visible":
            {
              outline: `2px solid ${m3Tokens.primary} !important`,
              outlineOffset: "2px",
            },
          ".mdxeditor [role='toolbar'] button[data-state='on'], .mdxeditor [role='toolbar'] button[aria-pressed='true']":
            {
              backgroundColor: `${m3Tokens.primaryContainer} !important`,
              color: `${m3Tokens.onPrimaryContainer} !important`,
            },
          ".mdxeditor [role='toolbar'] [role='combobox']": {
            backgroundColor: `${m3Tokens.surfaceContainerHighest} !important`,
            color: `${m3Tokens.onSurface} !important`,
            borderRadius: "12px !important",
            border: "none !important",
          },
          ".mdxeditor-popup-container [role='listbox'], .mdxeditor-popup-container [role='menu'], .mdxeditor-popup-container [role='dialog'], .mdxeditor-popup-container [data-radix-popper-content-wrapper] > div":
            {
              backgroundColor: `${m3Tokens.surfaceContainerHigh} !important`,
              color: `${m3Tokens.onSurface} !important`,
              borderRadius: "18px !important",
              border: `1px solid ${alpha(m3Tokens.onSurface, 0.08)} !important`,
              boxShadow: `0 16px 40px ${alpha("#050307", 0.55)} !important`,
            },
          ".mdxeditor-popup-container [role='option'], .mdxeditor-popup-container [role='menuitem']":
            {
              color: `${m3Tokens.onSurface} !important`,
              borderRadius: "12px !important",
              minHeight: "44px !important",
              display: "flex !important",
              alignItems: "center !important",
            },
          ".mdxeditor-popup-container [role='option'][data-highlighted], .mdxeditor-popup-container [role='menuitem'][data-highlighted]":
            {
              backgroundColor: `${alpha(m3Tokens.primary, 0.16)} !important`,
              color: `${m3Tokens.onPrimaryContainer} !important`,
            },
          ".mdxeditor-root-contenteditable": {
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            fontFamily: expressiveFontFamily,
          },
          ".mdxeditor-root-contenteditable > div": {
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
          },
          // Only the root editable fills the page; nested (table cell) editors stay intrinsic.
          '.mdxeditor-root-contenteditable > div > [contenteditable="true"]': {
            flex: 1,
            minHeight: "100%",
            outline: "none",
            color: m3Tokens.onSurface,
            caretColor: m3Tokens.primary,
            lineHeight: 1.65,
            fontSize: "0.98rem",
          },
          ".mdxeditor-root-contenteditable p, .mdxeditor-root-contenteditable li, .mdxeditor-root-contenteditable span":
            {
              color: m3Tokens.onSurface,
            },
          ".mdxeditor-root-contenteditable h1, .mdxeditor-root-contenteditable h2, .mdxeditor-root-contenteditable h3, .mdxeditor-root-contenteditable h4, .mdxeditor-root-contenteditable h5, .mdxeditor-root-contenteditable h6":
            {
              color: m3Tokens.onSurface,
              fontFamily: expressiveFontFamily,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 1.25,
            },
          ".mdxeditor-root-contenteditable h1": {
            fontSize: "1.75rem",
            marginBlock: "0.5em 0.35em",
          },
          ".mdxeditor-root-contenteditable h2": {
            fontSize: "1.4rem",
            marginBlock: "0.5em 0.3em",
          },
          ".mdxeditor-root-contenteditable h3": {
            fontSize: "1.18rem",
            marginBlock: "0.45em 0.25em",
          },
          ".mdxeditor-root-contenteditable blockquote": {
            borderLeft: `3px solid ${m3Tokens.primary}`,
            backgroundColor: alpha(m3Tokens.primaryContainer, 0.18),
            borderRadius: "0 14px 14px 0",
            padding: "10px 16px",
            marginInline: 0,
            color: m3Tokens.onSurfaceVariant,
          },
          ".mdxeditor-root-contenteditable code": {
            backgroundColor: m3Tokens.surfaceContainerHighest,
            color: m3Tokens.onPrimaryContainer,
            padding: "2px 7px",
            borderRadius: "8px",
            fontSize: "0.88em",
          },
          ".mdxeditor-root-contenteditable pre": {
            backgroundColor: m3Tokens.surfaceContainerLowest,
            borderRadius: "16px",
            padding: "14px 16px",
            overflowX: "auto",
          },
          ".mdxeditor-root-contenteditable pre code": {
            backgroundColor: "transparent",
            padding: 0,
          },
          ".mdxeditor-root-contenteditable table": {
            borderCollapse: "collapse",
            width: "100%",
            marginBlock: "12px",
            borderRadius: "14px",
            overflow: "hidden",
          },
          ".mdxeditor-root-contenteditable th, .mdxeditor-root-contenteditable td":
            {
              border: `1px solid ${alpha(m3Tokens.outlineVariant, 0.5)}`,
              padding: "8px 12px",
              color: m3Tokens.onSurface,
            },
          ".mdxeditor-root-contenteditable th": {
            backgroundColor: m3Tokens.surfaceContainerHigh,
            fontWeight: 700,
          },
          ".mdxeditor-root-contenteditable hr": {
            border: "none",
            borderTop: `1px solid ${alpha(m3Tokens.outlineVariant, 0.5)}`,
            marginBlock: "16px",
          },
          ".mdxeditor-root-contenteditable a": {
            color: m3Tokens.primary,
            textDecorationColor: alpha(m3Tokens.primary, 0.5),
          },
          ".mdxeditor-root-contenteditable [contenteditable='true']::placeholder":
            {
              color: "rgba(236, 224, 239, 0.45)",
            },
        }}
      />
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ToastContainer position="top-center" theme="dark" hideProgressBar />
          <AppShell />
        </BrowserRouter>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
