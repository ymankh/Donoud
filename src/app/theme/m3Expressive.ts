import { alpha, createTheme } from "@mui/material/styles";
import type { Transition } from "framer-motion";

export const m3Tokens = {
  surface: "#161218",
  surfaceDim: "#141016",
  surfaceContainerLowest: "#100C12",
  surfaceContainerLow: "#1E1921",
  surfaceContainer: "#231D26",
  surfaceContainerHigh: "#2D2731",
  surfaceContainerHighest: "#38313D",
  onSurface: "#ECE0EF",
  onSurfaceVariant: "#CFC2D3",
  outline: "#988D9C",
  outlineVariant: "#4D4351",
  primary: "#F0B3F0",
  onPrimary: "#4A184C",
  primaryContainer: "#653166",
  onPrimaryContainer: "#FFD6FE",
  secondary: "#D8BEE0",
  onSecondary: "#3B2944",
  secondaryContainer: "#533F5B",
  onSecondaryContainer: "#F5DAFD",
  tertiary: "#FFB4AB",
  onTertiary: "#5C191A",
  tertiaryContainer: "#7B3030",
  onTertiaryContainer: "#FFDAD6",
  success: "#8EE5A8",
  successContainer: "#1E462D",
  warning: "#FFD08A",
  warningContainer: "#563D12",
  error: "#FFB4AB",
  errorContainer: "#732325",
} as const;

export const expressiveFontFamily =
  '"Plus Jakarta Sans", "Roboto", "Segoe UI", system-ui, -apple-system, sans-serif';

/** Shared layout constants. Bottom padding clears the floating phone nav bar (and the FAB). */
/**
 * Spread onto shared-layout (`layoutId`) indicators so they slide without cross-fading.
 * `layoutCrossfade` is supported at runtime but missing from framer-motion's public types.
 */
export const slideOnly = { layoutCrossfade: false } as Record<string, unknown>;

export const m3Layout = {
  pageBottomPadding: { xs: 16, md: 8 },
} as const;

export const m3Motion = {
  spatialSpring: {
    type: "spring",
    stiffness: 380,
    damping: 28,
    mass: 0.85,
  } satisfies Transition,
  expressiveSpring: {
    type: "spring",
    stiffness: 440,
    damping: 26,
    mass: 0.8,
  } satisfies Transition,
  gentleSpring: {
    type: "spring",
    stiffness: 280,
    damping: 26,
    mass: 0.9,
  } satisfies Transition,
  pageTransition: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { type: "spring", stiffness: 360, damping: 30, mass: 0.85 } satisfies Transition,
  },
} as const;

