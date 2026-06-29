import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import { PlatformType } from "@/lib/_core/platform-connector";

export interface PlatformConnectionCardProps {
  platform: PlatformType;
  displayName: string;
  isConnected: boolean;
  accountName?: string;
  lastSyncedAt?: Date;
  syncStatus?: "idle" | "syncing" | "error";
  onConnect: () => void;
  onDisconnect: () => void;
  onManage?: () => void;
  isLoading?: boolean;
}

const PLATFORM_COLORS: Record<PlatformType, string> = {
  ebay: "#E53238",
  etsy: "#F1641E",
  mercari: "#FAFAFA",
  poshmark: "#2D2D2D",
  vinted: "#00B4A0",
};

const PLATFORM_ICONS: Record<PlatformType, string> = {
  ebay: "shopping-cart",
  etsy: "shopping-bag",
  mercari: "local-mall",
  poshmark: "favorite",
  vinted: "store",
};

export function PlatformConnectionCard({
  platform,
  displayName,
  isConnected,
  accountName,
  lastSyncedAt,
  syncStatus = "idle",
  onConnect,
  onDisconnect,
  onManage,
  isLoading = false,
}: PlatformConnectionCardProps) {
  const colors = useColors();

  const statusColor = isConnected
    ? colors.success
    : syncStatus === "error"
      ? colors.error
      : colors.muted;

  const statusText = isConnected
    ? "Connected"
    : syncStatus === "error"
      ? "Error"
      : "Not Connected";

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Never";

  return (
    <View
      className={cn(
        "rounded-lg border p-4",
        isConnected ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"
      )}
      style={{
        borderColor: isConnected ? colors.success : colors.border,
        backgroundColor: isConnected ? `${colors.success}10` : colors.surface,
      }}
    >
      {/* Header */}
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-3 flex-1">
          {/* Platform Icon */}
          <View
            className="h-12 w-12 items-center justify-center rounded-lg"
            style={{ backgroundColor: PLATFORM_COLORS[platform] }}
          >
            <MaterialIcons name={PLATFORM_ICONS[platform]} size={24} color="white" />
          </View>

          {/* Platform Info */}
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">{displayName}</Text>
            <View className="mt-1 flex-row items-center gap-2">
              <View
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: statusColor }}
              />
              <Text className="text-xs text-muted">{statusText}</Text>
            </View>
          </View>
        </View>

        {/* Sync Status Indicator */}
        {syncStatus === "syncing" && (
          <ActivityIndicator size="small" color={colors.primary} />
        )}
      </View>

      {/* Account Info */}
      {isConnected && accountName && (
        <View className="mb-3 bg-white rounded px-3 py-2">
          <Text className="text-xs text-muted mb-1">Account</Text>
          <Text className="text-sm font-medium text-foreground">{accountName}</Text>
        </View>
      )}

      {/* Last Sync */}
      {isConnected && (
        <View className="mb-3 flex-row justify-between">
          <Text className="text-xs text-muted">Last synced</Text>
          <Text className="text-xs font-medium text-foreground">{formattedSyncTime}</Text>
        </View>
      )}

      {/* Error Message */}
      {syncStatus === "error" && (
        <View className="mb-3 rounded bg-red-50 p-2">
          <Text className="text-xs text-red-600">
            Sync failed. Check your connection and try again.
          </Text>
        </View>
      )}

      {/* Action Buttons */}
      <View className="flex-row gap-2">
        {isConnected ? (
          <>
            {onManage && (
              <Pressable
                className="flex-1 rounded-lg border border-primary bg-white py-2"
                onPress={onManage}
                disabled={isLoading}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text className="text-center text-sm font-semibold text-primary">
                  Manage
                </Text>
              </Pressable>
            )}
            <Pressable
              className="flex-1 rounded-lg bg-red-50 py-2"
              onPress={onDisconnect}
              disabled={isLoading}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text className="text-center text-sm font-semibold text-red-600">
                Disconnect
              </Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            className="flex-1 rounded-lg py-2"
            style={{ backgroundColor: colors.primary }}
            onPress={onConnect}
            disabled={isLoading}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text className="text-center text-sm font-semibold text-white">
                Connect Account
              </Text>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}
