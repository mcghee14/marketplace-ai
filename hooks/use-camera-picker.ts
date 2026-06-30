import { useState } from "react";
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
 * Note: Camera and image picker require native permissions
 * This is a simplified version for web/demo purposes
 */
export function useCameraPicker(options: CameraPickerOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);
  const [libraryPermission, setLibraryPermission] = useState<boolean | null>(null);

  /**
   * Request camera permission (native only)
   */
  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      // This would use expo-camera on native
      // For now, return true for demo
      setCameraPermission(true);
      return true;
    } catch (err) {
      console.error("Camera permission error:", err);
      setError("Failed to request camera permission");
      return false;
    }
  };

  /**
   * Request library permission (native only)
   */
  const requestLibraryPermission = async (): Promise<boolean> => {
    try {
      // This would use expo-image-picker on native
      // For now, return true for demo
      setLibraryPermission(true);
      return true;
    } catch (err) {
      console.error("Library permission error:", err);
      setError("Failed to request library permission");
      return false;
    }
  };

  /**
   * Pick image from camera (native only)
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

      // This would launch camera on native
      // For web/demo, show error message
      setError("Camera is not available in this environment. Please use a real device or simulator.");
      return null;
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
   * Pick image from library (native only)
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

      // This would launch image picker on native
      // For web/demo, show error message
      setError("Image picker is not available in this environment. Please use a real device or simulator.");
      return null;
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
        setError(validation.error || "Image validation failed");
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
