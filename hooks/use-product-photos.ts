import { useCallback, useState } from 'react';
import { supabase } from '@/lib/supabase-client';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

export interface ProductPhoto {
  id: number;
  productId: number;
  url: string;
  thumbnailUrl: string | null;
  isPrimary: boolean;
  displayOrder: number;
  fileSize: number | null;
  width: number | null;
  height: number | null;
  createdAt: string;
}

export function useProductPhotos() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Upload photo to Supabase Storage
  const uploadPhoto = useCallback(
    async (productId: number, fileUri: string, isPrimary: boolean = false) => {
      try {
        setError(null);
        setUploading(true);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        // Read file
        let base64Data: string;
        if (Platform.OS === 'web') {
          // Web: fetch and convert to base64
          const response = await fetch(fileUri);
          const blob = await response.blob();
          base64Data = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = reader.result as string;
              resolve(result.split(',')[1]);
            };
            reader.readAsDataURL(blob);
          });
        } else {
          // Native: read from file system
          base64Data = await FileSystem.readAsStringAsync(fileUri, {
            encoding: FileSystem.EncodingType.Base64,
          });
        }

        // Generate unique filename
        const timestamp = Date.now();
        const fileName = `${user.id}/${productId}/${timestamp}.jpg`;

        // Upload to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, Buffer.from(base64Data, 'base64'), {
            contentType: 'image/jpeg',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);

        // Save to database
        const { data: photoData, error: dbError } = await supabase
          .from('product_photos')
          .insert({
            productId,
            url: urlData.publicUrl,
            isPrimary,
            displayOrder: 0,
            fileSize: base64Data.length,
          })
          .select()
          .single();

        if (dbError) throw dbError;

        return { success: true, data: photoData };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to upload photo';
        setError(message);
        console.error('[Photos] Upload error:', err);
        return { success: false, error: message };
      } finally {
        setUploading(false);
      }
    },
    []
  );

  // Fetch photos for product
  const fetchPhotos = useCallback(async (productId: number) => {
    try {
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('product_photos')
        .select('*')
        .eq('productId', productId)
        .order('displayOrder', { ascending: true });

      if (fetchError) throw fetchError;

      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch photos';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Delete photo
  const deletePhoto = useCallback(async (photoId: number, url: string) => {
    try {
      setError(null);

      // Extract path from URL
      const path = url.split('/product-images/')[1];
      if (!path) throw new Error('Invalid photo URL');

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('product-images')
        .remove([path]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from('product_photos')
        .delete()
        .eq('id', photoId);

      if (dbError) throw dbError;

      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete photo';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Set primary photo
  const setPrimaryPhoto = useCallback(async (productId: number, photoId: number) => {
    try {
      setError(null);

      // Update all photos for this product
      const { error: updateError } = await supabase
        .from('product_photos')
        .update({ isPrimary: false })
        .eq('productId', productId);

      if (updateError) throw updateError;

      // Set new primary
      const { error: setPrimaryError } = await supabase
        .from('product_photos')
        .update({ isPrimary: true })
        .eq('id', photoId);

      if (setPrimaryError) throw setPrimaryError;

      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to set primary photo';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Reorder photos
  const reorderPhotos = useCallback(
    async (photoIds: number[]) => {
      try {
        setError(null);

        const updates = photoIds.map((id, index) => ({
          id,
          displayOrder: index,
        }));

        for (const update of updates) {
          const { error: updateError } = await supabase
            .from('product_photos')
            .update({ displayOrder: update.displayOrder })
            .eq('id', update.id);

          if (updateError) throw updateError;
        }

        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to reorder photos';
        setError(message);
        return { success: false, error: message };
      }
    },
    []
  );

  return {
    uploading,
    error,
    uploadPhoto,
    fetchPhotos,
    deletePhoto,
    setPrimaryPhoto,
    reorderPhotos,
  };
}
