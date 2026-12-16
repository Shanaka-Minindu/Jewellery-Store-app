export type ReviewSortOption = 'recent' | 'highest' | 'lowest';

export interface ReviewItemDto {
  id: number;
  productId: number;
  reviewerName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export interface CreateReviewReqDto {
  productId: number;
  reviewerName?: string;
  phone?: string;
  rating: number;
  comment: string;
}

export interface PaginatedReviewsResponse {
  reviews: ReviewItemDto[];
  pageCount: number;
  currentPage: number;
  totalElements: number;
  averageRating: number;
}

export interface PurchasedProductItemDto {
    productId: number;
    title: string;
    imageUrl: string | null;
    alreadyReviewed: boolean;
  }
  
  export interface SubmitProductReviewReqDto {
    productId: number;
    phone?: string; // Required when submitting as a guest
    reviewerName?: string;
    rating: number;
    comment: string;
  }
  
  export interface SubmittedReviewResDto {
    id: number;
    productId: number;
    reviewerName: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt: string;
  }

  export interface ReviewCarouselItem {
    id: number;
    productId?: number | null;
    productTitle: string;
    productFor?: string;
    reviewerName: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt?: string;
  }
  
  export interface ReviewCarouselData {
    averageRating: number;
    totalReviewsCount: number;
    reviews: ReviewCarouselItem[];
  }
  
  export interface ProductReviewItem {
    id: number;
    productId: number;
    reviewerName: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt?: string;
  }
  
  export interface PaginatedProductReviews {
    reviews: ProductReviewItem[];
    pageCount: number;
    currentPage: number;
    totalElements: number;
    averageRating: number;
  }