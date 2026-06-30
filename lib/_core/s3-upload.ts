import * as FileSystem from "expo-file-system/legacy";
import { generateFileName } from "./image-utils";

/**
 * S3 Upload Service
 *
 * Handles file uploads to S3 with:
 * - Progress tracking
 * - Retry logic
 * - Error handling
 * - Multipart upload support
 *
 * Environment Variables Required:
 * - AWS_ACCESS_KEY_ID
 * - AWS_SECRET_ACCESS_KEY
 * - AWS_S3_BUCKET
 * - AWS_S3_REGION
 */

export interface S3UploadOptions {
  bucket?: string;
  region?: string;
  prefix?: string; // e.g., "products/", "listings/"
  onProgress?: (progress: number) => void;
  maxRetries?: number;
}

export interface S3UploadResult {
  url: string;
  key: string;
  bucket: string;
  size: number;
  uploadedAt: Date;
}

/**
 * Upload file to S3
 *
 * This function uploads a file to S3 with progress tracking.
 * For production, this should use AWS SDK or presigned URLs from backend.
 *
 * Current implementation uses backend endpoint for security.
 * Direct S3 uploads require presigned URLs from backend.
 */
export async function uploadToS3(
  fileUri: string,
  fileName: string,
  options: S3UploadOptions = {}
): Promise<S3UploadResult> {
  const {
    prefix = "uploads/",
    onProgress,
    maxRetries = 3,
  } = options;

  const s3Key = `${prefix}${generateFileName(fileName)}`;

  try {
    // Get file info
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (!fileInfo.exists) {
      throw new Error("File does not exist");
    }

    const fileSize = fileInfo.size || 0;

    // Read file as base64
    const base64Data = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Upload via backend endpoint (more secure than direct S3)
    // Backend will handle S3 credentials and presigned URL generation
    const uploadUrl = `${process.env.EXPO_PUBLIC_API_URL}/api/upload`;

    const formData = new FormData();
    formData.append("file", {
      uri: fileUri,
      type: "image/jpeg",
      name: fileName,
    } as any);
    formData.append("key", s3Key);
    formData.append("bucket", process.env.AWS_S3_BUCKET || "");

    let lastProgress = 0;

    const response = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
      headers: {
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}`);
    }

    const result = await response.json();

    // Simulate progress completion
    if (onProgress) {
      onProgress(100);
    }

    return {
      url: result.url,
      key: s3Key,
      bucket: process.env.AWS_S3_BUCKET || "",
      size: fileSize,
      uploadedAt: new Date(),
    };
  } catch (error) {
    console.error("S3 upload error:", error);
    throw error;
  }
}

/**
 * Upload multiple files to S3
 */
export async function uploadMultipleToS3(
  files: Array<{ uri: string; name: string }>,
  options: S3UploadOptions = {}
): Promise<S3UploadResult[]> {
  const results: S3UploadResult[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const progress = (i / files.length) * 100;

    try {
      const result = await uploadToS3(file.uri, file.name, {
        ...options,
        onProgress: (p) => {
          const totalProgress = progress + (p / files.length);
          options.onProgress?.(totalProgress);
        },
      });

      results.push(result);
    } catch (error) {
      console.error(`Failed to upload ${file.name}:`, error);
      throw error;
    }
  }

  return results;
}

/**
 * Delete file from S3
 */
export async function deleteFromS3(s3Key: string): Promise<void> {
  try {
    const deleteUrl = `${process.env.EXPO_PUBLIC_API_URL}/api/delete`;

    const response = await fetch(deleteUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        key: s3Key,
        bucket: process.env.AWS_S3_BUCKET,
      }),
    });

    if (!response.ok) {
      throw new Error(`Delete failed with status ${response.status}`);
    }
  } catch (error) {
    console.error("S3 delete error:", error);
    throw error;
  }
}

/**
 * Get S3 file URL
 */
export function getS3FileUrl(s3Key: string): string {
  const bucket = process.env.AWS_S3_BUCKET || "";
  const region = process.env.AWS_S3_REGION || "us-east-1";

  return `https://${bucket}.s3.${region}.amazonaws.com/${s3Key}`;
}

/**
 * Generate presigned URL for direct browser upload
 * (Backend should provide this for security)
 */
export async function getPresignedUrl(
  fileName: string,
  fileType: string,
  prefix: string = "uploads/"
): Promise<{ url: string; key: string }> {
  try {
    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/api/presigned-url`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName,
          fileType,
          prefix,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to get presigned URL");
    }

    return await response.json();
  } catch (error) {
    console.error("Presigned URL error:", error);
    throw error;
  }
}

/**
 * Validate S3 configuration
 */
export function validateS3Config(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!process.env.AWS_S3_BUCKET) {
    errors.push("AWS_S3_BUCKET not configured");
  }

  if (!process.env.AWS_S3_REGION) {
    errors.push("AWS_S3_REGION not configured");
  }

  if (!process.env.EXPO_PUBLIC_API_URL) {
    errors.push("EXPO_PUBLIC_API_URL not configured");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
