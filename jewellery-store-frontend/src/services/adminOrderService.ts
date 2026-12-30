import apiClient from "@/lib/axios";
import { AdminOrder, MarkOrderDeliveredPayload } from "@/types/adminOrder";

export const adminOrderService = {
  getNewOrders: async (): Promise<AdminOrder[]> => {
    const res = await apiClient.get<AdminOrder[]>("/admin/orders/new");
    return res.data;
  },

  getPackedOrders: async (): Promise<AdminOrder[]> => {
    const res = await apiClient.get<AdminOrder[]>("/admin/orders/packed");
    return res.data;
  },

  markAsPacked: async (orderId: number): Promise<AdminOrder> => {
    const res = await apiClient.patch<AdminOrder>(`/admin/orders/${orderId}/pack`);
    return res.data;
  },

  markAsNew: async (orderId: number): Promise<AdminOrder> => {
    const res = await apiClient.patch<AdminOrder>(`/admin/orders/${orderId}/new`);
    return res.data;
  },

  markAsDelivered: async (
    orderId: number,
    payload: MarkOrderDeliveredPayload
  ): Promise<AdminOrder> => {
    const res = await apiClient.patch<AdminOrder>(`/admin/orders/${orderId}/deliver`, payload);
    return res.data;
  },
  getDeliveredOrders: async (date?: string): Promise<AdminOrder[]> => {
    const res = await apiClient.get<AdminOrder[]>("/admin/orders/delivered", {
      params: date ? { date } : undefined,
    });
    return res.data;
  },
  getPendingOrders: async (date?: string): Promise<AdminOrder[]> => {
    const res = await apiClient.get<AdminOrder[]>("/admin/orders/pending", {
      params: date ? { date } : undefined,
    });
    return res.data;
  },

  releaseBackItemsToStore: async (orderId: number): Promise<AdminOrder> => {
    const res = await apiClient.patch<AdminOrder>(
      `/admin/orders/${orderId}/release-items`
    );
    return res.data;
  },

  getCancelledOrders: async (date?: string): Promise<AdminOrder[]> => {
    const res = await apiClient.get<AdminOrder[]>("/admin/orders/cancelled", {
      params: date ? { date } : undefined,
    });
    return res.data;
  },

  deleteCancelledOrder: async (orderId: number): Promise<void> => {
    await apiClient.delete(`/admin/orders/${orderId}`);
  },
};
