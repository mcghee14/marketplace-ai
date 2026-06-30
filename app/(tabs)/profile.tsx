import { ScrollView, View, Text, Image, Pressable, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "@/components/ui/settings-section";
import { SettingRow } from "@/components/ui/setting-row";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";
import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function ProfileScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user, loading, signOut } = useSupabaseAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/login");
    }
  }, [user, loading]);

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/auth/login");
        },
      },
    ]);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View className="bg-gradient-to-b from-primary/10 to-background px-6 py-8 gap-4">
          <View className="items-center gap-4">
            {/* Avatar */}
            <View className="w-24 h-24 rounded-full bg-primary items-center justify-center border-4 border-primary/20">
              <IconSymbol name="person.fill" size={48} color={colors.background} />
            </View>

            {/* User Info */}
            <View className="items-center gap-1">
              <Text className="text-2xl font-bold text-foreground">{user?.email?.split('@')[0] || 'User'}</Text>
              <Text className="text-sm text-muted">{user?.email}</Text>
            </View>

            {/* Edit Profile Button */}
            <Button variant="secondary" size="sm">
              Edit Profile
            </Button>
          </View>
        </View>

        <View className="gap-6 p-6">
          {/* Subscription Card */}
          <Card className="gap-4 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <View className="flex-row items-center justify-between">
              <View className="gap-1">
                <Text className="text-lg font-semibold text-foreground">Pro Plan</Text>
                <Text className="text-sm text-muted">Active until Dec 31, 2026</Text>
              </View>
              <View className="px-3 py-1 bg-primary rounded-full">
                <Text className="text-xs font-semibold text-white">Active</Text>
              </View>
            </View>

            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Monthly Price</Text>
                <Text className="text-sm font-semibold text-foreground">$9.99</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Renewal Date</Text>
                <Text className="text-sm font-semibold text-foreground">Dec 31, 2026</Text>
              </View>
            </View>

            <Button variant="ghost" size="sm">
              Manage Subscription
            </Button>
          </Card>

          {/* Stats Section */}
          <SettingsSection title="Your Stats" description="Performance overview">
            <View className="px-4 py-4 gap-4">
              <View className="flex-row gap-3">
                <View className="flex-1 gap-2">
                  <Text className="text-sm text-muted">Total Products</Text>
                  <Text className="text-2xl font-bold text-foreground">24</Text>
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-sm text-muted">Active Listings</Text>
                  <Text className="text-2xl font-bold text-foreground">18</Text>
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-sm text-muted">Total Sales</Text>
                  <Text className="text-2xl font-bold text-foreground">156</Text>
                </View>
              </View>
            </View>
          </SettingsSection>

          {/* Account Section */}
          <SettingsSection title="Account" description="Manage your account">
            <SettingRow
              label="Email Address"
              description="john@example.com"
              onPress={() => {}}
              value="→"
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Phone Number"
              description="Add a phone number"
              onPress={() => {}}
              value="→"
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Change Password"
              description="Update your password"
              onPress={() => {}}
              value="→"
            />
          </SettingsSection>

          {/* Verification Section */}
          <SettingsSection title="Verification" description="Verify your identity">
            <SettingRow
              label="Email Verified"
              description="Your email is verified"
              value="✓"
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Phone Verified"
              description="Add and verify phone number"
              onPress={() => {}}
              value="→"
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Identity Verification"
              description="Complete seller verification"
              onPress={() => {}}
              value="→"
            />
          </SettingsSection>

          {/* Payment Methods Section */}
          <SettingsSection title="Payment Methods" description="Manage how you receive payments">
            <SettingRow
              label="Bank Account"
              description="•••• •••• •••• 1234"
              onPress={() => {}}
              value="→"
            />
            <View className="border-t border-border" />
            <SettingRow
              label="Add Payment Method"
              description="Add a new payment method"
              onPress={() => {}}
              value="+"
            />
          </SettingsSection>

          {/* Logout Button */}
          <Button variant="secondary" size="lg" className="mt-4" onPress={handleSignOut}>
            Sign Out
          </Button>

          {/* Footer */}
          <View className="items-center gap-2 py-4">
            <Text className="text-xs text-muted">Member since January 2024</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
