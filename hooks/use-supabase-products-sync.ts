import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase-client';
import { useAuth } from './use-auth';
import { useSupabaseRealtime } from './use-supabase-realtime';

export interface Product {
  id: string;
  title: string;
  description?: string;
  sku?: string;
  price?: number;
  quantity: number;
  image_url?: string;
  marketplace_listings?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export function useSupabaseProductsSync() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error'>('synced');

  const fetchProducts = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    setSyncStatus('syncing');
    
    try {
      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setProducts(data || []);
      setSyncStatus('synced');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(message);
      setSyncStatus('error');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Real-time sync
  useSupabaseRealtime(
    'products',
    (newData) => {
      // On insert
      setProducts(prev => [newData, ...prev]);
      setSyncStatus('synced');
    },
    (updatedData) => {
      // On update
      setProducts(prev => prev.map(p => p.id === updatedData.id ? updatedData : p));
      setSyncStatus('synced');
    },
    (deletedData) => {
      // On delete
      setProducts(prev => prev.filter(p => p.id !== deletedData.id));
      setSyncStatus('synced');
    }
  );

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user]);

  const addProduct = useCallback(async (product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user) return;

    setSyncStatus('syncing');

    try {
      const { data, error: insertError } = await supabase
        .from('products')
        .insert([{ ...product, user_id: user.id }])
        .select()
        .single();

      if (insertError) throw insertError;
      // Real-time listener will handle the update
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add product';
      setError(message);
      setSyncStatus('error');
    }
  }, [user]);

  const updateProduct = useCallback(async (id: string, updates: Partial<Product>) => {
    if (!user) return;

    setSyncStatus('syncing');

    try {
      const { data, error: updateError } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;
      // Real-time listener will handle the update
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update product';
      setError(message);
      setSyncStatus('error');
    }
  }, [user]);

  const deleteProduct = useCallback(async (id: string) => {
    if (!user) return;

    setSyncStatus('syncing');

    try {
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;
      // Real-time listener will handle the update
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete product';
      setError(message);
      setSyncStatus('error');
    }
  }, [user]);

  return {
    products,
    loading,
    error,
    syncStatus,
    fetchProducts,
    addProduct,
    updateProduct,
    deleteProduct,
  };
}
