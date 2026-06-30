import { useCallback, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

export type MarketplaceType = 'ebay' | 'etsy' | 'mercari' | 'poshmark' | 'vinted' | 'shopify';

export interface MarketplaceAccount {
  id: number;
  userId: string;
  marketplace: MarketplaceType;
  accountName: string;
  isConnected: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: string | null;
  connectedAt: string;
  lastSyncAt: string | null;
}

export interface MarketplaceListing {
  id: number;
  productId: number;
  marketplaceAccountId: number;
  marketplace: MarketplaceType;
  externalId: string;
  title: string;
  description: string;
  price: number;
  quantity: number;
  status: 'active' | 'sold' | 'delisted' | 'draft';
  url: string | null;
  createdAt: string;
  updatedAt: string;
}

export function useMarketplaceIntegrations() {
  const [accounts, setAccounts] = useState<MarketplaceAccount[]>([]);
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch connected marketplace accounts
  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: fetchError } = await supabase
        .from('marketplace_accounts')
        .select('*')
        .eq('userId', user.id);

      if (fetchError) throw fetchError;

      setAccounts(data || []);
      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch accounts';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Connect marketplace account
  const connectAccount = useCallback(
    async (marketplace: MarketplaceType, accountName: string, accessToken: string, refreshToken?: string) => {
      try {
        setError(null);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { data, error: insertError } = await supabase
          .from('marketplace_accounts')
          .insert({
            userId: user.id,
            marketplace,
            accountName,
            accessToken,
            refreshToken,
            isConnected: true,
            connectedAt: new Date().toISOString(),
          })
          .select()
          .single();

        if (insertError) throw insertError;

        setAccounts([...accounts, data]);
        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to connect account';
        setError(message);
        return { success: false, error: message };
      }
    },
    [accounts]
  );

  // Disconnect marketplace account
  const disconnectAccount = useCallback(
    async (accountId: number) => {
      try {
        setError(null);

        const { error: deleteError } = await supabase
          .from('marketplace_accounts')
          .delete()
          .eq('id', accountId);

        if (deleteError) throw deleteError;

        setAccounts(accounts.filter(a => a.id !== accountId));
        return { success: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to disconnect account';
        setError(message);
        return { success: false, error: message };
      }
    },
    [accounts]
  );

  // Create listing on marketplace
  const createListing = useCallback(
    async (
      productId: number,
      marketplaceAccountId: number,
      marketplace: MarketplaceType,
      listingData: {
        title: string;
        description: string;
        price: number;
        quantity: number;
      }
    ) => {
      try {
        setError(null);

        // Call backend to create listing on marketplace
        const response = await fetch('/api/marketplace/create-listing', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            productId,
            marketplaceAccountId,
            marketplace,
            ...listingData,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to create listing');
        }

        const result = await response.json();

        // Save to database
        const { data, error: insertError } = await supabase
          .from('marketplace_listings')
          .insert({
            productId,
            marketplaceAccountId,
            marketplace,
            externalId: result.externalId,
            title: listingData.title,
            description: listingData.description,
            price: listingData.price,
            quantity: listingData.quantity,
            status: 'active',
            url: result.url,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        setListings([...listings, data]);
        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create listing';
        setError(message);
        return { success: false, error: message };
      }
    },
    [listings]
  );

  // Update listing
  const updateListing = useCallback(
    async (listingId: number, updates: Partial<MarketplaceListing>) => {
      try {
        setError(null);

        const { data, error: updateError } = await supabase
          .from('marketplace_listings')
          .update(updates)
          .eq('id', listingId)
          .select()
          .single();

        if (updateError) throw updateError;

        setListings(listings.map(l => (l.id === listingId ? data : l)));
        return { success: true, data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update listing';
        setError(message);
        return { success: false, error: message };
      }
    },
    [listings]
  );

  // Delist product from marketplace
  const delistProduct = useCallback(
    async (listingId: number) => {
      try {
        setError(null);

        // Call backend to delist
        await fetch(`/api/marketplace/delist/${listingId}`, {
          method: 'POST',
        });

        // Update status
        return updateListing(listingId, { status: 'delisted' });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delist product';
        setError(message);
        return { success: false, error: message };
      }
    },
    [updateListing]
  );

  // Fetch listings for product
  const fetchListings = useCallback(async (productId: number) => {
    try {
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('marketplace_listings')
        .select('*')
        .eq('productId', productId);

      if (fetchError) throw fetchError;

      setListings(data || []);
      return { success: true, data };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch listings';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  // Sync all listings
  const syncAllListings = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      const response = await fetch('/api/marketplace/sync-all', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to sync listings');
      }

      // Refresh listings
      await fetchAccounts();
      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to sync listings';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [fetchAccounts]);

  return {
    accounts,
    listings,
    loading,
    error,
    fetchAccounts,
    connectAccount,
    disconnectAccount,
    createListing,
    updateListing,
    delistProduct,
    fetchListings,
    syncAllListings,
  };
}
