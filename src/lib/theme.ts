export type AccentTheme =
  | "violet"
  | "blue"
  | "cyan"
  | "emerald"
  | "rose"
  | "amber"
  | "orange";

export const THEME_STORAGE_KEY = "trackora_accent";

export interface ThemeOption {
  id: AccentTheme;
  label: string;
  /** Swatch color for the picker */
  swatch: string;
  /** CSS variable values applied to document */
  vars: {
    brand300: string;
    brand400: string;
    brand500: string;
    brand600: string;
    brand700: string;
    brandRgb: string;
    secondaryRgb: string;
  };
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "violet",
    label: "Violet",
    swatch: "#8b5cf6",
    vars: {
      brand300: "#c4b5fd",
      brand400: "#a78bfa",
      brand500: "#8b5cf6",
      brand600: "#7c3aed",
      brand700: "#6d28d9",
      brandRgb: "139, 92, 246",
      secondaryRgb: "6, 182, 212",
    },
  },
  {
    id: "blue",
    label: "Blue",
    swatch: "#3b82f6",
    vars: {
      brand300: "#93c5fd",
      brand400: "#60a5fa",
      brand500: "#3b82f6",
      brand600: "#2563eb",
      brand700: "#1d4ed8",
      brandRgb: "59, 130, 246",
      secondaryRgb: "139, 92, 246",
    },
  },
  {
    id: "cyan",
    label: "Cyan",
    swatch: "#06b6d4",
    vars: {
      brand300: "#67e8f9",
      brand400: "#22d3ee",
      brand500: "#06b6d4",
      brand600: "#0891b2",
      brand700: "#0e7490",
      brandRgb: "6, 182, 212",
      secondaryRgb: "139, 92, 246",
    },
  },
  {
    id: "emerald",
    label: "Emerald",
    swatch: "#10b981",
    vars: {
      brand300: "#6ee7b7",
      brand400: "#34d399",
      brand500: "#10b981",
      brand600: "#059669",
      brand700: "#047857",
      brandRgb: "16, 185, 129",
      secondaryRgb: "59, 130, 246",
    },
  },
  {
    id: "rose",
    label: "Rose",
    swatch: "#f43f5e",
    vars: {
      brand300: "#fda4af",
      brand400: "#fb7185",
      brand500: "#f43f5e",
      brand600: "#e11d48",
      brand700: "#be123c",
      brandRgb: "244, 63, 94",
      secondaryRgb: "139, 92, 246",
    },
  },
  {
    id: "amber",
    label: "Amber",
    swatch: "#f59e0b",
    vars: {
      brand300: "#fcd34d",
      brand400: "#fbbf24",
      brand500: "#f59e0b",
      brand600: "#d97706",
      brand700: "#b45309",
      brandRgb: "245, 158, 11",
      secondaryRgb: "139, 92, 246",
    },
  },
  {
    id: "orange",
    label: "Orange",
    swatch: "#f97316",
    vars: {
      brand300: "#fdba74",
      brand400: "#fb923c",
      brand500: "#f97316",
      brand600: "#ea580c",
      brand700: "#c2410c",
      brandRgb: "249, 115, 22",
      secondaryRgb: "139, 92, 246",
    },
  },
];

export function isAccentTheme(value: string | null | undefined): value is AccentTheme {
  return THEME_OPTIONS.some((t) => t.id === value);
}

export function getThemeOption(id: AccentTheme): ThemeOption {
  return THEME_OPTIONS.find((t) => t.id === id) ?? THEME_OPTIONS[0];
}

export function applyTheme(id: AccentTheme) {
  if (typeof document === "undefined") return;
  const theme = getThemeOption(id);
  const root = document.documentElement;

  root.dataset.theme = id;
  root.style.setProperty("--brand-300", theme.vars.brand300);
  root.style.setProperty("--brand-400", theme.vars.brand400);
  root.style.setProperty("--brand-500", theme.vars.brand500);
  root.style.setProperty("--brand-600", theme.vars.brand600);
  root.style.setProperty("--brand-700", theme.vars.brand700);
  root.style.setProperty("--brand-rgb", theme.vars.brandRgb);
  root.style.setProperty("--brand-secondary-rgb", theme.vars.secondaryRgb);
  root.style.setProperty("--primary", theme.vars.brand500);
  root.style.setProperty("--accent", theme.vars.brand600);
  root.style.setProperty("--ring", theme.vars.brand500);
  root.style.setProperty("--glow", `rgba(${theme.vars.brandRgb}, 0.15)`);
}

export function readStoredTheme(): AccentTheme {
  if (typeof window === "undefined") return "violet";
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return isAccentTheme(stored) ? stored : "violet";
}
