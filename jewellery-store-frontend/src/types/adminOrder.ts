export interface AdminOrderItem {
  id: number;
  productId?: number | null;
  productName: string;
  productImage?: string | null;
  itemCode?: string | null;
  variantColor: string;
  variantSize?: string | null;
  quantity: number;
  unitPrice: number;
  packageOptionId?: number | null;
  packageCategoryTitle?: string | null;
  packageName?: string | null;
  packageImage?: string | null;
  packageExtraPrice?: number | null;
  frontMessage?: string | null;
  backMessage?: string | null;
  additionalNotes?: string | null;
  customMessageExtraPrice?: number | null;
  uploadedImageUrl?: string | null;
  uploadedImageUrls?: string[] | null;
}

export interface AdminOrder {
  id: number;
  email?: string | null;
  firstName: string;
  lastName: string;
  address: string;
  addressLine2?: string | null;
  city: string;
  postalCode?: string | null;
  phone: string;
  deliveryFee: number;
  orderDeliveryCode?: string | null;
  deliveryService?: string | null;
  totalAmount: number;
  totalQuantity: number;
  orderStatus: "PENDING" | "NEW" | "PACKED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  paymentId?: string | null;
  paymentType: "ONLINE_GATEWAY" | "CASH_ON_DELIVERY" | "BANK_TRANSFER";
  createdAt: string;
  updatedAt?: string;
  cancelledAt?: string | null;
  deletableAt?: string | null; // Only on cancelled orders
  items: AdminOrderItem[];
}

export interface MarkOrderDeliveredPayload {
  orderDeliveryCode: string;
  deliveryService: string;
}