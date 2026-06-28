import { View, Pressable } from "react-native";
import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  className?: string;
  pressable?: boolean;
}

export function Card({ children, onPress, className, pressable = false }: CardProps) {
  const baseClasses = "bg-surface rounded-lg border border-border p-4";

  if (pressable && onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View className={cn(baseClasses, className)}>{children}</View>
      </Pressable>
    );
  }

  return <View className={cn(baseClasses, className)}>{children}</View>;
}
