import apiClient from '@/lib/axios';
import { CreateReviewReqDto, PaginatedReviewsResponse, ReviewItemDto, ReviewSortOption } from '@/types/review';



export const reviewService = {
  getProductReviews: async (
    productId: number,
    page = 1,
    size = 5,
    sort: ReviewSortOption = 'recent',
    rating?: number | null
  ): Promise<PaginatedReviewsResponse> => {
    const response = await apiClient.get<PaginatedReviewsResponse>(
      `/products/${productId}/reviews`,
      {
        params: {
          page: page - 1,
          size,
          sort,
          ...(rating ? { rating } : {}),
        },
      }
    );
    return response.data;
  },

  createReview: async (payload: CreateReviewReqDto): Promise<ReviewItemDto> => {
    const response = await apiClient.post<ReviewItemDto>('/reviews', payload);
    return response.data;
  },
};