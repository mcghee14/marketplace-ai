import { ScrollView, View, Text, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { SettingsSection } from "@/components/ui/settings-section";
import { SettingRow } from "@/components/ui/setting-row";
import { Button } from "@/components/ui/button";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { usePreferencesStore } from "@/lib/stores/preferences-store";
import { useState } from "react";

export default function SettingsScreen() {
  const { colorScheme, toggleTheme } = useThemeToggle();
  const {
    language,
    setLanguage,
    notificationsEnabled,
    setNotificationsEnabled,
    analyticsEnabled,
    setAnalyticsEnabled,
    dataCollectionEnabled,
    setDataCollectionEnabled,
  } = usePreferencesStore();

  const [selectedLanguage, setSelectedLanguage] = useState(language);

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    setLanguage(lang);
  };

  const handleExportData = () => {
    Alert.alert(
      "Export Data",
      "Your data will be exported as a JSON file and sent to your email.",
      [
        { text: "Cancel", onPress: () => {}, style: "cancel" },
        {
          text: "Export",
          onPress: () => {
            Alert.alert("Success", "Export initiated. Check your email for the file.");
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action cannot be undone. All your data will be permanently deleted.",
      [
        { text: "Cancel", onPress: () => {}, style: "cancel" },
        {
          text: "Delete",
          onPress: () => {
            Alert.alert("Account Deleted", "Your account has been deleted.");
          },
          style: "destructive",
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 py-4 border-b border-border">
          <Text className="text-3xl font-bold text-foreground">Settings</Text>
        </View>

        <View className="gap-6 p-6">
          {/* Appearance Section */}
          <SettingsSection title="Appearance" description="Customize how the app looks">
            <SettingRow
              label="Dark Mode"
              description="Automatically switch based on system preference"
              isToggle
              value={colorScheme === "dark"}
              onToggle={toggleTheme}
            />
          </SettingsSection>

          {/* Notifications Section */}
          <SettingsSection title="Notifications" description="Manage notification preferences">
            <SettingRow
              label="Push Notifications"
              description="Receive alerts about sales and activity"
              isToggle
              value={notificationsEnabled}
              onToggle={setNotificationsEnabled}
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Email Notifications"
              description="Receive weekly summaries and updates"
              isToggle
              value={true}
              onToggle={() => {}}
            />
          </SettingsSection>

          {/* Language Section */}
          <SettingsSection title="Language" description="Choose your preferred language">
            <SettingRow
              label="English"
              value={selectedLanguage === "en" ? "✓" : ""}
              onPress={() => handleLanguageChange("en")}
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Spanish"
              value={selectedLanguage === "es" ? "✓" : ""}
              onPress={() => handleLanguageChange("es")}
            />
            <View className="border-t border-border" />
            <SettingRow
              label="French"
              value={selectedLanguage === "fr" ? "✓" : ""}
              onPress={() => handleLanguageChange("fr")}
            />
          </SettingsSection>

          {/* Privacy Section */}
          <SettingsSection title="Privacy & Data" description="Control your data and privacy">
            <SettingRow
              label="Analytics"
              description="Help us improve with usage data"
              isToggle
              value={analyticsEnabled}
              onToggle={setAnalyticsEnabled}
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Data Collection"
              description="Allow collection for personalization"
              isToggle
              value={dataCollectionEnabled}
              onToggle={setDataCollectionEnabled}
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Privacy Policy"
              description="Review our privacy practices"
              onPress={() => {}}
              value="→"
            />
          </SettingsSection>

          {/* Data Management Section */}
          <SettingsSection title="Data Management" description="Export or delete your data">
            <Button
              variant="secondary"
              size="md"
              onPress={handleExportData}
              className="m-4"
            >
              Export My Data
            </Button>
            <Button
              variant="ghost"
              size="md"
              onPress={handleDeleteAccount}
              className="m-4"
            >
              Delete Account
            </Button>
          </SettingsSection>

          {/* About Section */}
          <SettingsSection title="About" description="App information">
            <SettingRow label="Version" value="1.0.0" />
            <View className="border-t border-border" />
            <SettingRow
              label="Terms of Service"
              description="Read our terms"
              onPress={() => {}}
              value="→"
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Help & Support"
              description="Contact our support team"
              onPress={() => {}}
              value="→"
            />
          </SettingsSection>

          {/* Logout Button */}
          <Button variant="secondary" size="lg" className="mt-4">
            Sign Out
          </Button>

          {/* Version Info */}
          <View className="items-center gap-2 py-4">
            <Text className="text-xs text-muted">Marketplace AI v1.0.0</Text>
            <Text className="text-xs text-muted">© 2026 Marketplace AI. All rights reserved.</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
