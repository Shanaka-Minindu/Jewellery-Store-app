import apiClient from '@/lib/axios';
import { CreateReviewReqDto, PaginatedReviewsResponse, ReviewCarouselData, ReviewItemDto, ReviewSortOption } from '@/types/review';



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
  getCarouselReviews: async (): Promise<ReviewCarouselData> => {
    const res = await apiClient.get<ReviewCarouselData>("/reviews/carousel");
    return {
      averageRating: Number(res.data?.averageRating ?? 0),
      totalReviewsCount: Number(res.data?.totalReviewsCount ?? 0),
      reviews: Array.isArray(res.data?.reviews) ? res.data.reviews.slice(0, 10) : [],
    };
  },
};