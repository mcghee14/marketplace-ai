import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  FlatList,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useProducts } from '@/hooks/use-products';
import { useProductPhotos } from '@/hooks/use-product-photos';
import { useMarketplaceIntegrations } from '@/hooks/use-marketplace-integrations';

export default function ProductDetailScreen() {
  const router = useRouter();
  const colors = useColors();
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const { products, updateProduct, deleteProduct } = useProducts();
  const { fetchPhotos } = useProductPhotos();
  const { listings, fetchListings } = useMarketplaceIntegrations();

  const [product, setProduct] = useState(products.find(p => p.id === parseInt(productId || '0')));
  const [photos, setPhotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showActions, setShowActions] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        if (productId) {
          const photosResult = await fetchPhotos(parseInt(productId));
          if (photosResult.success) {
            setPhotos(photosResult.data || []);
          }

          await fetchListings(parseInt(productId));
        }
      } catch (err) {
        console.error('Error loading product:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [productId, fetchPhotos, fetchListings]);

  if (!product) {
    return (
      <ScreenContainer className="p-6 items-center justify-center">
        <Text className="text-lg text-muted">Product not found</Text>
        <TouchableOpacity
          className="mt-4 bg-primary rounded-lg px-6 py-2"
          onPress={() => router.back()}
        >
          <Text className="text-background font-semibold">Go Back</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  const handleDelete = () => {
    Alert.alert('Delete Product', 'Are you sure you want to delete this product?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const result = await deleteProduct(product.id);
          if (result.success) {
            Alert.alert('Success', 'Product deleted', [
              { text: 'OK', onPress: () => router.back() },
            ]);
          }
        },
      },
    ]);
  };

  const handleEdit = () => {
    router.push({
      pathname: '/(tabs)/add-product',
      params: { productId: product.id, isEdit: 'true' },
    });
  };

  const handleCreateListing = () => {
    Alert.alert('Create Listing', 'Feature coming soon. Connect marketplace accounts first.', [
      { text: 'OK' },
    ]);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Photo Gallery */}
          {photos.length > 0 ? (
            <FlatList
              data={photos}
              horizontal
              pagingEnabled
              scrollEnabled={photos.length > 1}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item.url }}
                  className="w-full h-80 bg-surface"
                />
              )}
              keyExtractor={(item) => item.id.toString()}
              scrollEventThrottle={16}
            />
          ) : (
            <View className="w-full h-80 bg-surface items-center justify-center">
              <Text className="text-4xl">📦</Text>
            </View>
          )}

          {/* Product Info */}
          <View className="p-6 gap-6">
            {/* Header */}
            <View className="gap-2">
              <Text className="text-3xl font-bold text-foreground">{product.name}</Text>
              <View className="flex-row gap-2 items-center">
                <View className="bg-primary/20 rounded-full px-3 py-1">
                  <Text className="text-xs font-semibold text-primary">{product.category}</Text>
                </View>
                <View className={`rounded-full px-3 py-1 ${
                  product.condition === 'new' ? 'bg-success/20' : 'bg-warning/20'
                }`}>
                  <Text className={`text-xs font-semibold ${
                    product.condition === 'new' ? 'text-success' : 'text-warning'
                  }`}>
                    {product.condition}
                  </Text>
                </View>
              </View>
            </View>

            {/* Description */}
            {product.description && (
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Description</Text>
                <Text className="text-base text-foreground leading-relaxed">
                  {product.description}
                </Text>
              </View>
            )}

            {/* Details Grid */}
            <View className="gap-3">
              {product.brand && (
                <View className="flex-row justify-between py-2 border-b border-border">
                  <Text className="text-sm text-muted">Brand</Text>
                  <Text className="text-sm font-semibold text-foreground">{product.brand}</Text>
                </View>
              )}
              <View className="flex-row justify-between py-2 border-b border-border">
                <Text className="text-sm text-muted">Quantity</Text>
                <Text className="text-sm font-semibold text-foreground">{product.quantity}</Text>
              </View>
              {product.flaws && (
                <View className="gap-1">
                  <Text className="text-sm text-muted">Flaws</Text>
                  <Text className="text-sm text-foreground">{product.flaws}</Text>
                </View>
              )}
            </View>

            {/* Listings */}
            {listings.length > 0 && (
              <View className="gap-3">
                <Text className="text-lg font-semibold text-foreground">Active Listings</Text>
                {listings.map((listing) => (
                  <View
                    key={listing.id}
                    className="bg-surface rounded-lg p-4 border border-border gap-2"
                  >
                    <View className="flex-row justify-between items-center">
                      <Text className="font-semibold text-foreground capitalize">
                        {listing.marketplace}
                      </Text>
                      <View className="bg-success/20 rounded px-2 py-1">
                        <Text className="text-xs font-semibold text-success">
                          {listing.status}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-sm text-muted">${listing.price}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Action Buttons */}
            <View className="gap-3 pt-4">
              <TouchableOpacity
                className="bg-primary rounded-lg p-4 items-center"
                onPress={handleCreateListing}
              >
                <Text className="text-background font-semibold">Create Listing</Text>
              </TouchableOpacity>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  className="flex-1 bg-surface rounded-lg p-4 items-center border border-border"
                  onPress={handleEdit}
                >
                  <Text className="text-foreground font-semibold">Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-1 bg-error/10 rounded-lg p-4 items-center border border-error"
                  onPress={handleDelete}
                >
                  <Text className="text-error font-semibold">Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
