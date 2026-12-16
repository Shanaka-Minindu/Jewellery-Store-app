import apiClient from "@/lib/axios";
import { CarouselItem, CarouselItemPayload } from "@/types/carousel";

export const carouselService = {
  // Public fast read for Home Page
  getPublicCarouselItems: async (): Promise<CarouselItem[]> => {
    const res = await apiClient.get<CarouselItem[]>("/carousel");
    return res.data;
  },

  // Admin endpoints
  getAdminCarouselItems: async (): Promise<CarouselItem[]> => {
    const res = await apiClient.get<CarouselItem[]>("/admin/carousel");
    return res.data;
  },

  createCarouselItem: async (payload: CarouselItemPayload): Promise<CarouselItem> => {
    const res = await apiClient.post<CarouselItem>("/admin/carousel", payload);
    return res.data;
  },

  updateCarouselItem: async (
    id: number,
    payload: CarouselItemPayload
  ): Promise<CarouselItem> => {
    const res = await apiClient.put<CarouselItem>(`/admin/carousel/${id}`, payload);
    return res.data;
  },

  deleteCarouselItem: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/carousel/${id}`);
  },
};