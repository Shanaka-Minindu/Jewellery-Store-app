import apiClient from '@/lib/axios';
import {
  CheckoutOrderReqDto,
  CheckoutOrderResDto,
  RevalidatedCartItemDto,
} from '@/types/checkout';

export interface SavedDeliveryInfoDto {
  firstName?: string | null;
  lastName?: string | null;
  address?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  postalCode?: string | null;
  phone?: string | null;
}

export const checkoutService = {
  revalidateCart: async (variantIds: number[]): Promise<RevalidatedCartItemDto[]> => {
    const response = await apiClient.post<RevalidatedCartItemDto[]>('/checkout/revalidate', {
      variantIds,
    });
    return response.data;
  },

  getSavedDeliveryInfo: async (): Promise<SavedDeliveryInfoDto | null> => {
    const response = await apiClient.get<SavedDeliveryInfoDto | null>('/checkout/delivery-info');
    return response.data ?? null;
  },

  placeOrder: async (payload: CheckoutOrderReqDto): Promise<CheckoutOrderResDto> => {
    const response = await apiClient.post<CheckoutOrderResDto>('/checkout/orders', payload);
    return response.data;
  },
};