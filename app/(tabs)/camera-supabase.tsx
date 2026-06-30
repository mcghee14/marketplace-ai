import { View, Text, TouchableOpacity, Image, Alert, ActivityIndicator, Platform } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useSupabaseUpload } from '@/hooks/use-supabase-upload';
import { useSupabaseProducts } from '@/hooks/use-supabase-products';
import { useSupabaseAuth } from '@/hooks/use-supabase-auth';
import { useState } from 'react';

let ImagePicker: any = null;
if (Platform.OS !== 'web') {
  ImagePicker = require('expo-image-picker');
}

export default function CameraSupabaseScreen() {
  const { user } = useSupabaseAuth();
  const { uploading, error: uploadError, uploadImage } = useSupabaseUpload();
  const { addProduct } = useSupabaseProducts();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [productTitle, setProductTitle] = useState('');

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Camera permission is required');
        return;
      }
    } catch (err) {
      // Permission request not available on web, continue anyway
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleUploadAndCreate = async () => {
    if (!selectedImage || !productTitle.trim()) {
      Alert.alert('Missing info', 'Please add a title and select an image');
      return;
    }

    if (!user) {
      Alert.alert('Not authenticated', 'Please sign in first');
      return;
    }

    try {
      // Upload image to Supabase Storage
      const imageUrl = await uploadImage(selectedImage, `${productTitle.replace(/\s+/g, '-')}.jpg`);

      if (!imageUrl) {
        Alert.alert('Upload failed', uploadError || 'Could not upload image');
        return;
      }

      // Create product with image URL
      await addProduct({
        title: productTitle.trim(),
        image_url: imageUrl,
        quantity: 0,
        marketplace_listings: {},
      });

      Alert.alert('Success', 'Product created with image!');
      setSelectedImage(null);
      setProductTitle('');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create product');
    }
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 gap-6">
        {/* Header */}
        <View>
          <Text className="text-2xl font-bold text-foreground">Add Product</Text>
          <Text className="text-sm text-muted mt-1">Take a photo or upload an image</Text>
        </View>

        {/* Image Preview */}
        <View className="bg-surface rounded-2xl p-4 items-center justify-center aspect-square">
          {selectedImage ? (
            <Image
              source={{ uri: selectedImage }}
              className="w-full h-full rounded-lg"
            />
          ) : (
            <View className="items-center gap-2">
              <Text className="text-4xl">📸</Text>
              <Text className="text-muted text-center">No image selected</Text>
            </View>
          )}
        </View>

        {/* Error Display */}
        {uploadError && (
          <View className="bg-error/10 rounded-lg p-3">
            <Text className="text-error text-sm">{uploadError}</Text>
          </View>
        )}

        {/* Product Title Input */}
        <View className="gap-2">
          <Text className="text-sm font-semibold text-foreground">Product Title</Text>
          <View className="bg-surface rounded-lg px-4 py-3 border border-border">
            <Text className="text-foreground">{productTitle || 'Enter product name...'}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="gap-3">
          <TouchableOpacity
            className="bg-primary rounded-lg p-4 items-center active:opacity-80"
            onPress={takePhoto}
            disabled={uploading}
          >
            <Text className="text-background font-semibold">📷 Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-primary/50 rounded-lg p-4 items-center active:opacity-80"
            onPress={pickImage}
            disabled={uploading}
          >
            <Text className="text-background font-semibold">🖼️ Choose from Library</Text>
          </TouchableOpacity>
        </View>

        {/* Upload Button */}
        <TouchableOpacity
          className={`rounded-lg p-4 items-center flex-row justify-center gap-2 ${
            uploading ? 'bg-primary/50' : 'bg-success'
          }`}
          onPress={handleUploadAndCreate}
          disabled={uploading || !selectedImage}
        >
          {uploading ? (
            <>
              <ActivityIndicator color="white" />
              <Text className="text-background font-semibold">Uploading...</Text>
            </>
          ) : (
            <Text className="text-background font-semibold">✓ Create Product</Text>
          )}
        </TouchableOpacity>

        {/* Info */}
        <View className="bg-surface rounded-lg p-4">
          <Text className="text-xs text-muted leading-relaxed">
            Your photos are securely stored in Supabase Cloud Storage and linked to your products. You can access them from any device.
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}