export const m3ExpressiveTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: m3Tokens.primary,
      light: m3Tokens.onPrimaryContainer,
      dark: m3Tokens.primaryContainer,
      contrastText: m3Tokens.onPrimary,
    },
    secondary: {
      main: m3Tokens.secondary,
      light: m3Tokens.onSecondaryContainer,
      dark: m3Tokens.secondaryContainer,
      contrastText: m3Tokens.onSecondary,
    },
    error: {
      main: m3Tokens.error,
      dark: m3Tokens.errorContainer,
      contrastText: "#561D1E",
    },
    warning: {
      main: m3Tokens.warning,
      dark: m3Tokens.warningContainer,
      contrastText: "#3C2800",
    },
    success: {
      main: m3Tokens.success,
      dark: m3Tokens.successContainer,
      contrastText: "#09391D",
    },
    info: {
      main: "#A9D4FF",
      contrastText: "#073255",
    },
    background: {
      default: m3Tokens.surface,
      paper: m3Tokens.surfaceContainer,
    },
    text: {
      primary: m3Tokens.onSurface,
      secondary: m3Tokens.onSurfaceVariant,
    },
    divider: alpha(m3Tokens.onSurface, 0.08),
  },
  shape: {
    borderRadius: 20,
  },
  typography: {
    fontFamily: expressiveFontFamily,
    h3: {
      fontFamily: expressiveFontFamily,
      fontWeight: 800,
      letterSpacing: "-0.03em",
      lineHeight: 1.1,
    },
    h4: {
      fontFamily: expressiveFontFamily,
      fontWeight: 800,
      letterSpacing: "-0.028em",
      lineHeight: 1.15,
    },
    h5: {
      fontFamily: expressiveFontFamily,
      fontWeight: 800,
      letterSpacing: "-0.022em",
      lineHeight: 1.2,
    },
    h6: {
      fontFamily: expressiveFontFamily,
      fontWeight: 700,
      letterSpacing: "-0.018em",
      lineHeight: 1.25,
    },
    subtitle1: {
      fontFamily: expressiveFontFamily,
      fontWeight: 700,
      letterSpacing: "-0.01em",
      lineHeight: 1.35,
    },
    subtitle2: {
      fontFamily: expressiveFontFamily,
      fontWeight: 700,
      letterSpacing: "0.005em",
      lineHeight: 1.35,
    },
    body1: {
      fontFamily: expressiveFontFamily,
      lineHeight: 1.55,
    },
    body2: {
      fontFamily: expressiveFontFamily,
      lineHeight: 1.5,
    },
    caption: {
      fontFamily: expressiveFontFamily,
      letterSpacing: "0.015em",
    },
    button: {
      fontFamily: expressiveFontFamily,
      fontWeight: 700,
      textTransform: "none",
      letterSpacing: "0.005em",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: m3Tokens.surface,
          backgroundImage: `radial-gradient(circle at 12% 0%, ${alpha(
            m3Tokens.primaryContainer,
            0.22
          )} 0%, transparent 42%), radial-gradient(circle at 88% 12%, ${alpha(
            m3Tokens.tertiaryContainer,
            0.14
          )} 0%, transparent 38%)`,
          backgroundAttachment: "fixed",
          color: m3Tokens.onSurface,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(m3Tokens.surfaceContainerLow, 0.84),
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          backgroundImage: "none",
          borderBottom: `1px solid ${alpha(m3Tokens.onSurface, 0.06)}`,
          boxShadow: "none",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: m3Tokens.surfaceContainer,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 28,
          backgroundColor: m3Tokens.surfaceContainerLow,
          border: "none",
          boxShadow: "none",
          backgroundImage: "none",
        },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&:focus-visible": {
            outline: `2px solid ${m3Tokens.primary}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 9999,
          paddingInline: 20,
          paddingBlock: 9,
          transition:
            "border-radius 180ms cubic-bezier(0.2, 0, 0, 1), transform 180ms cubic-bezier(0.2, 0, 0, 1), background-color 180ms ease",
          "&:active": {
            borderRadius: 14,
            transform: "scale(0.97)",
          },
        },
        sizeLarge: {
          paddingInline: 26,
          paddingBlock: 12,
          fontSize: "0.96rem",
        },
        sizeSmall: {
          paddingInline: 14,
          paddingBlock: 6,
        },
        containedPrimary: {
          backgroundColor: m3Tokens.primary,
          color: m3Tokens.onPrimary,
          "&:hover": {
            backgroundColor: m3Tokens.onPrimaryContainer,
          },
        },
        outlined: {
          borderColor: alpha(m3Tokens.outline, 0.45),
          "&:hover": {
            borderColor: m3Tokens.primary,
            backgroundColor: alpha(m3Tokens.primary, 0.08),
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          transition:
            "border-radius 160ms cubic-bezier(0.2, 0, 0, 1), transform 160ms cubic-bezier(0.2, 0, 0, 1), background-color 160ms ease, color 160ms ease",
          "&:hover": {
            backgroundColor: alpha(m3Tokens.primary, 0.12),
          },
          "&:active": {
            borderRadius: 11,
            transform: "scale(0.92)",
          },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          width: 60,
          height: 60,
          backgroundColor: m3Tokens.primaryContainer,
          color: m3Tokens.onPrimaryContainer,
          boxShadow: `0 10px 28px ${alpha("#070409", 0.48)}`,
          transition:
            "border-radius 200ms cubic-bezier(0.2, 0, 0, 1), transform 200ms cubic-bezier(0.2, 0, 0, 1), background-color 200ms ease",
          "&:hover": {
            backgroundColor: m3Tokens.primary,
            color: m3Tokens.onPrimary,
            borderRadius: 24,
            transform: "translateY(-2px) scale(1.03)",
          },
          "&:active": {
            borderRadius: 16,
            transform: "scale(0.95)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 9999,
          fontWeight: 700,
          letterSpacing: "0.01em",
        },
        colorPrimary: {
          backgroundColor: m3Tokens.primaryContainer,
          color: m3Tokens.onPrimaryContainer,
        },
        colorSuccess: {
          backgroundColor: m3Tokens.successContainer,
          color: m3Tokens.success,
        },
        colorWarning: {
          backgroundColor: m3Tokens.warningContainer,
          color: m3Tokens.warning,
        },
        colorError: {
          backgroundColor: m3Tokens.errorContainer,
          color: m3Tokens.error,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 28,
          backgroundColor: m3Tokens.surfaceContainerHigh,
          border: `1px solid ${alpha(m3Tokens.onSurface, 0.08)}`,
          boxShadow: `0 24px 56px ${alpha("#050307", 0.56)}`,
          padding: 4,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontWeight: 800,
          letterSpacing: "-0.02em",
          padding: "20px 24px 12px",
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: "12px 24px 20px",
          gap: 8,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          backgroundColor: m3Tokens.surfaceContainerHigh,
          border: `1px solid ${alpha(m3Tokens.onSurface, 0.08)}`,
          boxShadow: `0 14px 36px ${alpha("#050307", 0.52)}`,
          paddingBlock: 6,
          paddingInline: 6,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          paddingBlock: 10,
          paddingInline: 14,
          gap: 8,
          fontWeight: 500,
          "&:hover": {
            backgroundColor: alpha(m3Tokens.primary, 0.14),
          },
          "&.Mui-selected": {
            backgroundColor: alpha(m3Tokens.primaryContainer, 0.72),
            color: m3Tokens.onPrimaryContainer,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundColor: m3Tokens.surfaceContainerHigh,
          transition: "background-color 160ms ease, border-color 160ms ease",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: m3Tokens.outline,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: m3Tokens.onSurfaceVariant,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: m3Tokens.primary,
            borderWidth: 2,
          },
        },
      },
    },
    MuiAccordion: {
      defaultProps: {
        elevation: 0,
        disableGutters: true,
      },
      styleOverrides: {
        root: {
          borderRadius: "22px !important",
          backgroundColor: m3Tokens.surfaceContainerLow,
          border: "none",
          overflow: "visible",
          "& .MuiAccordionSummary-root": {
            borderRadius: "22px",
          },
          "&::before": {
            display: "none",
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 9999,
          backgroundColor: m3Tokens.surfaceContainerHighest,
        },
        bar: {
          borderRadius: 9999,
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: m3Tokens.outline,
          borderRadius: 10,
          "&.Mui-checked": {
            color: m3Tokens.primary,
          },
        },
      },
    },
  },
});
