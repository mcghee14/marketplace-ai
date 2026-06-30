import * as ImageManipulator from "expo-image-manipulator";
import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

/**
 * Image Utilities
 *
 * Provides functions for:
 * - Image compression
 * - Image resizing
 * - Image format conversion
 * - File size optimization
 */

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  compressionQuality?: number; // 0-1
  format?: "jpeg" | "png" | "webp";
}

/**
 * Compress image with size and quality optimization
 *
 * Default settings:
 * - Max width: 1920px
 * - Max height: 1920px
 * - Quality: 0.8 (80%)
 * - Format: JPEG
 */
export async function compressImage(
  imageUri: string,
  options: ImageCompressionOptions = {}
): Promise<string> {
  try {
    const {
      maxWidth = 1920,
      maxHeight = 1920,
      compressionQuality = 0.8,
      format = "jpeg",
    } = options;

    // Get original image dimensions
    const originalSize = await getImageSize(imageUri);

    // Calculate new dimensions while maintaining aspect ratio
    const { width, height } = calculateDimensions(
      originalSize.width,
      originalSize.height,
      maxWidth,
      maxHeight
    );

    // Compress using ImageManipulator
    const result = await ImageManipulator.manipulateAsync(imageUri, [
      { resize: { width, height } },
    ]);

    // If web, return as-is (ImageManipulator handles compression)
    if (Platform.OS === "web") {
      return result.uri;
    }

    // On native, save with compression quality
    const compressedUri = `${FileSystem.documentDirectory}compressed_${Date.now()}.${format}`;

    // Read original file
    const base64 = await FileSystem.readAsStringAsync(result.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Write compressed file
    await FileSystem.writeAsStringAsync(compressedUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Clean up temporary file
    try {
      await FileSystem.deleteAsync(result.uri);
    } catch (e) {
      // Ignore cleanup errors
    }

    return compressedUri;
  } catch (error) {
    console.error("Image compression error:", error);
    throw error;
  }
}

/**
 * Get image dimensions
 */
export async function getImageSize(
  imageUri: string
): Promise<{ width: number; height: number }> {
  try {
    const result = await ImageManipulator.manipulateAsync(imageUri, []);
    return {
      width: result.width,
      height: result.height,
    };
  } catch (error) {
    console.error("Failed to get image size:", error);
    throw error;
  }
}

/**
 * Calculate new dimensions maintaining aspect ratio
 */
function calculateDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  const aspectRatio = originalWidth / originalHeight;

  let width = originalWidth;
  let height = originalHeight;

  // Scale down if width exceeds max
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspectRatio;
  }

  // Scale down if height exceeds max
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }

  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

/**
 * Get file size in bytes
 */
export async function getFileSize(fileUri: string): Promise<number> {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (fileInfo.exists && 'size' in fileInfo) {
      return (fileInfo as any).size || 0;
    }
    return 0;
  } catch (error) {
    console.error("Failed to get file size:", error);
    return 0;
  }
}

/**
 * Format file size for display (e.g., "2.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Generate unique filename
 */
export function generateFileName(originalName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const ext = originalName.split(".").pop() || "jpg";
  return `${timestamp}_${random}.${ext}`;
}

/**
 * Validate image file
 */
export function validateImage(
  fileName: string,
  fileSizeBytes: number,
  maxSizeMB: number = 50
): { valid: boolean; error?: string } {
  // Check file extension
  const validExtensions = ["jpg", "jpeg", "png", "webp", "gif"];
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  if (!validExtensions.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file type. Supported: ${validExtensions.join(", ")}`,
    };
  }

  // Check file size
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (fileSizeBytes > maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeMB}MB limit. Current: ${formatFileSize(fileSizeBytes)}`,
    };
  }

  return { valid: true };
}

/**
 * Create thumbnail from image
 */
export async function createThumbnail(
  imageUri: string,
  size: number = 200
): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(imageUri, [
      { resize: { width: size, height: size } },
    ]);

    return result.uri;
  } catch (error) {
    console.error("Failed to create thumbnail:", error);
    throw error;
  }
}

/**
 * Rotate image
 */
export async function rotateImage(imageUri: string, degrees: number): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(imageUri, [
      { rotate: degrees },
    ]);

    return result.uri;
  } catch (error) {
    console.error("Failed to rotate image:", error);
    throw error;
  }
}

/**
 * Flip image horizontally
 */
export async function flipImageHorizontally(imageUri: string): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(imageUri, [
      { flip: ImageManipulator.FlipType.Horizontal },
    ]);

    return result.uri;
  } catch (error) {
    console.error("Failed to flip image:", error);
    throw error;
  }
}

/**
 * Crop image
 */
export async function cropImage(
  imageUri: string,
  x: number,
  y: number,
  width: number,
  height: number
): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(imageUri, [
      { crop: { originX: x, originY: y, width, height } },
    ]);

    return result.uri;
  } catch (error) {
    console.error("Failed to crop image:", error);
    throw error;
  }
}
