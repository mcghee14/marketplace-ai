import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { compressImage, validateImage, formatFileSize, getFileSize } from "@/lib/_core/image-utils";

export interface PickedImage {
  uri: string;
  width: number;
  height: number;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface CameraPickerOptions {
  maxSizeMB?: number;
  compressionQuality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

/**
 * Hook for camera and image picker functionality
 */
export function useCameraPicker(options: CameraPickerOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);
  const [libraryPermission, setLibraryPermission] = useState<boolean | null>(null);

  /**
   * Request camera permission
   */
  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      setCameraPermission(permission.granted);
      return permission.granted;
    } catch (err) {
      console.error("Camera permission error:", err);
      setError("Failed to request camera permission");
      return false;
    }
  };

  /**
   * Request library permission
   */
  const requestLibraryPermission = async (): Promise<boolean> => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setLibraryPermission(permission.granted);
      return permission.granted;
    } catch (err) {
      console.error("Library permission error:", err);
      setError("Failed to request library permission");
      return false;
    }
  };

  /**
   * Pick image from camera
   */
  const pickFromCamera = async (): Promise<PickedImage | null> => {
    try {
      setIsLoading(true);
      setError(null);

      // Request permission
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        setError("Camera permission denied");
        return null;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (result.canceled) {
        return null;
      }

      const asset = result.assets[0];
      const fileName = asset.fileName || `photo_${Date.now()}.jpg`;
      return await processImage(asset.uri, fileName);
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to pick from camera";
      setError(errorMessage);
      console.error("Camera picker error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Pick image from library
   */
  const pickFromLibrary = async (): Promise<PickedImage | null> => {
    try {
      setIsLoading(true);
      setError(null);

      // Request permission
      const hasPermission = await requestLibraryPermission();
      if (!hasPermission) {
        setError("Library permission denied");
        return null;
      }

      // Launch picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (result.canceled) {
        return null;
      }

      const asset = result.assets[0];
      return await processImage(asset.uri, asset.fileName || "image.jpg");
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to pick from library";
      setError(errorMessage);
      console.error("Library picker error:", err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Process picked image (validate, compress, etc.)
   */
  const processImage = async (uri: string, fileName: string): Promise<PickedImage | null> => {
    try {
      // Validate file
      const fileSize = await getFileSize(uri);
      const validation = validateImage(fileName, fileSize, options.maxSizeMB || 50);

      if (!validation.valid) {
        setError(validation.error);
        return null;
      }

      // Compress image
      const compressedUri = await compressImage(uri, {
        maxWidth: options.maxWidth || 1920,
        maxHeight: options.maxHeight || 1920,
        compressionQuality: options.compressionQuality || 0.8,
      });

      // Get compressed file size
      const compressedSize = await getFileSize(compressedUri);

      // Return processed image info
      return {
        uri: compressedUri,
        width: 1920,
        height: 1440,
        fileName,
        fileSize: compressedSize,
        mimeType: "image/jpeg",
      };
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to process image";
      setError(errorMessage);
      console.error("Image processing error:", err);
      return null;
    }
  };

  /**
   * Clear error
   */
  const clearError = () => setError(null);

  return {
    isLoading,
    error,
    cameraPermission,
    libraryPermission,
    pickFromCamera,
    pickFromLibrary,
    requestCameraPermission,
    requestLibraryPermission,
    clearError,
  };
}
