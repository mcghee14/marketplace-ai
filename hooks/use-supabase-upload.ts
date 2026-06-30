import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from './use-auth';
import * as FileSystem from 'expo-file-system/legacy';

export function useSupabaseUpload() {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadImage = useCallback(async (uri: string, fileName?: string) => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }

    setUploading(true);
    setError(null);

    try {
      // Read file as base64
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const timestamp = Date.now();
      const fileNameToUse = fileName || `product-${timestamp}.jpg`;
      const filePath = `${user.id}/${timestamp}/${fileNameToUse}`;

      // Upload to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, Buffer.from(base64, 'base64'), {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload image';
      setError(message);
      return null;
    } finally {
      setUploading(false);
    }
  }, [user]);

  return {
    uploading,
    error,
    uploadImage,
  };
}
