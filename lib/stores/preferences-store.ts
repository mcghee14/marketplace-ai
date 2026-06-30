import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface PreferencesStore {
  theme: "light" | "dark" | "auto";
  language: string;
  notificationsEnabled: boolean;
  analyticsEnabled: boolean;

  // Actions
  setTheme: (theme: "light" | "dark" | "auto") => void;
  setLanguage: (language: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setAnalyticsEnabled: (enabled: boolean) => void;
  reset: () => void;
}

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set) => ({
      theme: "auto",
      language: "en",
      notificationsEnabled: true,
      analyticsEnabled: true,

      setTheme: (theme) => set({ theme }),

      setLanguage: (language) => set({ language }),

      setNotificationsEnabled: (notificationsEnabled) =>
        set({ notificationsEnabled }),

      setAnalyticsEnabled: (analyticsEnabled) => set({ analyticsEnabled }),

      reset: () =>
        set({
          theme: "auto",
          language: "en",
          notificationsEnabled: true,
          analyticsEnabled: true,
        }),
    }),
    {
      name: "preferences-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
