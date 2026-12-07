import { create } from "zustand";

interface AdminDrawerState {
  isMobileOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

export const useAdminDrawerStore = create<AdminDrawerState>((set) => ({
  isMobileOpen: false,
  openDrawer: () => set({ isMobileOpen: true }),
  closeDrawer: () => set({ isMobileOpen: false }),
  toggleDrawer: () => set((state) => ({ isMobileOpen: !state.isMobileOpen })),
}));