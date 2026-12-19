import apiClient from '@/lib/axios';
import {
  PackageCategoryReqDto,
  PackageCategoryResDto,
  ForUnderPackage,
} from '@/types/packageCategory';

type WrappedPackageResponse =
  | PackageCategoryResDto[]
  | {
      data?: PackageCategoryResDto[];
      content?: PackageCategoryResDto[];
      packageCategories?: PackageCategoryResDto[];
    }
  | null
  | undefined;

const extractArray = (raw: WrappedPackageResponse): PackageCategoryResDto[] => {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.data)) return raw.data;
    if (Array.isArray(raw.content)) return raw.content;
    if (Array.isArray(raw.packageCategories)) return raw.packageCategories;
  }
  return [];
};

export const packageCategoryService = {
  getAll: async (gender?: ForUnderPackage): Promise<PackageCategoryResDto[]> => {
    const response = await apiClient.get<WrappedPackageResponse>('/package-categories', {
      params: gender ? { gender } : undefined,
    });
    return extractArray(response.data);
  },

  create: async (payload: PackageCategoryReqDto): Promise<PackageCategoryResDto> => {
    const response = await apiClient.post<PackageCategoryResDto>('/admin/package-categories', payload);
    return response.data;
  },

  update: async (
    id: number,
    payload: PackageCategoryReqDto
  ): Promise<PackageCategoryResDto> => {
    const response = await apiClient.put<PackageCategoryResDto>(
      `/admin/package-categories/${id}`,
      payload
    );
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/package-categories/${id}`);
  },
};