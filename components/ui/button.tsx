import { Pressable, Text, View } from "react-native";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

interface ButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: React.ReactNode;
  isLoading?: boolean;
}

export function Button({
  onPress,
  disabled = false,
  variant = "primary",
  size = "md",
  className,
  children,
  isLoading = false,
}: ButtonProps) {
  const handlePress = async () => {
    if (disabled || isLoading) return;

    // Haptic feedback
    if (Platform.OS !== "web") {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // Haptics not available
      }
    }

    onPress?.();
  };

  const baseClasses = "flex-row items-center justify-center rounded-lg font-semibold";

  const variantClasses = {
    primary: "bg-primary",
    secondary: "bg-surface border border-border",
    ghost: "bg-transparent",
  };

  const sizeClasses = {
    sm: "px-3 py-2 text-sm",
    md: "px-4 py-3 text-base",
    lg: "px-6 py-4 text-lg",
  };

  const textColorClasses = {
    primary: "text-white",
    secondary: "text-foreground",
    ghost: "text-primary",
  };

  const disabledClasses = disabled || isLoading ? "opacity-50" : "";

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || isLoading}
      style={({ pressed }) => [
        {
          transform: [{ scale: pressed && !disabled ? 0.97 : 1 }],
          opacity: pressed && !disabled ? 0.9 : 1,
        },
      ]}
    >
      <View
        className={cn(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          disabledClasses,
          className
        )}
      >
        {isLoading ? (
          <Text className={cn("animate-pulse", textColorClasses[variant])}>●</Text>
        ) : (
          <Text className={cn(textColorClasses[variant], "font-semibold")}>
            {children}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
