import { useCallback } from "react";
import { useThemeContext } from "@/lib/theme-provider";
import { usePreferencesStore } from "@/lib/stores/preferences-store";

/**
 * Hook to toggle between light and dark mode
 * Syncs with preferences store for persistence
 */
export function useThemeToggle() {
  const { colorScheme, setColorScheme } = useThemeContext();
  const { setTheme } = usePreferencesStore();

  const toggleTheme = useCallback(() => {
    const newScheme = colorScheme === "dark" ? "light" : "dark";
    setColorScheme(newScheme);
    setTheme(newScheme);
  }, [colorScheme, setColorScheme, setTheme]);

  const setThemeMode = useCallback(
    (theme: "light" | "dark" | "auto") => {
      if (theme === "auto") {
        // Use system preference
        const systemScheme = require("react-native").useColorScheme() ?? "light";
        setColorScheme(systemScheme);
      } else {
        setColorScheme(theme);
      }
      setTheme(theme);
    },
    [setColorScheme, setTheme]
  );

  return {
    colorScheme,
    toggleTheme,
    setThemeMode,
  };
}
