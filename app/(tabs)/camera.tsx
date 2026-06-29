import { ScrollView, Text, View, Pressable, Alert } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { Button, Card, Loader } from "@/components/ui";
import { useCameraPicker } from "@/hooks/use-camera-picker";
import { useUploadStore } from "@/lib/stores/upload-store";
import { uploadToS3 } from "@/lib/_core/s3-upload";
import { formatFileSize } from "@/lib/_core/image-utils";
import * as Haptics from "expo-haptics";

export default function CameraScreen() {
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

      const uploadId = `upload_${Date.now()}`;

      // Add to upload store
      addUpload({
        id: uploadId,
        fileName: selectedImage.fileName,
        progress: 0,
        status: "uploading",
        createdAt: new Date(),
      });

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 20;
        });
      }, 300);

      // Upload to S3
      const result = await uploadToS3(selectedImage.uri, selectedImage.fileName, {
        prefix: "products/",
        onProgress: (progress) => {
          setUploadProgress(progress);
          updateUpload(uploadId, { progress });
        },
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Update upload store
      updateUpload(uploadId, {
        status: "success",
        url: result.url,
        progress: 100,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Reset
      setTimeout(() => {
        setSelectedImage(null);
        setUploadProgress(0);
        Alert.alert("Success", "Image uploaded successfully!");
      }, 500);
    } catch (err: any) {
      const uploadId = `upload_${Date.now()}`;
      updateUpload(uploadId, {
        status: "error",
        error: err?.message || "Upload failed",
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Upload Failed", err?.message || "Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRetake = () => {
    setSelectedImage(null);
    setUploadProgress(0);
    clearError();
  };

  return (
    <ScreenContainer className="flex-1">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-4">
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Add Products</Text>
            <Text className="text-base text-muted">
              Capture or upload product photos to get started
            </Text>
          </View>

          {/* Image Preview */}
          {selectedImage ? (
            <Card className="gap-4">
              <View className="bg-surface rounded-lg overflow-hidden aspect-square">
                <Text className="text-center text-muted p-4">
                  Image Preview
                  {"\n"}
                  {selectedImage.fileName}
                </Text>
              </View>

              <View className="gap-2">
                <Text className="text-sm text-muted">
                  Size: {formatFileSize(selectedImage.fileSize)}
                </Text>
                <Text className="text-sm text-muted">
                  Dimensions: {selectedImage.width} × {selectedImage.height}
                </Text>
              </View>

              {/* Upload Progress */}
              {isUploading && (
                <View className="gap-2">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm font-medium text-foreground">Uploading...</Text>
                    <Text className="text-sm font-medium text-primary">
                      {Math.round(uploadProgress)}%
                    </Text>
                  </View>
                  <View className="h-2 bg-border rounded-full overflow-hidden">
                    <View
                      className="h-full bg-primary"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </View>
                </View>
              )}

              {/* Action Buttons */}
              <View className="gap-3 pt-2">
                <Button
                  label={isUploading ? "Uploading..." : "Upload Image"}
                  onPress={handleUpload}
                  disabled={isUploading}
                  variant="primary"
                />
                <Button
                  label="Retake"
                  onPress={handleRetake}
                  disabled={isUploading}
                  variant="secondary"
                />
              </View>
            </Card>
          ) : (
            <>
              {/* Capture Options */}
              <View className="gap-3">
                <Button
                  label={isLoading ? "Loading..." : "📷 Take Photo"}
                  onPress={handleCameraCapture}
                  disabled={isLoading}
                  variant="primary"
                />
                <Button
                  label={isLoading ? "Loading..." : "🖼️ Choose from Library"}
                  onPress={handleLibraryPick}
                  disabled={isLoading}
                  variant="secondary"
                />
              </View>

              {/* Error Message */}
              {error && (
                <Card className="bg-error/10 border border-error">
                  <Text className="text-error text-sm">{error}</Text>
                </Card>
              )}

              {/* Tips */}
              <Card className="gap-3">
                <Text className="text-lg font-semibold text-foreground">📸 Tips for Best Photos</Text>
                <View className="gap-2">
                  <Text className="text-sm text-muted">
                    • Use natural lighting for clear, bright photos
                  </Text>
                  <Text className="text-sm text-muted">
                    • Show the full product from multiple angles
                  </Text>
                  <Text className="text-sm text-muted">
                    • Keep the background clean and simple
                  </Text>
                  <Text className="text-sm text-muted">
                    • Maximum file size: 50 MB
                  </Text>
                </View>
              </Card>

              {/* Supported Formats */}
              <Card className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Supported Formats</Text>
                <Text className="text-sm text-muted">JPG, PNG, WebP, GIF</Text>
              </Card>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
