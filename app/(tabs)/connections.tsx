import { ScrollView, View, Text, Pressable, Alert } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { PlatformConnectionCard } from "@/components/platform-connection-card";
import { usePlatformConnectionsStore } from "@/lib/stores/platform-connections-store";
import { PlatformType } from "@/lib/_core/platform-connector";
import { useColors } from "@/hooks/use-colors";
import { MaterialIcons } from "@expo/vector-icons";

const PLATFORMS: Array<{
  id: PlatformType;
  name: string;
  description: string;
}> = [
  {
    id: "ebay",
    name: "eBay",
    description: "Sell on eBay with automatic inventory sync",
  },
  {
    id: "etsy",
    name: "Etsy",
    description: "Reach Etsy's creative marketplace",
  },
  {
    id: "mercari",
    name: "Mercari",
    description: "List items on Mercari",
  },
  {
    id: "poshmark",
    name: "Poshmark",
    description: "Fashion marketplace for resellers",
  },
  {
    id: "vinted",
    name: "Vinted",
    description: "European secondhand marketplace",
  },
];

export default function ConnectionsScreen() {
  const colors = useColors();
  const store = usePlatformConnectionsStore();
  const [loadingPlatform, setLoadingPlatform] = useState<PlatformType | null>(null);

  const handleConnect = (platform: PlatformType) => {
    setLoadingPlatform(platform);
    // TODO: Implement OAuth flow
    // 1. Generate OAuth state
    // 2. Open web browser with OAuth URL
    // 3. Handle callback with authorization code
    // 4. Exchange code for token
    // 5. Store token securely
    // 6. Update store with connection

    // For now, show placeholder
    Alert.alert(
      "Coming Soon",
      `${platform.toUpperCase()} OAuth integration is being configured. Please check back soon!`
    );
    setLoadingPlatform(null);
  };

  const handleDisconnect = (platform: PlatformType) => {
    Alert.alert("Disconnect Account", `Are you sure you want to disconnect ${platform}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Disconnect",
        style: "destructive",
        onPress: () => {
          store.removeConnection(platform);
        },
      },
    ]);
  };

  const handleManage = (platform: PlatformType) => {
    // TODO: Navigate to platform-specific settings
    Alert.alert("Manage Account", `Platform settings for ${platform} coming soon!`);
  };

  const connectedCount = store.getConnectedPlatforms().length;

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground">Connected Accounts</Text>
          <Text className="mt-2 text-base text-muted">
            Link your marketplace accounts to enable cross-listing
          </Text>
        </View>

        {/* Connection Status Summary */}
        <View
          className="mb-6 rounded-lg p-4"
          style={{ backgroundColor: colors.surface }}
        >
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm text-muted">Connected Platforms</Text>
              <Text className="mt-1 text-2xl font-bold text-foreground">
                {connectedCount} / {PLATFORMS.length}
              </Text>
            </View>
            <View
              className="h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: colors.primary }}
            >
              <MaterialIcons name="link" size={24} color="white" />
            </View>
          </View>
        </View>

        {/* Info Banner */}
        <View className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <View className="flex-row gap-3">
            <MaterialIcons name="info" size={20} color="#2563eb" />
            <View className="flex-1">
              <Text className="font-semibold text-blue-900">Secure Connection</Text>
              <Text className="mt-1 text-xs text-blue-800">
                Your account credentials are encrypted and never stored in plain text. We use
                OAuth 2.0 for secure authentication.
              </Text>
            </View>
          </View>
        </View>

        {/* Platform Cards */}
        <View className="gap-4">
          {PLATFORMS.map((platform) => {
            const connection = store.getConnection(platform.id);
            const isConnected = store.isConnected(platform.id);

            return (
              <PlatformConnectionCard
                key={platform.id}
                platform={platform.id}
                displayName={platform.name}
                isConnected={isConnected}
                accountName={connection?.accountName}
                lastSyncedAt={connection?.lastSyncedAt}
                syncStatus={connection?.syncStatus || "idle"}
                onConnect={() => handleConnect(platform.id)}
                onDisconnect={() => handleDisconnect(platform.id)}
                onManage={() => handleManage(platform.id)}
                isLoading={loadingPlatform === platform.id}
              />
            );
          })}
        </View>

        {/* Features Section */}
        <View className="mt-8 mb-6">
          <Text className="mb-4 text-lg font-semibold text-foreground">Features</Text>
          <View className="gap-3">
            <FeatureItem
              icon="sync"
              title="Real-time Inventory Sync"
              description="Inventory updates automatically across all platforms"
            />
            <FeatureItem
              icon="edit"
              title="One-Click Cross-Listing"
              description="List products to multiple platforms simultaneously"
            />
            <FeatureItem
              icon="analytics"
              title="Unified Analytics"
              description="Track sales and performance across all channels"
            />
            <FeatureItem
              icon="security"
              title="Secure Authentication"
              description="OAuth 2.0 with encrypted token storage"
            />
          </View>
        </View>

        {/* Support Section */}
        <View className="mb-6 rounded-lg bg-gray-50 p-4">
          <Text className="mb-2 font-semibold text-foreground">Need Help?</Text>
          <Text className="text-sm text-muted mb-3">
            Learn how to connect your marketplace accounts and get the most out of cross-listing.
          </Text>
          <Pressable
            className="rounded-lg border border-primary py-2"
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text className="text-center text-sm font-semibold text-primary">
              View Documentation
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface FeatureItemProps {
  icon: string;
  title: string;
  description: string;
}

function FeatureItem({ icon, title, description }: FeatureItemProps) {
  const colors = useColors();

  return (
    <View className="flex-row gap-3 rounded-lg p-3" style={{ backgroundColor: colors.surface }}>
      <View
        className="h-10 w-10 items-center justify-center rounded-lg"
        style={{ backgroundColor: colors.primary }}
      >
        <MaterialIcons name={icon as any} size={20} color="white" />
      </View>
      <View className="flex-1">
        <Text className="font-semibold text-foreground">{title}</Text>
        <Text className="mt-1 text-xs text-muted">{description}</Text>
      </View>
    </View>
  );
}
