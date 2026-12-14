import { Dimensions } from "react-native";

/**
 * GymPass design tokens: "Mint & Ink".
 * Soft mint canvas, white cards, ink-black accents.
 * Change colours, fonts or sizing here and the whole app follows.
 */

export const colors = {
  // Surfaces
  bg: "#E9F0ED", // page canvas (soft mint)
  surface: "#FFFFFF", // cards
  surfaceInset: "#EFF5F2", // inputs and rows sitting on a card
  mint: "#D9EAE4", // chips, soft highlights
  track: "#D5E3DE", // progress tracks

  // Lines
  hairline: "rgba(17,19,21,0.07)",
  hairlineStrong: "rgba(17,19,21,0.16)",

  // Text
  ink: "#111315",
  textMuted: "#66736E",
  textDim: "#99A5A0",

  // Accent: ink black, with white on top of it
  accent: "#111315",
  onAccent: "#FFFFFF",

  // Tab bar
  tabBar: "#111315",
  tabActive: "#FFFFFF",
  tabInactive: "#8A9590",

  // States
  danger: "#C2503F",
  dangerSoft: "#FBE9E5",
};

export const fontFamilies = {
  sans: {
    300: "Manrope_300Light",
    400: "Manrope_400Regular",
    500: "Manrope_500Medium",
    600: "Manrope_600SemiBold",
    700: "Manrope_700Bold",
  },
} as const;

/** Text at or above this size is "display": one weight lighter for an airy look. */
export const DISPLAY_MIN_SIZE = 24;

/** Largest the user's system font size is allowed to enlarge text. */
export const MAX_FONT_MULTIPLIER = 1.15;

// ---------------------------------------------------------------------------
// Responsive scaling
// ---------------------------------------------------------------------------

const BASE_WIDTH = 390; // design reference width (a common modern phone)
const { width: screenWidth } = Dimensions.get("window");

// Keep the factor within a sane range so tiny and large phones stay balanced.
const factor = Math.min(Math.max(screenWidth / BASE_WIDTH, 0.86), 1.12);

/** Scale a size (font, padding, icon) to the current screen width. */
export const scale = (size: number) => Math.round(size * factor);

export const spacing = {
  xs: scale(4),
  sm: scale(8),
  md: scale(16),
  lg: scale(24),
  xl: scale(32),
};

export const radius = {
  sm: 14,
  md: 20,
  lg: 28,
  pill: 999,
};
