import { useCallback, useState } from 'react';

export interface PricingSuggestion {
  marketplace: string;
  suggestedPrice: number;
  minPrice: number;
  maxPrice: number;
  marketAverage: number;
  confidence: number;
  reasoning: string;
}

export interface PricingHistory {
  date: string;
  price: number;
  marketplace: string;
  status: 'active' | 'sold' | 'delisted';
}

export function usePricing() {
  const [suggestions, setSuggestions] = useState<PricingSuggestion[]>([]);
  const [history, setHistory] = useState<PricingHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get pricing suggestions for a product
  const getPricingSuggestions = useCallback(
    async (productData: {
      title: string;
      category: string;
      condition: string;
      brand?: string;
      marketplaces?: string[];
    }) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/pricing/suggestions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productData),
        });

        if (!response.ok) {
          throw new Error('Failed to get pricing suggestions');
        }

        const data = await response.json();
        setSuggestions(data.suggestions || []);

        return { success: true, data: data.suggestions };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to get pricing suggestions';
        setError(message);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Get market data for category
  const getMarketData = useCallback(
    async (category: string, condition?: string) => {
      try {
        setError(null);

        const response = await fetch(
          `/api/pricing/market-data?category=${encodeURIComponent(category)}${
            condition ? `&condition=${encodeURIComponent(condition)}` : ''
          }`
        );

        if (!response.ok) {
          throw new Error('Failed to get market data');
        }

        const data = await response.json();
        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to get market data';
        setError(message);
        return { success: false, error: message };
      }
    },
    []
  );

  // Get pricing history for product
  const getPricingHistory = useCallback(async (productId: number) => {
    try {
      setError(null);

      const response = await fetch(`/api/pricing/history/${productId}`);

      if (!response.ok) {
        throw new Error('Failed to get pricing history');
      }

      const data = await response.json();
      setHistory(data.history || []);

      return { success: true, data: data.history };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to get pricing history';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Optimize prices across all marketplaces
  const optimizePrices = useCallback(async (productId: number) => {
    try {
      setError(null);
      setLoading(true);

      const response = await fetch('/api/pricing/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        throw new Error('Failed to optimize prices');
      }

      const data = await response.json();
      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to optimize prices';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Track price changes
  const trackPriceChange = useCallback(
    async (productId: number, marketplace: string, newPrice: number) => {
      try {
        setError(null);

        const response = await fetch('/api/pricing/track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            productId,
            marketplace,
            price: newPrice,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to track price change');
        }

        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to track price change';
        setError(message);
        return { success: false, error: message };
      }
    },
    []
  );

  return {
    suggestions,
    history,
    loading,
    error,
    getPricingSuggestions,
    getMarketData,
    getPricingHistory,
    optimizePrices,
    trackPriceChange,
  };
}
