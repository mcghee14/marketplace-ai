import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useProducts } from '@/hooks/use-products';
import { useMarketplaceIntegrations } from '@/hooks/use-marketplace-integrations';
import { usePricing } from '@/hooks/use-pricing';

const MARKETPLACES = ['eBay', 'Etsy', 'Mercari', 'Poshmark', 'Vinted', 'Shopify'];

export default function CreateListingScreen() {
  const router = useRouter();
  const colors = useColors();
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const { products } = useProducts();
  const { accounts, createListing, loading: listingLoading } = useMarketplaceIntegrations();
  const { getPricingSuggestions, suggestions } = usePricing();

  const product = products.find(p => p.id === parseInt(productId || '0'));

  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>([]);
  const [title, setTitle] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState(product?.quantity.toString() || '1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMarketplacePicker, setShowMarketplacePicker] = useState(false);

  useEffect(() => {
    if (product) {
      // Get pricing suggestions
      getPricingSuggestions({
        title: product.name,
        category: product.category,
        condition: product.condition,
        brand: product.brand,
      });
    }
  }, [product, getPricingSuggestions]);

  if (!product) {
    return (
      <ScreenContainer className="p-6 items-center justify-center">
        <Text className="text-lg text-muted">Product not found</Text>
      </ScreenContainer>
    );
  }

  const toggleMarketplace = (marketplace: string) => {
    setSelectedMarketplaces(prev =>
      prev.includes(marketplace)
        ? prev.filter(m => m !== marketplace)
        : [...prev, marketplace]
    );
  };

  const handleCreateListings = async () => {
    try {
      setError(null);

      if (selectedMarketplaces.length === 0) {
        setError('Select at least one marketplace');
        return;
      }

      if (!title.trim()) {
        setError('Title is required');
        return;
      }

      if (!price || parseFloat(price) <= 0) {
        setError('Valid price is required');
        return;
      }

      setLoading(true);

      let successCount = 0;
      for (const marketplace of selectedMarketplaces) {
        const account = accounts.find(
          a => a.marketplace.toLowerCase() === marketplace.toLowerCase() && a.isConnected
        );

        if (!account) {
          console.warn(`No connected account for ${marketplace}`);
          continue;
        }

        const result = await createListing(
          product.id,
          account.id,
          account.marketplace,
          {
            title: title.trim(),
            description: description.trim(),
            price: parseFloat(price),
            quantity: parseInt(quantity) || 1,
          }
        );

        if (result.success) {
          successCount++;
        }
      }

      if (successCount === 0) {
        Alert.alert('Error', 'No listings were created. Please connect marketplace accounts.');
        return;
      }

      Alert.alert(
        'Success',
        `Created ${successCount} listing${successCount > 1 ? 's' : ''}!`,
        [
          {
            text: 'OK',
            onPress: () => {
              router.back();
            },
          },
        ]
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create listings';
      setError(message);
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="p-6 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Create Listing</Text>
            <Text className="text-base text-muted">{product.name}</Text>
          </View>

          {/* Error Message */}
          {error && (
            <View className="bg-error/10 rounded-lg p-3 border border-error">
              <Text className="text-error text-sm">{error}</Text>
            </View>
          )}

          {/* Marketplace Selection */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Select Marketplaces</Text>
            <View className="gap-2">
              {MARKETPLACES.map(marketplace => (
                <Pressable
                  key={marketplace}
                  className={`flex-row items-center gap-3 p-3 rounded-lg border ${
                    selectedMarketplaces.includes(marketplace)
                      ? 'bg-primary/10 border-primary'
                      : 'bg-surface border-border'
                  }`}
                  onPress={() => toggleMarketplace(marketplace)}
                >
                  <View
                    className={`w-5 h-5 rounded border-2 items-center justify-center ${
                      selectedMarketplaces.includes(marketplace)
                        ? 'bg-primary border-primary'
                        : 'border-border bg-surface'
                    }`}
                  >
                    {selectedMarketplaces.includes(marketplace) && (
                      <Text className="text-white text-xs font-bold">✓</Text>
                    )}
                  </View>
                  <Text className="text-foreground font-semibold flex-1">{marketplace}</Text>
                  {!accounts.find(
                    a => a.marketplace.toLowerCase() === marketplace.toLowerCase() && a.isConnected
                  ) && <Text className="text-xs text-warning">Not connected</Text>}
                </Pressable>
              ))}
            </View>
          </View>

          {/* Title */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Listing Title</Text>
            <View className="bg-surface rounded-lg border border-border px-4 py-3">
              <TextInput
                placeholder="e.g., iPhone 13 Pro 256GB Space Black"
                placeholderTextColor={colors.muted}
                value={title}
                onChangeText={setTitle}
                editable={!loading}
                className="text-foreground text-base"
              />
            </View>
          </View>

          {/* Description */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Description</Text>
            <View className="bg-surface rounded-lg border border-border px-4 py-3">
              <TextInput
                placeholder="Describe the product in detail..."
                placeholderTextColor={colors.muted}
                value={description}
                onChangeText={setDescription}
                editable={!loading}
                multiline
                numberOfLines={4}
                className="text-foreground text-base"
              />
            </View>
          </View>

          {/* Price */}
          <View className="gap-2">
            <View className="flex-row justify-between items-center">
              <Text className="text-sm font-semibold text-foreground">Price</Text>
              {suggestions.length > 0 && (
                <Text className="text-xs text-primary">
                  Suggested: ${suggestions[0]?.suggestedPrice.toFixed(2)}
                </Text>
              )}
            </View>
            <View className="bg-surface rounded-lg border border-border px-4 py-3 flex-row items-center">
              <Text className="text-foreground text-base">$</Text>
              <TextInput
                placeholder="0.00"
                placeholderTextColor={colors.muted}
                value={price}
                onChangeText={setPrice}
                editable={!loading}
                keyboardType="decimal-pad"
                className="flex-1 text-foreground text-base ml-2"
              />
            </View>
          </View>

          {/* Quantity */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Quantity</Text>
            <View className="bg-surface rounded-lg border border-border px-4 py-3">
              <TextInput
                placeholder="1"
                placeholderTextColor={colors.muted}
                value={quantity}
                onChangeText={setQuantity}
                editable={!loading}
                keyboardType="number-pad"
                className="text-foreground text-base"
              />
            </View>
          </View>

          {/* Pricing Info */}
          {suggestions.length > 0 && (
            <View className="bg-primary/10 rounded-lg p-4 border border-primary/20 gap-2">
              <Text className="text-sm font-semibold text-foreground">Pricing Insights</Text>
              <View className="gap-1">
                <View className="flex-row justify-between">
                  <Text className="text-xs text-muted">Market Average</Text>
                  <Text className="text-xs font-semibold text-foreground">
                    ${suggestions[0]?.marketAverage.toFixed(2)}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-xs text-muted">Recommended Range</Text>
                  <Text className="text-xs font-semibold text-foreground">
                    ${suggestions[0]?.minPrice.toFixed(2)} - ${suggestions[0]?.maxPrice.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Create Button */}
          <TouchableOpacity
            className="bg-primary rounded-lg p-4 items-center mt-4"
            onPress={handleCreateListings}
            disabled={loading || listingLoading}
          >
            {loading || listingLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-background font-semibold text-base">
                Create {selectedMarketplaces.length > 0 ? selectedMarketplaces.length : ''} Listing
                {selectedMarketplaces.length !== 1 ? 's' : ''}
              </Text>
            )}
          </TouchableOpacity>

          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
