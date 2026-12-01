// app/_components/theme.tsx
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { CSSProperties, ReactNode } from "react";
import { Toaster } from "sonner";
import { Moon, Sun } from "lucide-react";

export type Theme = "light" | "dark";
const STORAGE_KEY = "finsight-theme";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggle: () => {},
});

export const useTheme = () => useContext(ThemeContext);

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Light is the default. The real value is read from the page after mount, because a small
  // script in layout.tsx has already set the class on <html> before first paint.
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    setThemeState(
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    );

    // Keep several open tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const next: Theme = e.newValue === "dark" ? "dark" : "light";
      applyTheme(next);
      setThemeState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked (private mode); the choice still applies for this visit
    }
  }, []);

  const toggle = useCallback(() => {
    setTheme(
      document.documentElement.classList.contains("dark") ? "light" : "dark",
    );
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Light/dark switch. The look comes from CSS (dark: variants), so it is correct on the very
 * first paint even before React has hydrated; only aria-checked needs the state.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      suppressHydrationWarning
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-sage-300 bg-sage-200 transition-colors hover:border-sage-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha-400 ${className}`}
    >
      <Sun
        aria-hidden="true"
        className="absolute left-2 h-4 w-4 text-amber-600 transition-opacity dark:opacity-40"
      />
      <Moon
        aria-hidden="true"
        className="absolute right-2 h-4 w-4 text-sage-500 transition-colors dark:text-matcha-700"
      />
      <span
        aria-hidden="true"
        className="absolute left-0.5 h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-200 dark:translate-x-6"
      />
    </button>
  );
}

/** Toasts follow the theme through CSS variables defined in globals.css */
export function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{ duration: 4000 }}
      style={
        {
          "--normal-bg": "var(--toast-bg)",
          "--normal-border": "var(--toast-border)",
          "--normal-text": "var(--toast-text)",
          "--success-bg": "var(--toast-success-bg)",
          "--success-border": "var(--toast-success-border)",
          "--success-text": "var(--toast-success-text)",
          "--error-bg": "var(--toast-error-bg)",
          "--error-border": "var(--toast-error-border)",
          "--error-text": "var(--toast-error-text)",
        } as CSSProperties
      }
    />
  );
}
