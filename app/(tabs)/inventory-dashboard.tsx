import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useProducts, Product } from '@/hooks/use-products';
import { useAnalytics } from '@/hooks/use-analytics';

export default function InventoryDashboardScreen() {
  const router = useRouter();
  const colors = useColors();
  const { products, loading: productsLoading, fetchProducts } = useProducts();
  const { metrics, loading: analyticsLoading, fetchMetrics } = useAnalytics();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchMetrics();
  }, [fetchProducts, fetchMetrics]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchProducts(), fetchMetrics()]);
    setRefreshing(false);
  };

  const handleAddProduct = () => {
    router.push('/(tabs)/add-product');
  };

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: '/(tabs)/product-detail',
      params: { productId: product.id },
    });
  };

  const archivedCount = products.filter(p => p.isArchived).length;
  const listedCount = products.filter(p => p.isListed && !p.isArchived).length;
  const unlistedCount = products.filter(p => !p.isListed && !p.isArchived).length;

  const renderProductCard = ({ item }: { item: Product }) => (
    <TouchableOpacity
      className="bg-surface rounded-lg overflow-hidden border border-border mb-3"
      onPress={() => handleProductPress(item)}
    >
      <View className="flex-row">
        {/* Placeholder for product image */}
        <View className="w-20 h-20 bg-primary/10 items-center justify-center">
          <Text className="text-2xl">📦</Text>
        </View>

        {/* Product Info */}
        <View className="flex-1 p-3 justify-between">
          <View className="gap-1">
            <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
              {item.name}
            </Text>
            <Text className="text-xs text-muted">{item.category}</Text>
          </View>

          <View className="flex-row gap-2 items-center">
            <View
              className={`px-2 py-1 rounded ${
                item.isListed ? 'bg-success/20' : 'bg-warning/20'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  item.isListed ? 'text-success' : 'text-warning'
                }`}
              >
                {item.isListed ? 'Listed' : 'Unlisted'}
              </Text>
            </View>
            <Text className="text-xs text-muted">Qty: {item.quantity}</Text>
          </View>
        </View>

        {/* Chevron */}
        <View className="justify-center pr-3">
          <Text className="text-primary text-lg">›</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const isLoading = productsLoading || analyticsLoading;

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View className="p-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Inventory</Text>
            <Text className="text-base text-muted">Manage your products</Text>
          </View>

          {/* Quick Stats */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <View className="flex-1 bg-primary/10 rounded-lg p-4">
                <Text className="text-2xl font-bold text-primary">{products.length}</Text>
                <Text className="text-xs text-muted mt-1">Total Products</Text>
              </View>
              <View className="flex-1 bg-success/10 rounded-lg p-4">
                <Text className="text-2xl font-bold text-success">{listedCount}</Text>
                <Text className="text-xs text-muted mt-1">Listed</Text>
              </View>
              <View className="flex-1 bg-warning/10 rounded-lg p-4">
                <Text className="text-2xl font-bold text-warning">{unlistedCount}</Text>
                <Text className="text-xs text-muted mt-1">Unlisted</Text>
              </View>
            </View>

            {metrics && (
              <View className="bg-surface rounded-lg p-4 border border-border">
                <View className="gap-2">
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Total Revenue</Text>
                    <Text className="text-sm font-semibold text-foreground">
                      ${metrics.totalRevenue.toFixed(2)}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Items Sold</Text>
                    <Text className="text-sm font-semibold text-foreground">
                      {metrics.soldItems}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-muted">Conversion Rate</Text>
                    <Text className="text-sm font-semibold text-foreground">
                      {(metrics.conversionRate * 100).toFixed(1)}%
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* Add Product Button */}
          <TouchableOpacity
            className="bg-primary rounded-lg p-4 items-center"
            onPress={handleAddProduct}
          >
            <Text className="text-background font-semibold text-base">+ Add New Product</Text>
          </TouchableOpacity>

          {/* Products List */}
          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-semibold text-foreground">Your Products</Text>
              {products.length > 0 && (
                <Text className="text-xs text-muted">{products.length} items</Text>
              )}
            </View>

            {isLoading ? (
              <View className="py-8 items-center">
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : products.length === 0 ? (
              <View className="bg-surface rounded-lg p-8 items-center gap-3 border border-border">
                <Text className="text-4xl">📦</Text>
                <Text className="text-lg font-semibold text-foreground">No Products Yet</Text>
                <Text className="text-sm text-muted text-center">
                  Add your first product to get started
                </Text>
                <TouchableOpacity
                  className="bg-primary rounded-lg px-6 py-2 mt-2"
                  onPress={handleAddProduct}
                >
                  <Text className="text-background font-semibold text-sm">Add Product</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={products}
                renderItem={renderProductCard}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
              />
            )}
          </View>

          {/* Archived Products */}
          {archivedCount > 0 && (
            <View className="gap-3">
              <TouchableOpacity
                className="flex-row justify-between items-center p-3 bg-surface rounded-lg border border-border"
                onPress={() => router.push('/(tabs)/archived-products')}
              >
                <View className="gap-1">
                  <Text className="text-sm font-semibold text-foreground">Archived Products</Text>
                  <Text className="text-xs text-muted">{archivedCount} items</Text>
                </View>
                <Text className="text-primary text-lg">›</Text>
              </TouchableOpacity>
            </View>
          )}

          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
