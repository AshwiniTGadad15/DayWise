import type { LucideIcon } from "lucide-react";

export type ThemePreference = "light" | "dark" | "system";

export type NavigationItem = {
  label: string;
  path: string;
  icon: LucideIcon;
};

export type FeatureDefinition = {
  title: string;
  eyebrow: string;
  description: string;
  icon: LucideIcon;
  inputLabel: string;
  inputPlaceholder: string;
  actionLabel: string;
  examples: string[];
};
