import { View, Text } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function AnalyticsScreen() {
  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 items-center justify-center gap-4">
        <Text className="text-3xl font-bold text-foreground">Analytics</Text>
        <Text className="text-base text-muted text-center">
          Track your sales and performance metrics
        </Text>
      </View>
    </ScreenContainer>
  );
}
