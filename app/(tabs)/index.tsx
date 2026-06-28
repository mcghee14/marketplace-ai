import { ScrollView, Text, View, Pressable } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

export default function HomeScreen() {
  const { colorScheme, toggleTheme } = useThemeToggle();
  const colors = useColors();

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-3xl font-bold text-foreground">Marketplace AI</Text>
              <Text className="text-sm text-muted mt-1">Sell smarter, faster</Text>
            </View>

            {/* Theme Toggle */}
            <Pressable
              onPress={toggleTheme}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="p-2 rounded-lg bg-surface border border-border"
            >
              <IconSymbol
                name={colorScheme === "dark" ? "paperplane.fill" : "paperplane.fill"}
                size={24}
                color={colors.primary}
              />
            </Pressable>
          </View>

          {/* Quick Stats */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Quick Stats</Text>
            <View className="flex-row gap-3">
              <Card className="flex-1">
                <Text className="text-sm text-muted">Products</Text>
                <Text className="text-2xl font-bold text-foreground mt-1">0</Text>
              </Card>
              <Card className="flex-1">
                <Text className="text-sm text-muted">Listings</Text>
                <Text className="text-2xl font-bold text-foreground mt-1">0</Text>
              </Card>
            </View>
          </View>

          {/* Getting Started */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Getting Started</Text>

            <Card pressable className="gap-3">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-lg bg-primary items-center justify-center">
                  <IconSymbol name="camera.fill" size={20} color={colors.background} />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">Add Your First Product</Text>
                  <Text className="text-xs text-muted mt-1">Take photos and describe items</Text>
                </View>
              </View>
            </Card>

            <Card pressable className="gap-3">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-lg bg-primary items-center justify-center">
                  <IconSymbol name="list.bullet" size={20} color={colors.background} />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">Create Listings</Text>
                  <Text className="text-xs text-muted mt-1">Auto-generate listings with AI</Text>
                </View>
              </View>
            </Card>

            <Card pressable className="gap-3">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-lg bg-primary items-center justify-center">
                  <IconSymbol name="chart.bar.fill" size={20} color={colors.background} />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-foreground">Track Performance</Text>
                  <Text className="text-xs text-muted mt-1">Monitor sales and analytics</Text>
                </View>
              </View>
            </Card>
          </View>

          {/* CTA Button */}
          <Button size="lg" className="mt-4">
            Start Selling Now
          </Button>

          {/* Theme Info */}
          <Card className="bg-primary/10 border-primary/20">
            <Text className="text-xs text-muted">
              Current theme: <Text className="font-semibold text-foreground">{colorScheme}</Text>
            </Text>
            <Text className="text-xs text-muted mt-2">
              Tap the icon in the top right to toggle between light and dark mode.
            </Text>
          </Card>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
