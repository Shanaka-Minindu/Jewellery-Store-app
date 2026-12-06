import apiClient from '@/lib/axios';
import { MasterColor } from '@/types/product';

type WrappedColorResponse =
  | MasterColor[]
  | {
      data?: MasterColor[];
      content?: MasterColor[];
      colors?: MasterColor[];
    }
  | null
  | undefined;

const extractColorsArray = (raw: WrappedColorResponse): MasterColor[] => {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.data)) return raw.data;
    if (Array.isArray(raw.content)) return raw.content;
    if (Array.isArray(raw.colors)) return raw.colors;
  }
  return [];
};

export const colorService = {
  getColors: async (): Promise<MasterColor[]> => {
    const response = await apiClient.get<WrappedColorResponse>('/getColors'); // keep your exact endpoint path
    return extractColorsArray(response.data);
  },

  addColor: async (payload: { colorName: string; colorCode: string }): Promise<MasterColor> => {
    const response = await apiClient.post<MasterColor>('/admin/addColor', payload); // keep your exact endpoint path
    return response.data;
  },
};