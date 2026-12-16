import apiClient from "@/lib/axios";
import {
  AdminCreateReviewPayload,
  AdminProductOption,
  AdminReviewItem,
  AdminUpdateReviewPayload,
  PaginatedAdminReviews,
} from "@/types/adminReview";

export const adminReviewService = {
  getReviews: async (params?: {
    productId?: number | null;
    rating?: number | null;
    page?: number;
    size?: number;
  }): Promise<PaginatedAdminReviews> => {
    const queryParams: Record<string, number> = {
      page: params?.page ?? 0,
      size: params?.size ?? 8,
    };
    if (params?.productId) {
      queryParams.productId = params.productId;
    }
    if (params?.rating && params.rating >= 1 && params.rating <= 5) {
      queryParams.rating = params.rating;
    }

    const res = await apiClient.get<PaginatedAdminReviews>("/admin/reviews", {
      params: queryParams,
    });
    return res.data;
  },

  createReview: async (
    payload: AdminCreateReviewPayload
  ): Promise<AdminReviewItem> => {
    const res = await apiClient.post<AdminReviewItem>("/admin/reviews", payload);
    return res.data;
  },

  updateReview: async (
    id: number,
    payload: AdminUpdateReviewPayload
  ): Promise<AdminReviewItem> => {
    const res = await apiClient.put<AdminReviewItem>(`/admin/reviews/${id}`, payload);
    return res.data;
  },

  deleteReview: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/reviews/${id}`);
  },

  // Loads products so the admin can pick any product when creating or filtering reviews
  getProductOptions: async (): Promise<AdminProductOption[]> => {
    const res = await apiClient.get("/products", {
      params: { page: 0, size: 200 },
    });
    const rawList = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.content)
        ? res.data.content
        : Array.isArray(res.data?.products)
          ? res.data.products
          : [];

    return rawList
      .filter((p: { id?: number; title?: string; name?: string }) => p && p.id)
      .map((p: { id: number; title?: string; name?: string }) => ({
        id: p.id,
        title: p.title || p.name || `Product #${p.id}`,
      }));
  },
};