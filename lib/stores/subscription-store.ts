import { create } from "zustand";

export interface SubscriptionTier {
  id: number;
  name: string;
  displayName: string;
  monthlyPrice: number;
  annualPrice: number;
  features: Record<string, boolean>;
  maxProducts: number;
  maxListingsPerMonth: number;
  aiEnabled: boolean;
  backgroundRemovalEnabled: boolean;
  bulkOperationsEnabled: boolean;
}

export interface UserSubscription {
  id: number;
  userId: number;
  tierId: number;
  status: "active" | "paused" | "cancelled" | "expired";
  billingCycle: "monthly" | "annual";
  renewsAt: Date | null;
  tier: SubscriptionTier;
}

interface SubscriptionStore {
  subscription: UserSubscription | null;
  tiers: SubscriptionTier[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setSubscription: (subscription: UserSubscription | null) => void;
  setTiers: (tiers: SubscriptionTier[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  hasFeature: (feature: string) => boolean;
  reset: () => void;
}

export const useSubscriptionStore = create<SubscriptionStore>((set, get) => ({
  subscription: null,
  tiers: [],
  isLoading: false,
  error: null,

  setSubscription: (subscription) => set({ subscription, error: null }),

  setTiers: (tiers) => set({ tiers }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  hasFeature: (feature: string) => {
    const { subscription } = get();
    if (!subscription) {
      // Free tier features
      return ["basic_listings", "single_photo"].includes(feature);
    }
    return subscription.tier.features[feature] || false;
  },

  reset: () =>
    set({
      subscription: null,
      tiers: [],
      isLoading: false,
      error: null,
    }),
}));
