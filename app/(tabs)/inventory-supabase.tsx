import { ScrollView, View, Text, TouchableOpacity, FlatList, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useSupabaseProducts } from '@/hooks/use-supabase-products';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

export default function InventorySupabaseScreen() {
  const router = useRouter();
  const { user } = useSupabaseAuth();
  const { products, loading, error, fetchProducts, addProduct, deleteProduct } = useSupabaseProducts();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const handleAddProduct = async () => {
    Alert.prompt(
      'Add Product',
      'Enter product title',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: async (title) => {
            if (title?.trim()) {
              await addProduct({
                title: title.trim(),
                quantity: 0,
                marketplace_listings: {},
              });
              await fetchProducts();
            }
          },
        },
      ]
    );
  };

  const handleDeleteProduct = (productId: string) => {
    Alert.alert('Delete Product', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteProduct(productId);
        },
      },
    ]);
  };

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity
      className="bg-surface rounded-lg p-4 mb-3 flex-row justify-between items-center"
      onPress={() => router.push(`/product/${item.id}`)}
    >
      <View className="flex-1">
        <Text className="text-foreground font-semibold">{item.title}</Text>
        <Text className="text-muted text-sm mt-1">SKU: {item.sku || 'N/A'}</Text>
        <Text className="text-muted text-sm">Qty: {item.quantity}</Text>
      </View>
      <TouchableOpacity
        className="bg-error rounded-lg p-2"
        onPress={() => handleDeleteProduct(item.id)}
      >
        <Text className="text-background text-sm font-semibold">Delete</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 gap-4">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="text-2xl font-bold text-foreground">Inventory</Text>
            <Text className="text-sm text-muted">{products.length} products</Text>
          </View>
          <TouchableOpacity
            className="bg-primary rounded-lg px-4 py-2"
            onPress={handleAddProduct}
          >
            <Text className="text-background font-semibold">+ Add</Text>
          </TouchableOpacity>
        </View>

        {/* Error Display */}
        {error && (
          <View className="bg-error/10 rounded-lg p-3 mb-4">
            <Text className="text-error text-sm">{error}</Text>
          </View>
        )}

        {/* Products List */}
        {loading && !refreshing ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-muted">Loading products...</Text>
          </View>
        ) : products.length === 0 ? (
          <View className="flex-1 items-center justify-center gap-2">
            <Text className="text-muted">No products yet</Text>
            <TouchableOpacity
              className="bg-primary rounded-lg px-6 py-3 mt-4"
              onPress={handleAddProduct}
            >
              <Text className="text-background font-semibold">Create First Product</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={products}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}

        {/* Stats Footer */}
        {products.length > 0 && (
          <View className="bg-surface rounded-lg p-4 mt-4 gap-2">
            <View className="flex-row justify-between">
              <Text className="text-muted">Total Items:</Text>
              <Text className="text-foreground font-semibold">
                {products.reduce((sum, p) => sum + p.quantity, 0)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-muted">Total Value:</Text>
              <Text className="text-foreground font-semibold">
                ${products.reduce((sum, p) => sum + (p.price || 0) * p.quantity, 0).toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
