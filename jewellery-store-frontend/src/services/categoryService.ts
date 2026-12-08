import apiClient from '@/lib/axios';
import { BasicRes, CategoryReqDto, CategoryResDto } from '@/types/category';

export const categoryService = {
  createCategory: async (data: CategoryReqDto): Promise<CategoryResDto> => {
    const response = await apiClient.post<CategoryResDto>('/admin/addcategory', data);
    return response.data;
  },
  fetchCategories: async (): Promise<CategoryResDto[]> => {
    const response = await apiClient.get<
      CategoryResDto[] | { data?: CategoryResDto[]; categories?: CategoryResDto[]; content?: CategoryResDto[] }
    >('/categories');
  
    const payload = response.data;
    if (Array.isArray(payload)) {
      return payload;
    }
    if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.data)) return payload.data;
      if (Array.isArray(payload.categories)) return payload.categories;
      if (Array.isArray(payload.content)) return payload.content;
    }
  
    return [];
  },
  deleteCategory: async(id:number):Promise<BasicRes>=>{
    const response = await apiClient.delete(`/admin/category/${id}`);
    return response.data;
  }
  
};