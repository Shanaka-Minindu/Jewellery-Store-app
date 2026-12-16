"use client";

import { create } from "zustand";
import { adminDashboardService } from "@/services/adminDashboardService";

interface AdminDashboardState {
  newOrdersCount: number;
  packedOrdersCount: number;
  stockAlarmCount: number;
  isLoadingSummary: boolean;
  fetchDashboardSummary: () => Promise<void>;
  setOrderCounts: (counts: { newOrdersCount?: number; packedOrdersCount?: number }) => void;
}

export const useAdminDashboardStore = create<AdminDashboardState>((set) => ({
  newOrdersCount: 0,
  packedOrdersCount: 0,
  stockAlarmCount: 0,
  isLoadingSummary: false,

  fetchDashboardSummary: async () => {
    set({ isLoadingSummary: true });
    try {
      const data = await adminDashboardService.getSummary();
      set({
        newOrdersCount: Number(data.newOrdersCount ?? 0),
        packedOrdersCount: Number(data.packedOrdersCount ?? 0),
        stockAlarmCount: Number(data.stockAlarmCount ?? 0),
      });
    } finally {
      set({ isLoadingSummary: false });
    }
  },

  setOrderCounts: ({ newOrdersCount, packedOrdersCount }) =>
    set((state) => ({
      newOrdersCount:
        newOrdersCount !== undefined ? Math.max(0, newOrdersCount) : state.newOrdersCount,
      packedOrdersCount:
        packedOrdersCount !== undefined
          ? Math.max(0, packedOrdersCount)
          : state.packedOrdersCount,
    })),
}));