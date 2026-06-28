import { View, Text } from "react-native";
import { cn } from "@/lib/utils";

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function SettingsSection({
  title,
  description,
  children,
  className,
}: SettingsSectionProps) {
  return (
    <View className={cn("gap-3", className)}>
      <View className="px-4 gap-1">
        <Text className="text-lg font-semibold text-foreground">{title}</Text>
        {description && <Text className="text-sm text-muted">{description}</Text>}
      </View>
      <View className="bg-surface rounded-lg border border-border overflow-hidden">
        {children}
      </View>
    </View>
  );
}
