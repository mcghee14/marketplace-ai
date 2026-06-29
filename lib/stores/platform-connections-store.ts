/**
 * Platform Connections Store
 * Zustand store for managing platform connections and OAuth state
 */

import { create } from "zustand";
import { PlatformType, OAuthToken } from "@/lib/_core/platform-connector";

export interface PlatformConnectionState {
  platform: PlatformType;
  accountName?: string;
  accountId?: string;
  status: "active" | "inactive" | "error" | "expired";
  syncStatus: "idle" | "syncing" | "error";
  lastSyncedAt?: Date;
  lastSyncError?: string;
  isConnected: boolean;
}

export interface PlatformConnectionsStore {
  // State
  connections: Record<PlatformType, PlatformConnectionState | null>;
  oauthState: string | null;
  oauthLoading: boolean;
  oauthError: string | null;

  // Connection Management
  setConnection(platform: PlatformType, connection: PlatformConnectionState): void;
  removeConnection(platform: PlatformType): void;
  getConnection(platform: PlatformType): PlatformConnectionState | null;
  isConnected(platform: PlatformType): boolean;

  // OAuth Flow
  setOAuthState(state: string): void;
  clearOAuthState(): void;
  setOAuthLoading(loading: boolean): void;
  setOAuthError(error: string | null): void;

  // Sync Status
  setSyncStatus(platform: PlatformType, status: "idle" | "syncing" | "error"): void;
  setSyncError(platform: PlatformType, error: string): void;
  updateSyncTime(platform: PlatformType): void;

  // Batch Operations
  getAllConnections(): PlatformConnectionState[];
  getConnectedPlatforms(): PlatformType[];
  disconnectAll(): void;
}

export const usePlatformConnectionsStore = create<PlatformConnectionsStore>((set, get) => ({
  connections: {
    ebay: null,
    etsy: null,
    mercari: null,
    poshmark: null,
    vinted: null,
  },
  oauthState: null,
  oauthLoading: false,
  oauthError: null,

  setConnection: (platform, connection) => {
    set((state) => ({
      connections: {
        ...state.connections,
        [platform]: connection,
      },
    }));
  },

  removeConnection: (platform) => {
    set((state) => ({
      connections: {
        ...state.connections,
        [platform]: null,
      },
    }));
  },

  getConnection: (platform) => {
    return get().connections[platform];
  },

  isConnected: (platform) => {
    const connection = get().connections[platform];
    return connection !== null && connection.status === "active";
  },

  setOAuthState: (state) => {
    set({ oauthState: state });
  },

  clearOAuthState: () => {
    set({ oauthState: null });
  },

  setOAuthLoading: (loading) => {
    set({ oauthLoading: loading });
  },

  setOAuthError: (error) => {
    set({ oauthError: error });
  },

  setSyncStatus: (platform, status) => {
    const connection = get().connections[platform];
    if (connection) {
      set((state) => ({
        connections: {
          ...state.connections,
          [platform]: {
            ...connection,
            syncStatus: status,
          },
        },
      }));
    }
  },

  setSyncError: (platform, error) => {
    const connection = get().connections[platform];
    if (connection) {
      set((state) => ({
        connections: {
          ...state.connections,
          [platform]: {
            ...connection,
            status: "error",
            lastSyncError: error,
          },
        },
      }));
    }
  },

  updateSyncTime: (platform) => {
    const connection = get().connections[platform];
    if (connection) {
      set((state) => ({
        connections: {
          ...state.connections,
          [platform]: {
            ...connection,
            lastSyncedAt: new Date(),
            syncStatus: "idle",
          },
        },
      }));
    }
  },

  getAllConnections: () => {
    const connections = get().connections;
    return Object.values(connections).filter((conn) => conn !== null) as PlatformConnectionState[];
  },

  getConnectedPlatforms: () => {
    const connections = get().connections;
    return (Object.entries(connections) as [PlatformType, PlatformConnectionState | null][])
      .filter(([_, conn]) => conn !== null && conn.status === "active")
      .map(([platform]) => platform);
  },

  disconnectAll: () => {
    set({
      connections: {
        ebay: null,
        etsy: null,
        mercari: null,
        poshmark: null,
        vinted: null,
      },
    });
  },
}));

/**
 * Hook for managing a single platform connection
 */
export function usePlatformConnection(platform: PlatformType) {
  const store = usePlatformConnectionsStore();

  return {
    connection: store.getConnection(platform),
    isConnected: store.isConnected(platform),
    connect: (connection: PlatformConnectionState) => store.setConnection(platform, connection),
    disconnect: () => store.removeConnection(platform),
    setSyncStatus: (status: "idle" | "syncing" | "error") =>
      store.setSyncStatus(platform, status),
    setSyncError: (error: string) => store.setSyncError(platform, error),
    updateSyncTime: () => store.updateSyncTime(platform),
  };
}
