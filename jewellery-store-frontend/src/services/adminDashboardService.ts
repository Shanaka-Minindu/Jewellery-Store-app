import apiClient from "@/lib/axios";
import {
  AdminDashboardSummary,
  PaginatedResponse,
  StockAlarmItem,
} from "@/types/adminDashboard";

export const adminDashboardService = {
  getSummary: async (): Promise<AdminDashboardSummary> => {
    const res = await apiClient.get<AdminDashboardSummary>("/admin/dashboard/summary");
    return res.data;
  },

  getStockAlarms: async (
    page = 0,
    size = 6
  ): Promise<PaginatedResponse<StockAlarmItem>> => {
    const res = await apiClient.get<PaginatedResponse<StockAlarmItem>>(
      "/admin/dashboard/stock-alarms",
      { params: { page, size } }
    );
    return res.data;
  },
};