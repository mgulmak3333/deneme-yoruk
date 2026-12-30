import { buildLegacyTheme } from "sanity";

const darkColors = {
  bgPrimary: "#0D0E11",
  bgElevated: "#15171C",
  textPrimary: "#F3F4F6",
  textMuted: "#9CA3AF",
  accent: "#3B82F6",
};

export const yorukAdminTheme = buildLegacyTheme({
  "--black": darkColors.textPrimary,
  "--white": darkColors.bgPrimary,

  "--gray": darkColors.textMuted,
  "--gray-base": darkColors.textMuted,

  "--component-bg": darkColors.bgElevated,
  "--component-text-color": darkColors.textPrimary,

  "--brand-primary": darkColors.accent,

  "--default-button-color": darkColors.textPrimary,
  "--default-button-primary-color": darkColors.accent,
  "--default-button-success-color": "#16A34A",
  "--default-button-warning-color": "#D97706",
  "--default-button-danger-color": "#DC2626",

  "--main-navigation-color": darkColors.bgElevated,
  "--main-navigation-color--inverted": darkColors.textPrimary,

  "--focus-color": darkColors.accent,
});