"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "heartos_theme";

interface PulseState {
  id: number;
  target: ThemeMode;
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: ThemeMode;
  mounted: boolean;
  setTheme: (mode: ThemeMode, origin?: { x: number; y: number }) => void;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);
  const [pulse, setPulse] = useState<PulseState | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  // Sync React state with the pre-hydration <head> script value
  useEffect(() => {
    const syncTimer = window.setTimeout(() => {
      const domTheme = document.documentElement.dataset.theme;
      if (domTheme === "dark" || domTheme === "light") {
        setThemeState(domTheme);
      } else {
        try {
          const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
          if (saved === "dark" || saved === "light") {
            document.documentElement.dataset.theme = saved;
            setThemeState(saved);
          } else {
            const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            const initial: ThemeMode = sysDark ? "dark" : "light";
            document.documentElement.dataset.theme = initial;
            setThemeState(initial);
          }
        } catch {
          document.documentElement.dataset.theme = "light";
        }
      }
      setMounted(true);
    }, 0);

    return () => window.clearTimeout(syncTimer);
  }, []);

  // Cross-tab theme sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        document.documentElement.dataset.theme = e.newValue;
        setThemeState(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Follow system preference changes if user hasn't explicitly chosen yet
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (!window.localStorage.getItem(THEME_STORAGE_KEY)) {
          const next: ThemeMode = e.matches ? "dark" : "light";
          document.documentElement.dataset.theme = next;
          setThemeState(next);
        }
      } catch {
        // ignore
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const applyTheme = useCallback((next: ThemeMode, origin?: { x: number; y: number }) => {
    const reduced = prefersReducedMotion();

    if (!reduced) {
      document.documentElement.classList.add("theme-transitioning");
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = window.setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }, 780);

      const x = origin?.x ?? window.innerWidth - 60;
      const y = origin?.y ?? 32;
      setPulse({ id: Date.now(), target: next, x, y });
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = window.setTimeout(() => {
        setPulse(null);
      }, 880);
    }

    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    setThemeState(next);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemeMode = theme === "dark" ? "light" : "dark";
      applyTheme(next, origin);
    },
    [theme, applyTheme]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, mounted, setTheme: applyTheme, toggleTheme }),
    [theme, mounted, applyTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      {/* Cinematic moonlight / sunrise ambient wash overlay */}
      {pulse && (
        <div
          key={pulse.id}
          aria-hidden="true"
          className={
            pulse.target === "dark"
              ? "theme-wash theme-wash-moon"
              : "theme-wash theme-wash-sun"
          }
          style={
            {
              "--wash-x": `${pulse.x}px`,
              "--wash-y": `${pulse.y}px`,
            } as React.CSSProperties
          }
        />
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
