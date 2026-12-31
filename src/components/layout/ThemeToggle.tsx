"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { DARK_THEME, LIGHT_THEME, THEME_KEY } from "@/lib/theme";

// The <html data-theme> attribute is the single source of truth.
// This watches it, so every toggle on the page stays in step.
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = () =>
  document.documentElement.getAttribute("data-theme") === DARK_THEME
    ? "dark"
    : "light";

// The server does not know the visitor's theme, so it renders an empty slot
const getServerSnapshot = () => null;

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Until the visitor chooses, follow the device setting when it changes
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const onChange = (event: MediaQueryListEvent) => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(THEME_KEY);
      } catch {}
      if (saved === "light" || saved === "dark") return;

      document.documentElement.setAttribute(
        "data-theme",
        event.matches ? DARK_THEME : LIGHT_THEME,
      );
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";

    document.documentElement.setAttribute(
      "data-theme",
      next === "dark" ? DARK_THEME : LIGHT_THEME,
    );
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }

  if (theme === null) {
    return <span className="inline-block h-8 w-8" aria-hidden="true" />;
  }

  const label =
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm btn-square"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
