export const COLORS = {
  background: "#1d1f23",
  text: "#bec2c8",
  textSecondary: "rgba(190, 194, 200, 0.65)",
  textMuted: "rgba(190, 194, 200, 0.42)",
  icon: "#bec2c8",
  iconMuted: "rgba(190, 194, 200, 0.50)",
  accent: "#dc0000",
  accentGlowStrong: "rgba(220, 0, 0, 0.38)",
  accentGlowMedium: "rgba(220, 0, 0, 0.22)",
  accentGlowSoft: "rgba(220, 0, 0, 0.12)",
  accentGlowFade: "rgba(220, 0, 0, 0)",
  glassFill: "rgba(255, 255, 255, 0.08)",
  glassFillSubtle: "rgba(255, 255, 255, 0.06)",
  glassFillElevated: "rgba(255, 255, 255, 0.10)",
  glassBorder: "rgba(255, 255, 255, 0.12)",
} as const;

export const GLASS = {
  borderRadius: 24,
  borderWidth: 1,
  blurIntensity: 68,
  blurIntensityStrong: 85,
  shadow: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.36,
    shadowRadius: 24,
    elevation: 12,
  },
} as const;

export const SPACING = {
  screenX: 20,
  sectionGap: 24,
  cardGap: 16,
  rowGap: 12,
} as const;
