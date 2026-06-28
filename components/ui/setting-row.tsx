import { View, Text, Pressable, Switch } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface SettingRowProps {
  label: string;
  description?: string;
  onPress?: () => void;
  value?: string | boolean;
  isToggle?: boolean;
  onToggle?: (value: boolean) => void;
  disabled?: boolean;
  className?: string;
  rightElement?: React.ReactNode;
}

export function SettingRow({
  label,
  description,
  onPress,
  value,
  isToggle = false,
  onToggle,
  disabled = false,
  className,
  rightElement,
}: SettingRowProps) {
  const colors = useColors();

  const content = (
    <View className={cn("flex-row items-center justify-between px-4 py-3 gap-3", className)}>
      <View className="flex-1 gap-1">
        <Text className="text-base font-medium text-foreground">{label}</Text>
        {description && <Text className="text-sm text-muted">{description}</Text>}
      </View>

      {rightElement ? (
        rightElement
      ) : isToggle ? (
        <Switch
          value={typeof value === "boolean" ? value : false}
          onValueChange={onToggle}
          disabled={disabled}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.background}
        />
      ) : (
        <Text className="text-sm text-muted">{value}</Text>
      )}
    </View>
  );

  if (isToggle || !onPress) {
    return content;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          opacity: pressed && !disabled ? 0.7 : 1,
        },
      ]}
    >
      {content}
    </Pressable>
  );
}
