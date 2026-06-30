import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase-client';

export interface Product {
  id: number;
  userId: string;
  name: string;
  description: string | null;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  brand: string | null;
  color: string | null;
  material: string | null;
  size: string | null;
  quantity: number;
  isListed: boolean;
  isArchived: boolean;
  aiDetectedDetails: any | null;
  flaws: string | null;
  accessories: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  brand?: string;
  color?: string;
  material?: string;
  size?: string;
  quantity?: number;
  flaws?: string;
  accessories?: string;
  isListed?: boolean;
  isArchived?: boolean;
  aiDetectedDetails?: any;
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all products for current user
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('userId', user.id)
        .order('createdAt', { ascending: false });

      if (fetchError) throw fetchError;

      setProducts(data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(message);
      console.error('[Products] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new product
  const createProduct = useCallback(
    async (input: CreateProductInput) => {
      try {
        setError(null);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { data, error: createError } = await supabase
          .from('products')
          .insert({
            userId: user.id,
            ...input,
            quantity: input.quantity || 1,
          })
          .select()
          .single();

        if (createError) throw createError;

        setProducts([data, ...products]);
        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create product';
        setError(message);
        return { success: false, error: message };
      }
    },
    [products]
  );

  // Update product
  const updateProduct = useCallback(
    async (id: number, updates: Partial<CreateProductInput>) => {
      try {
        setError(null);

        const { data, error: updateError } = await supabase
          .from('products')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (updateError) throw updateError;

        setProducts(products.map(p => (p.id === id ? data : p)));
        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update product';
        setError(message);
        return { success: false, error: message };
      }
    },
    [products]
  );

  // Delete product
  const deleteProduct = useCallback(
    async (id: number) => {
      try {
        setError(null);

        const { error: deleteError } = await supabase
          .from('products')
          .delete()
          .eq('id', id);

        if (deleteError) throw deleteError;

        setProducts(products.filter(p => p.id !== id));
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete product';
        setError(message);
        return { success: false, error: message };
      }
    },
    [products]
  );

  // Archive product
  const archiveProduct = useCallback(
    async (id: number) => {
      return updateProduct(id, { isArchived: true });
    },
    [updateProduct]
  );

  // Unarchive product
  const unarchiveProduct = useCallback(
    async (id: number) => {
      return updateProduct(id, { isArchived: false });
    },
    [updateProduct]
  );

  // Toggle listing status
  const toggleListing = useCallback(
    async (id: number, isListed: boolean) => {
      return updateProduct(id, { isListed });
    },
    [updateProduct]
  );

  // Update AI detected details
  const updateAIDetails = useCallback(
    async (id: number, aiDetails: any) => {
      return updateProduct(id, { aiDetectedDetails: aiDetails });
    },
    [updateProduct]
  );

  // Initialize on mount
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    archiveProduct,
    unarchiveProduct,
    toggleListing,
    updateAIDetails,
  };
}
