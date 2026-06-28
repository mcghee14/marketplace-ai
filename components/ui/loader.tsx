import { View, ActivityIndicator, Text } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface LoaderProps {
  size?: "small" | "large";
  message?: string;
  fullScreen?: boolean;
}

export function Loader({ size = "large", message, fullScreen = false }: LoaderProps) {
  const colors = useColors();

  const content = (
    <View className="items-center justify-center gap-4">
      <ActivityIndicator size={size} color={colors.primary} />
      {message && <Text className="text-base text-muted text-center">{message}</Text>}
    </View>
  );

  if (fullScreen) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {content}
      </View>
    );
  }

  return content;
}
