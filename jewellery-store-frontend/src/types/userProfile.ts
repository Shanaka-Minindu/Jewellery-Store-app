export interface UserProfileData {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
    phone: string;
  }
  
  export interface UpdateUserProfilePayload {
    firstName: string;
    lastName?: string;
    phone: string;
  }
  
  export interface DeliveryInfoData {
    id?: number;
    firstName: string;
    lastName: string;
    address: string;
    addressLine2?: string | null;
    city: string;
    postalCode?: string | null;
    phone: string;
  }
  
  export interface UserOrderItem {
    id: number;
    productId: number | null;
    title: string;
    imageUrl?: string | null;
    variantColor: string;
    variantSize?: string | null;
    quantity: number;
    unitPrice: number;
    sellingPrice: number;
    discountedBasePrice: number;
    discountPercent?: number;
    packageOptionId?: number | null;
    packageCategoryTitle?: string | null;
    packageName?: string | null;
    packageImage?: string | null;
    packageExtraPrice: number;
    frontMessage?: string | null;
    backMessage?: string | null;
    additionalNotes?: string | null;
    customMessageExtraPrice: number;
    uploadedImageUrl?: string | null;
  }
  
  export interface UserOrderHistoryItem {
    orderId: number;
    orderStatus: string;
    paymentStatus: string;
    discountCode?: string | null;
    originalSubtotal?: number;
    discountAmount?: number;
    deliveryFee: number;
    totalAmount: number;
    createdAt: string;
    items: UserOrderItem[];
  }