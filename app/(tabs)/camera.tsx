import { View, Text, Pressable, ScrollView, Alert, Image } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { Button, Card, Loader } from "@/components/ui";
import { useCameraPicker } from "@/hooks/use-camera-picker";
import { useUploadStore } from "@/lib/stores/upload-store";
import { uploadToS3 } from "@/lib/_core/s3-upload";
import { formatFileSize } from "@/lib/_core/image-utils";
import * as Haptics from "expo-haptics";
import { MaterialIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

export default function CameraScreen() {
  const colors = useColors();
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { pickFromCamera, pickFromLibrary, error, isLoading, clearError } =
    useCameraPicker({
      maxSizeMB: 50,
      compressionQuality: 0.8,
    });

  const { addUpload, updateUpload } = useUploadStore();

  const handleCameraCapture = async () => {
    clearError();
    const image = await pickFromCamera();
    if (image) {
      setSelectedImage(image);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleLibraryPick = async () => {
    clearError();
    const image = await pickFromLibrary();
    if (image) {
      setSelectedImage(image);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleUpload = async () => {
    if (!selectedImage) {
      Alert.alert("No Image", "Please select an image first");
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      const uploadId = addUpload({
        fileName: selectedImage.fileName || "product-photo.jpg",
        fileSize: selectedImage.fileSize || 0,
        progress: 0,
        status: "uploading",
      });

      // Simulate upload with progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + Math.random() * 30;
        });
      }, 500);

      // TODO: Replace with real S3 upload
      // const url = await uploadToS3(selectedImage.uri, (progress) => {
      //   setUploadProgress(progress);
      //   updateUpload(uploadId, { progress });
      // });

      // Simulate completion
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setUploadProgress(100);

      updateUpload(uploadId, {
        progress: 100,
        status: "completed",
        url: selectedImage.uri,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Photo uploaded successfully!");

      // Reset after success
      setTimeout(() => {
        setSelectedImage(null);
        setUploadProgress(0);
        setIsUploading(false);
      }, 1500);
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Upload Failed", "Please try again");
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setUploadProgress(0);
    clearError();
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-foreground">Add Products</Text>
          <Text className="mt-2 text-base text-muted">
            Capture or upload product photos to get started
          </Text>
        </View>

        {/* Image Preview */}
        {selectedImage ? (
          <View className="mb-6 overflow-hidden rounded-lg">
            <Image
              source={{ uri: selectedImage.uri }}
              style={{ width: "100%", height: 300 }}
              resizeMode="cover"
            />
            <View className="absolute inset-0 flex items-center justify-center bg-black/20">
              {isUploading && (
                <View className="items-center">
                  <Loader />
                  <Text className="mt-2 text-white font-semibold">
                    {Math.round(uploadProgress)}%
                  </Text>
                </View>
              )}
            </View>
          </View>
        ) : (
          <View
            className="mb-6 items-center justify-center rounded-lg border-2 border-dashed p-12"
            style={{ borderColor: colors.border, backgroundColor: colors.surface }}
          >
            <MaterialIcons name="image" size={48} color={colors.muted} />
            <Text className="mt-4 text-center text-base font-semibold text-foreground">
              No Image Selected
            </Text>
            <Text className="mt-2 text-center text-sm text-muted">
              Capture a photo or select from your library
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View className="mb-6 gap-3">
          <Pressable
            className="flex-row items-center justify-center gap-2 rounded-lg py-3"
            style={{ backgroundColor: colors.primary }}
            onPress={handleCameraCapture}
            disabled={isLoading || isUploading}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <MaterialIcons name="camera-alt" size={20} color="white" />
            <Text className="text-center font-semibold text-white">Take Photo</Text>
          </Pressable>

          <Pressable
            className="flex-row items-center justify-center gap-2 rounded-lg border py-3"
            style={{ borderColor: colors.primary }}
            onPress={handleLibraryPick}
            disabled={isLoading || isUploading}
            style={({ pressed }) => [
              {
                borderColor: colors.primary,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <MaterialIcons name="photo-library" size={20} color={colors.primary} />
            <Text className="text-center font-semibold" style={{ color: colors.primary }}>
              Choose from Library
            </Text>
          </Pressable>
        </View>

        {/* Error Message */}
        {error && (
          <View className="mb-6 rounded-lg bg-red-50 p-4">
            <View className="flex-row gap-2">
              <MaterialIcons name="error" size={20} color="#dc2626" />
              <View className="flex-1">
                <Text className="font-semibold text-red-900">Error</Text>
                <Text className="mt-1 text-sm text-red-700">{error}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Upload Controls */}
        {selectedImage && !isUploading && (
          <View className="mb-6 gap-3">
            <Pressable
              className="rounded-lg py-3"
              style={{ backgroundColor: colors.success }}
              onPress={handleUpload}
              style={({ pressed }) => [
                {
                  backgroundColor: colors.success,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text className="text-center font-semibold text-white">Upload Photo</Text>
            </Pressable>

            <Pressable
              className="rounded-lg border py-3"
              style={{ borderColor: colors.error }}
              onPress={handleClear}
              style={({ pressed }) => [
                {
                  borderColor: colors.error,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text className="text-center font-semibold" style={{ color: colors.error }}>
                Clear
              </Text>
            </Pressable>
          </View>
        )}

        {/* Tips Section */}
        <View className="rounded-lg p-4" style={{ backgroundColor: colors.surface }}>
          <View className="mb-3 flex-row items-center gap-2">
            <MaterialIcons name="lightbulb" size={20} color={colors.primary} />
            <Text className="text-lg font-semibold text-foreground">Tips for Best Photos</Text>
          </View>
          <View className="gap-2">
            <TipItem text="Use natural lighting for clear, bright photos" />
            <TipItem text="Show the full product from multiple angles" />
            <TipItem text="Keep the background clean and simple" />
            <TipItem text="Maximum file size: 50 MB" />
          </View>
        </View>

        {/* Supported Formats */}
        <View className="mt-6 rounded-lg p-4" style={{ backgroundColor: colors.surface }}>
          <Text className="mb-3 font-semibold text-foreground">Supported Formats</Text>
          <Text className="text-sm text-muted">JPG, PNG, WebP, GIF</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function TipItem({ text }: { text: string }) {
  return (
    <View className="flex-row gap-2">
      <Text className="text-primary">•</Text>
      <Text className="flex-1 text-sm text-muted">{text}</Text>
    </View>
  );
}
