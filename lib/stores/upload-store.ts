import { create } from "zustand";

export interface Upload {
  id: string;
  fileName: string;
  progress: number; // 0-100
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
  url?: string;
  createdAt: Date;
}

interface UploadStore {
  uploads: Upload[];
  addUpload: (upload: Upload) => void;
  updateUpload: (id: string, updates: Partial<Upload>) => void;
  removeUpload: (id: string) => void;
  clearUploads: () => void;
  getUpload: (id: string) => Upload | undefined;
  getActiveUploads: () => Upload[];
  getSuccessfulUploads: () => Upload[];
}

export const useUploadStore = create<UploadStore>((set, get) => ({
  uploads: [],

  addUpload: (upload: Upload) =>
    set((state) => ({
      uploads: [upload, ...state.uploads],
    })),

  updateUpload: (id: string, updates: Partial<Upload>) =>
    set((state) => ({
      uploads: state.uploads.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    })),

  removeUpload: (id: string) =>
    set((state) => ({
      uploads: state.uploads.filter((u) => u.id !== id),
    })),

  clearUploads: () =>
    set({
      uploads: [],
    }),

  getUpload: (id: string) => {
    const state = get();
    return state.uploads.find((u) => u.id === id);
  },

  getActiveUploads: () => {
    const state = get();
    return state.uploads.filter((u) => u.status === "uploading" || u.status === "pending");
  },

  getSuccessfulUploads: () => {
    const state = get();
    return state.uploads.filter((u) => u.status === "success");
  },
}));
