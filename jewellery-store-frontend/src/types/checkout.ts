import { ProductCustomizations, ProductPriceBreakdown, SelectedPackageInfo } from "./product";

export interface RevalidatedCartItemDto {
  variantId: number;
  productId: number;
  productTitle: string;
  colorName?: string;
  colorCode?: string;
  size?: string;
  itemCode?: string;
  imageUrl?: string;
  sellingPrice: number;
  salePrice?: number;
  discount?: number;
  effectivePrice: number;
  customMessagePrice?: number;
  packagePrices?: Record<string, number>; // package option ID to its extra price
  availableQuantity: number;
  available: boolean;
  hidePrice: boolean;
}

export interface BillingAddressReqDto {
  firstName: string;
  lastName: string;
  address: string;
  addressLine2?: string;
  city: string;
  postalCode?: string;
  phone: string;
}

export interface CheckoutOrderItemReqDto {
  productId: number;
  variantId: number;
  itemCode: string;
  variantColor: string;
  variantSize?: string;
  quantity: number;
  unitPrice: number;
  basePrice?: number;
  sellingPrice?: number;
  salePrice?: number;
  discountPercent?: number;
  packageOptionId?: number | null;
  packageCategoryTitle?: string;
  packageName?: string;
  packageImage?: string;
  packageExtraPrice?: number;
  frontMessage?: string;
  backMessage?: string;
  additionalNotes?: string;
  customMessageExtraPrice?: number;
  uploadedImageUrl?: string;
  uploadedImageUrls?: string[];
}

export interface CheckoutOrderReqDto {
  email?: string;
  firstName: string;
  lastName: string;
  address: string;
  addressLine2?: string;
  city: string;
  postalCode?: string;
  phone: string;
  saveForNextTime: boolean;
  paymentType: "ONLINE_GATEWAY" | "CASH_ON_DELIVERY";
  orderStatus: "PENDING";
  paymentStatus: "PENDING";
  discountCode?: string;
  useDifferentBillingAddress: boolean;
  billingAddress?: BillingAddressReqDto;
  items: CheckoutOrderItemReqDto[];
}

export interface CheckoutOrderResDto {
  orderId: number;
  orderStatus: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  paymentType: "ONLINE_GATEWAY" | "CASH_ON_DELIVERY" | "BANK_TRANSFER";
  deliveryFee: number;
  discountAmount: number;
  totalAmount: number;
  message: string;
}

export interface ExtendedCheckoutDisplayItem {
  productId: number;
  variantId: number;
  title: string;
  variantLabel: string;
  size?: string;
  quantity: number;
  itemCode?: string;
  unitPrice: number;
  originalUnitPrice: number;
  sellingPrice: number;
  discountedBasePrice: number;
  salePrice?: number;
  discountPercent?: number;
  packageExtraPrice: number;
  customMessageExtraPrice: number;
  lineTotal: number;
  imageUrl?: string;
  available: boolean;
  stockMessage?: string;
  packageOption?: SelectedPackageInfo & Record<string, any>;
  customizations?: ProductCustomizations;
  priceBreakdown?: ProductPriceBreakdown;
  revalidated?: RevalidatedCartItemDto;
}