import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  FlatList,
  Pressable,
  Platform,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useProducts } from '@/hooks/use-products';
import { useProductPhotos } from '@/hooks/use-product-photos';
import * as ImagePicker from 'expo-image-picker';

const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Home & Garden',
  'Sports & Outdoors',
  'Toys & Games',
  'Books & Media',
  'Collectibles',
  'Art & Crafts',
  'Other',
];

const CONDITIONS = ['new', 'like-new', 'good', 'fair', 'poor'] as const;

export default function AddProductScreen() {
  const router = useRouter();
  const colors = useColors();
  const { createProduct } = useProducts();
  const { uploadPhoto, uploading: photoUploading } = useProductPhotos();

  const [photos, setPhotos] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [condition, setCondition] = useState<'new' | 'like-new' | 'good' | 'fair' | 'poor'>('good');
  const [brand, setBrand] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [flaws, setFlaws] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showConditionPicker, setShowConditionPicker] = useState(false);

  const pickImage = async () => {
    try {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Camera roll permission is required');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setPhotos([...photos, result.assets[0].uri]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Camera permission is required');
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setPhotos([...photos, result.assets[0].uri]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleCreateProduct = async () => {
    try {
      setError(null);

      if (!name.trim()) {
        setError('Product name is required');
        return;
      }

      if (photos.length === 0) {
        setError('At least one photo is required');
        return;
      }

      setLoading(true);

      // Create product
      const result = await createProduct({
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        condition,
        brand: brand.trim() || undefined,
        quantity: parseInt(quantity) || 1,
        flaws: flaws.trim() || undefined,
      });

      if (!result.success) {
        setError(result.error || 'Failed to create product');
        return;
      }

      const productId = result.data.id;

      // Upload photos
      for (let i = 0; i < photos.length; i++) {
        const photoResult = await uploadPhoto(productId, photos[i], i === 0);
        if (!photoResult.success) {
          console.warn(`Failed to upload photo ${i + 1}:`, photoResult.error);
        }
      }

      Alert.alert('Success', 'Product created successfully!', [
        {
          text: 'OK',
          onPress: () => {
            router.push({
              pathname: '/(tabs)/inventory-dashboard',
            });
          },
        },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create product';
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
            <Text className="text-3xl font-bold text-foreground">Add Product</Text>
            <Text className="text-base text-muted">Create a new listing</Text>
          </View>

          {/* Error Message */}
          {error && (
            <View className="bg-error/10 rounded-lg p-3 border border-error">
              <Text className="text-error text-sm">{error}</Text>
            </View>
          )}

          {/* Photos Section */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Photos</Text>
            {photos.length > 0 && (
              <FlatList
                data={photos}
                horizontal
                scrollEnabled={false}
                renderItem={({ item, index }) => (
                  <View className="gap-2 mr-3">
                    <Image
                      source={{ uri: item }}
                      className="w-24 h-24 rounded-lg bg-surface"
                    />
                    <TouchableOpacity
                      className="bg-error rounded px-2 py-1"
                      onPress={() => removePhoto(index)}
                    >
                      <Text className="text-white text-xs font-semibold text-center">Remove</Text>
                    </TouchableOpacity>
                  </View>
                )}
                keyExtractor={(_, index) => index.toString()}
              />
            )}

            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 bg-primary rounded-lg p-4 items-center"
                onPress={takePhoto}
                disabled={loading || photoUploading}
              >
                <Text className="text-background font-semibold">📷 Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-surface rounded-lg p-4 items-center border border-border"
                onPress={pickImage}
                disabled={loading || photoUploading}
              >
                <Text className="text-foreground font-semibold">📁 Choose Photo</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Product Name */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Product Name *</Text>
            <View className="bg-surface rounded-lg border border-border px-4 py-3">
              <TextInput
                placeholder="e.g., iPhone 13 Pro"
                placeholderTextColor={colors.muted}
                value={name}
                onChangeText={setName}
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
                placeholder="Describe the product..."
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

          {/* Category */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Category</Text>
            <Pressable
              className="bg-surface rounded-lg border border-border px-4 py-3 flex-row justify-between items-center"
              onPress={() => setShowCategoryPicker(!showCategoryPicker)}
            >
              <Text className="text-foreground text-base">{category}</Text>
              <Text className="text-primary">▼</Text>
            </Pressable>
            {showCategoryPicker && (
              <View className="bg-surface border border-border rounded-lg overflow-hidden">
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    className="px-4 py-3 border-b border-border"
                    onPress={() => {
                      setCategory(cat);
                      setShowCategoryPicker(false);
                    }}
                  >
                    <Text className={cat === category ? 'text-primary font-semibold' : 'text-foreground'}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Condition */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Condition</Text>
            <Pressable
              className="bg-surface rounded-lg border border-border px-4 py-3 flex-row justify-between items-center"
              onPress={() => setShowConditionPicker(!showConditionPicker)}
            >
              <Text className="text-foreground text-base capitalize">{condition}</Text>
              <Text className="text-primary">▼</Text>
            </Pressable>
            {showConditionPicker && (
              <View className="bg-surface border border-border rounded-lg overflow-hidden">
                {CONDITIONS.map((cond) => (
                  <TouchableOpacity
                    key={cond}
                    className="px-4 py-3 border-b border-border"
                    onPress={() => {
                      setCondition(cond);
                      setShowConditionPicker(false);
                    }}
                  >
                    <Text
                      className={
                        cond === condition ? 'text-primary font-semibold capitalize' : 'text-foreground capitalize'
                      }
                    >
                      {cond}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Brand */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Brand</Text>
            <View className="bg-surface rounded-lg border border-border px-4 py-3">
              <TextInput
                placeholder="e.g., Apple"
                placeholderTextColor={colors.muted}
                value={brand}
                onChangeText={setBrand}
                editable={!loading}
                className="text-foreground text-base"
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

          {/* Flaws */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Flaws or Damage</Text>
            <View className="bg-surface rounded-lg border border-border px-4 py-3">
              <TextInput
                placeholder="Describe any damage or issues..."
                placeholderTextColor={colors.muted}
                value={flaws}
                onChangeText={setFlaws}
                editable={!loading}
                multiline
                numberOfLines={3}
                className="text-foreground text-base"
              />
            </View>
          </View>

          {/* Create Button */}
          <TouchableOpacity
            className="bg-primary rounded-lg p-4 items-center mt-4"
            onPress={handleCreateProduct}
            disabled={loading || photoUploading}
          >
            {loading || photoUploading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-background font-semibold text-base">Create Product</Text>
            )}
          </TouchableOpacity>

          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
