import axios from 'axios';
import apiClient from '@/lib/axios';
import { PurchasedProductItemDto, SubmitProductReviewReqDto, SubmittedReviewResDto } from '@/types/review';


const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_BASE_URL || 'http://localhost:8080';

export const reviewModalService = {
  /**
   * Fetches purchased items for the currently authenticated user.
   */
  getMyPurchasedProducts: async (
    productId?: number | null
  ): Promise<PurchasedProductItemDto[]> => {
    const response = await apiClient.get<PurchasedProductItemDto[]>(
      '/user/reviews/purchased-products',
      {
        params: productId ? { productId } : undefined,
      }
    );
    return response.data;
  },

  /**
   * Fetches purchased items from orders matching a guest's 10-digit phone number (07XXXXXXXX).
   */
  getGuestPurchasedProducts: async (
    phone: string,
    productId?: number | null
  ): Promise<PurchasedProductItemDto[]> => {
    const response = await axios.get<PurchasedProductItemDto[]>(
      `${AUTH_BASE_URL}/api/reviews/purchased-products`,
      {
        params: {
          phone: phone.trim(),
          ...(productId ? { productId } : {}),
        },
      }
    );
    return response.data;
  },

  /**
   * Submits a review for a selected product (authenticated user or guest with phone).
   */
  submitReview: async (
    payload: SubmitProductReviewReqDto
  ): Promise<SubmittedReviewResDto> => {
    const response = await apiClient.post<SubmittedReviewResDto>(
      '/reviews',
      payload
    );
    return response.data;
  },
};