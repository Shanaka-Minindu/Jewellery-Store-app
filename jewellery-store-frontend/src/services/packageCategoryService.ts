import apiClient from '@/lib/axios';
import {
  PackageCategoryReqDto,
  PackageCategoryResDto,
  PackageGender,
} from '@/types/packageCategory';

export const packageCategoryService = {
  getAll: async (gender?: PackageGender): Promise<PackageCategoryResDto[]> => {
    const response = await apiClient.get<PackageCategoryResDto[]>('/package-categories', {
      params: gender ? { gender } : undefined,
    });
    return response.data;
  },

  create: async (payload: PackageCategoryReqDto): Promise<PackageCategoryResDto> => {
    const response = await apiClient.post<PackageCategoryResDto>('/admin/package-categories', payload);
    return response.data;
  },

  update: async (
    id: number,
    payload: PackageCategoryReqDto
  ): Promise<PackageCategoryResDto> => {
    const response = await apiClient.put<PackageCategoryResDto>(`/admin/package-categories/${id}`, payload);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/package-categories/${id}`);
  },
};