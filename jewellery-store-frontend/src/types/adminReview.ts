export interface AdminReviewItem {
    id: number;
    productId: number;
    productTitle: string;
    productImage?: string | null;
    reviewerName: string;
    phone?: string | null;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt: string;
  }
  
  export interface AdminCreateReviewPayload {
    productId: number;
    reviewerName: string;
    rating: number;
    comment: string;
    verified: boolean;
  }
  
  export interface AdminUpdateReviewPayload {
    reviewerName: string;
    rating: number;
    comment: string;
    verified: boolean;
  }
  
  export interface AdminProductOption {
    id: number;
    title: string;
  }
  
  export interface PaginatedAdminReviews {
    content: AdminReviewItem[];
    totalPages: number;
    totalElements: number;
    number: number;
    size: number;
  }