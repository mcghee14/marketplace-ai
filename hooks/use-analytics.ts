import { useCallback, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

export interface SalesMetrics {
  totalSales: number;
  totalRevenue: number;
  averagePrice: number;
  totalListings: number;
  activeListings: number;
  soldItems: number;
  conversionRate: number;
}

export interface DailySales {
  date: string;
  sales: number;
  revenue: number;
  items: number;
}

export interface CategoryMetrics {
  category: string;
  sales: number;
  revenue: number;
  averagePrice: number;
}

export interface MarketplaceMetrics {
  marketplace: string;
  sales: number;
  revenue: number;
  activeListings: number;
}

export function useAnalytics() {
  const [metrics, setMetrics] = useState<SalesMetrics | null>(null);
  const [dailySales, setDailySales] = useState<DailySales[]>([]);
  const [categoryMetrics, setCategoryMetrics] = useState<CategoryMetrics[]>([]);
  const [marketplaceMetrics, setMarketplaceMetrics] = useState<MarketplaceMetrics[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch overall sales metrics
  const fetchMetrics = useCallback(async (days: number = 30) => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: fetchError } = await supabase
        .rpc('get_sales_metrics', {
          user_id: user.id,
          days,
        });

      if (fetchError) throw fetchError;

      setMetrics(data);
      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch metrics';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch daily sales data
  const fetchDailySales = useCallback(async (days: number = 30) => {
    try {
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: fetchError } = await supabase
        .rpc('get_daily_sales', {
          user_id: user.id,
          days,
        });

      if (fetchError) throw fetchError;

      setDailySales(data || []);
      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch daily sales';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Fetch category metrics
  const fetchCategoryMetrics = useCallback(async (days: number = 30) => {
    try {
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: fetchError } = await supabase
        .rpc('get_category_metrics', {
          user_id: user.id,
          days,
        });

      if (fetchError) throw fetchError;

      setCategoryMetrics(data || []);
      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch category metrics';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Fetch marketplace metrics
  const fetchMarketplaceMetrics = useCallback(async (days: number = 30) => {
    try {
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: fetchError } = await supabase
        .rpc('get_marketplace_metrics', {
          user_id: user.id,
          days,
        });

      if (fetchError) throw fetchError;

      setMarketplaceMetrics(data || []);
      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch marketplace metrics';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Fetch all analytics
  const fetchAllAnalytics = useCallback(async (days: number = 30) => {
    try {
      setLoading(true);
      setError(null);

      await Promise.all([
        fetchMetrics(days),
        fetchDailySales(days),
        fetchCategoryMetrics(days),
        fetchMarketplaceMetrics(days),
      ]);

      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch analytics';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [fetchMetrics, fetchDailySales, fetchCategoryMetrics, fetchMarketplaceMetrics]);

  return {
    metrics,
    dailySales,
    categoryMetrics,
    marketplaceMetrics,
    loading,
    error,
    fetchMetrics,
    fetchDailySales,
    fetchCategoryMetrics,
    fetchMarketplaceMetrics,
    fetchAllAnalytics,
  };
}
