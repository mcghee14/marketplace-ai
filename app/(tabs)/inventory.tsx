import { View, Text } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function InventoryScreen() {
  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 items-center justify-center gap-4">
        <Text className="text-3xl font-bold text-foreground">Inventory</Text>
        <Text className="text-base text-muted text-center">
          Manage your product inventory and listings
        </Text>
      </View>
    </ScreenContainer>
  );
}
