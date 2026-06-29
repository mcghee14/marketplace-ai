import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface Product {
  id: string;
  userId: string;
  title: string;
  description?: string;
  price: number;
  quantity: number;
  images: string[];
  category?: string;
  sku?: string;
  status: "active" | "inactive" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryFilters {
  search?: string;
  category?: string;
  status?: "active" | "inactive" | "archived";
  priceMin?: number;
  priceMax?: number;
  sortBy?: "name" | "price" | "quantity" | "created";
  sortOrder?: "asc" | "desc";
}

interface InventoryStore {
  products: Product[];
  filters: InventoryFilters;
  isLoading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  totalCount: number;

  // Actions
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  setFilters: (filters: InventoryFilters) => void;
  setPage: (page: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setTotalCount: (count: number) => void;
  clearError: () => void;
  reset: () => void;

  // Computed
  getFilteredProducts: () => Product[];
  getProductById: (id: string) => Product | undefined;
  getTotalValue: () => number;
  getLowStockProducts: (threshold: number) => Product[];
}

const initialFilters: InventoryFilters = {
  sortBy: "created",
  sortOrder: "desc",
};

export const useInventoryStore = create<InventoryStore>()(
  subscribeWithSelector((set, get) => ({
    products: [],
    filters: initialFilters,
    isLoading: false,
    error: null,
    page: 1,
    pageSize: 20,
    totalCount: 0,

    setProducts: (products: Product[]) =>
      set({
        products,
      }),

    addProduct: (product: Product) =>
      set((state) => ({
        products: [product, ...state.products],
        totalCount: state.totalCount + 1,
      })),

    updateProduct: (id: string, updates: Partial<Product>) =>
      set((state) => ({
        products: state.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      })),

    removeProduct: (id: string) =>
      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
        totalCount: Math.max(0, state.totalCount - 1),
      })),

    setFilters: (filters: InventoryFilters) =>
      set({
        filters: { ...get().filters, ...filters },
        page: 1, // Reset to first page when filters change
      }),

    setPage: (page: number) =>
      set({
        page,
      }),

    setLoading: (loading: boolean) =>
      set({
        isLoading: loading,
      }),

    setError: (error: string | null) =>
      set({
        error,
      }),

    setTotalCount: (count: number) =>
      set({
        totalCount: count,
      }),

    clearError: () =>
      set({
        error: null,
      }),

    reset: () =>
      set({
        products: [],
        filters: initialFilters,
        isLoading: false,
        error: null,
        page: 1,
        totalCount: 0,
      }),

    getFilteredProducts: () => {
      const state = get();
      let filtered = [...state.products];

      // Apply search filter
      if (state.filters.search) {
        const search = state.filters.search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.title.toLowerCase().includes(search) ||
            p.description?.toLowerCase().includes(search) ||
            p.sku?.toLowerCase().includes(search)
        );
      }

      // Apply category filter
      if (state.filters.category) {
        filtered = filtered.filter((p) => p.category === state.filters.category);
      }

      // Apply status filter
      if (state.filters.status) {
        filtered = filtered.filter((p) => p.status === state.filters.status);
      }

      // Apply price range filter
      if (state.filters.priceMin !== undefined) {
        filtered = filtered.filter((p) => p.price >= state.filters.priceMin!);
      }
      if (state.filters.priceMax !== undefined) {
        filtered = filtered.filter((p) => p.price <= state.filters.priceMax!);
      }

      // Apply sorting
      const sortBy = state.filters.sortBy || "created";
      const sortOrder = state.filters.sortOrder || "desc";

      filtered.sort((a, b) => {
        let aVal: any;
        let bVal: any;

        switch (sortBy) {
          case "name":
            aVal = a.title;
            bVal = b.title;
            break;
          case "price":
            aVal = a.price;
            bVal = b.price;
            break;
          case "quantity":
            aVal = a.quantity;
            bVal = b.quantity;
            break;
          case "created":
          default:
            aVal = a.createdAt;
            bVal = b.createdAt;
            break;
        }

        if (typeof aVal === "string") {
          return sortOrder === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      });

      return filtered;
    },

    getProductById: (id: string) => {
      const state = get();
      return state.products.find((p) => p.id === id);
    },

    getTotalValue: () => {
      const state = get();
      return state.products.reduce((sum, p) => sum + p.price * p.quantity, 0);
    },

    getLowStockProducts: (threshold: number) => {
      const state = get();
      return state.products.filter((p) => p.quantity <= threshold && p.status === "active");
    },
  }))
);
