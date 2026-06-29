import { View, Text, Pressable, Alert } from "react-native";
import { useState } from "react";
import { Card } from "@/components/ui";
import { Product } from "@/lib/stores/inventory-store";
import * as Haptics from "expo-haptics";

interface ProductListItemProps {
  product: Product;
  onEdit?: (product: Product) => void;
  onDelete?: (productId: string) => void;
  onPress?: (product: Product) => void;
}

export function ProductListItem({
  product,
  onEdit,
  onDelete,
  onPress,
}: ProductListItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    Alert.alert("Delete Product", `Remove "${product.title}" from inventory?`, [
      { text: "Cancel", onPress: () => {} },
      {
        text: "Delete",
        onPress: async () => {
          try {
            setIsDeleting(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            onDelete?.(product.id);
          } catch (error) {
            Alert.alert("Error", "Failed to delete product");
          } finally {
            setIsDeleting(false);
          }
        },
        style: "destructive",
      },
    ]);
  };

  const handleEdit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onEdit?.(product);
  };

  const statusColor = {
    active: "text-success",
    inactive: "text-warning",
    archived: "text-muted",
  }[product.status];

  const statusBgColor = {
    active: "bg-success/10",
    inactive: "bg-warning/10",
    archived: "bg-muted/10",
  }[product.status];

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(product);
      }}
    >
      {({ pressed }) => (
        <Card className={`gap-3 ${pressed ? "opacity-70" : "opacity-100"}`}>
          {/* Header */}
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1 gap-1">
              <Text className="text-lg font-semibold text-foreground" numberOfLines={1}>
                {product.title}
              </Text>
              {product.sku && (
                <Text className="text-xs text-muted">SKU: {product.sku}</Text>
              )}
            </View>
            <View className={`px-2 py-1 rounded-full ${statusBgColor}`}>
              <Text className={`text-xs font-medium ${statusColor}`}>
                {product.status}
              </Text>
            </View>
          </View>

          {/* Description */}
          {product.description && (
            <Text className="text-sm text-muted" numberOfLines={2}>
              {product.description}
            </Text>
          )}

          {/* Price & Quantity */}
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-1 gap-1">
              <Text className="text-xs text-muted">Price</Text>
              <Text className="text-lg font-semibold text-primary">
                ${product.price.toFixed(2)}
              </Text>
            </View>
            <View className="flex-1 gap-1">
              <Text className="text-xs text-muted">Stock</Text>
              <Text
                className={`text-lg font-semibold ${
                  product.quantity === 0 ? "text-error" : "text-foreground"
                }`}
              >
                {product.quantity} units
              </Text>
            </View>
            <View className="flex-1 gap-1">
              <Text className="text-xs text-muted">Value</Text>
              <Text className="text-lg font-semibold text-foreground">
                ${(product.price * product.quantity).toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Category */}
          {product.category && (
            <View className="flex-row items-center gap-2">
              <Text className="text-xs text-muted">Category:</Text>
              <Text className="text-sm text-foreground">{product.category}</Text>
            </View>
          )}

          {/* Actions */}
          <View className="flex-row gap-2 pt-2 border-t border-border">
            <Pressable
              onPress={handleEdit}
              className="flex-1"
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <View className="py-2 px-3 rounded-lg bg-primary/10 items-center">
                <Text className="text-sm font-medium text-primary">Edit</Text>
              </View>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              disabled={isDeleting}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              className="flex-1"
            >
              <View className="py-2 px-3 rounded-lg bg-error/10 items-center">
                <Text className="text-sm font-medium text-error">
                  {isDeleting ? "..." : "Delete"}
                </Text>
              </View>
            </Pressable>
          </View>
        </Card>
      )}
    </Pressable>
  );
}
