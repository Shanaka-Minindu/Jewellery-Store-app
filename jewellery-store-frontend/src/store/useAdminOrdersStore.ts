import { create } from "zustand";
import { AdminOrder, MarkOrderDeliveredPayload } from "@/types/adminOrder";
import { adminOrderService } from "@/services/adminOrderService";

interface AdminOrdersState {
  newOrders: AdminOrder[];
  packedOrders: AdminOrder[];
  deliveredOrders: AdminOrder[];
  deliveredDateFilter: string;
  isLoadingNew: boolean;
  isLoadingPacked: boolean;
  isLoadingDelivered: boolean;
  selectedOrder: AdminOrder | null;
  pendingOrders: AdminOrder[];
  pendingDateFilter: string;
  isLoadingPending: boolean;
  cancelledOrders: AdminOrder[];
  cancelledDateFilter: string;
  isLoadingCancelled: boolean;
  setCancelledDateFilter: (date: string) => void;
  fetchCancelledOrders: (date?: string) => Promise<void>;
  deleteCancelledOrder: (orderId: number) => Promise<void>;
  setPendingDateFilter: (date: string) => void;
  fetchPendingOrders: (date?: string) => Promise<void>;
  releaseBackItemsToStore: (orderId: number) => Promise<AdminOrder>;
  setSelectedOrder: (order: AdminOrder | null) => void;
  setDeliveredDateFilter: (date: string) => void;
  fetchNewOrders: () => Promise<void>;
  fetchPackedOrders: () => Promise<void>;
  fetchDeliveredOrders: (date?: string) => Promise<void>;
  markOrderAsPacked: (orderId: number) => Promise<AdminOrder>;
  markOrderAsNew: (orderId: number) => Promise<AdminOrder>;
  markOrderAsDelivered: (
    orderId: number,
    payload: MarkOrderDeliveredPayload
  ) => Promise<AdminOrder>;
}

export const useAdminOrdersStore = create<AdminOrdersState>((set, get) => ({
  newOrders: [],
  packedOrders: [],
  deliveredOrders: [],
  deliveredDateFilter: "",
  isLoadingNew: false,
  isLoadingPacked: false,
  isLoadingDelivered: false,
  selectedOrder: null,
  pendingOrders: [],
  pendingDateFilter: "",
  isLoadingPending: false,
  cancelledOrders: [],
  cancelledDateFilter: "",
  isLoadingCancelled: false,

  setCancelledDateFilter: (date) => set({ cancelledDateFilter: date }),

  fetchCancelledOrders: async (date) => {
    const activeDate = date !== undefined ? date : get().cancelledDateFilter;
    set({ isLoadingCancelled: true });
    try {
      const orders = await adminOrderService.getCancelledOrders(activeDate || undefined);
      set({ cancelledOrders: orders });
    } finally {
      set({ isLoadingCancelled: false });
    }
  },

  deleteCancelledOrder: async (orderId) => {
    await adminOrderService.deleteCancelledOrder(orderId);
    set((state) => ({
      cancelledOrders: state.cancelledOrders.filter((o) => o.id !== orderId),
    }));
  },

  setPendingDateFilter: (date) => set({ pendingDateFilter: date }),

  fetchPendingOrders: async (date) => {
    const activeDate = date !== undefined ? date : get().pendingDateFilter;
    set({ isLoadingPending: true });
    try {
      const orders = await adminOrderService.getPendingOrders(activeDate || undefined);
      set({ pendingOrders: orders });
    } finally {
      set({ isLoadingPending: false });
    }
  },

  releaseBackItemsToStore: async (orderId) => {
    const updated = await adminOrderService.releaseBackItemsToStore(orderId);
    set((state) => ({
      pendingOrders: state.pendingOrders.map((o) => (o.id === orderId ? updated : o)),
      selectedOrder: state.selectedOrder?.id === orderId ? updated : state.selectedOrder,
    }));
    return updated;
  },
  setSelectedOrder: (order) => set({ selectedOrder: order }),

  setDeliveredDateFilter: (date) => set({ deliveredDateFilter: date }),

  fetchNewOrders: async () => {
    set({ isLoadingNew: true });
    try {
      const orders = await adminOrderService.getNewOrders();
      set({ newOrders: orders });
    } finally {
      set({ isLoadingNew: false });
    }
  },

  fetchPackedOrders: async () => {
    set({ isLoadingPacked: true });
    try {
      const orders = await adminOrderService.getPackedOrders();
      set({ packedOrders: orders });
    } finally {
      set({ isLoadingPacked: false });
    }
  },

  fetchDeliveredOrders: async (date) => {
    const activeDate = date !== undefined ? date : get().deliveredDateFilter;
    
    set({ isLoadingDelivered: true });
    try {
      const orders = await adminOrderService.getDeliveredOrders(activeDate || undefined);
      
      set({ deliveredOrders: orders });
    } finally {
      set({ isLoadingDelivered: false });
    }
  },

  markOrderAsPacked: async (orderId) => {
    const updated = await adminOrderService.markAsPacked(orderId);
    set((state) => ({
      newOrders: state.newOrders.filter((o) => o.id !== orderId),
      packedOrders: [updated, ...state.packedOrders.filter((o) => o.id !== orderId)],
      selectedOrder: null,
    }));
    return updated;
  },

  markOrderAsNew: async (orderId) => {
    const updated = await adminOrderService.markAsNew(orderId);
    set((state) => ({
      packedOrders: state.packedOrders.filter((o) => o.id !== orderId),
      newOrders: [updated, ...state.newOrders.filter((o) => o.id !== orderId)],
      selectedOrder: null,
    }));
    return updated;
  },

  markOrderAsDelivered: async (orderId, payload) => {
    const updated = await adminOrderService.markAsDelivered(orderId, payload);
    set((state) => ({
      packedOrders: state.packedOrders.filter((o) => o.id !== orderId),
      deliveredOrders: [updated, ...state.deliveredOrders.filter((o) => o.id !== orderId)],
      selectedOrder: null,
    }));
    return updated;
  },
}));