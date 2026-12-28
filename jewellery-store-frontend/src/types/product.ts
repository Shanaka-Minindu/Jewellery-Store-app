import { PackageCategoryResDto } from "./packageCategory";

export interface MasterColor {
  id: number;
  colorName: string;
  colorCode: string;
}

export interface ProductImage {
  id: number;
  imageUrl: string;
  isPrimary: boolean;
}

export interface ProductImageReqDto {
  imageUrl: string;
  isPrimary: boolean;
}

export interface ProductSizeVariantReqDto {
  size?: string;
  itemCode: string;
  quantity: number;
  sellingPrice: number;
  cost?: number;
  discount?: number;
  salePrice?: number;
  isPrimary: boolean;
}

export interface ProductColorReqDto {
  colorId: number;
  isPrimary: boolean;
  images: ProductImageReqDto[];
  sizes: ProductSizeVariantReqDto[];
}


export interface ProductReqDto {
  title: string;
  description?: string;
  videoUrl?: string;
  productFor: ForUnder;
  isNewArrival: boolean;
  hidePrice: boolean;
  aboutPackaging?: string;
  isHidden: boolean;
  allowFrontMessage: boolean;
  allowBackMessage: boolean;
  allowImageUpload: boolean;
  allowedCustomImageCount: number;
  allowAdditionalNotes: boolean;
  frontMessageTitle?: string;
  backMessageTitle?: string;
  uploadImageTitle?: string;
  additionalNotesTitle?: string;
  customMessagePrice: number;
  categoryId: number;
  packageCategoryIds?: number[];
  colors: ProductColorReqDto[];
}

export interface ProductFormValues {
  title: string;
  description?: string;
  videoUrl?: string;
  productFor: "MALE" | "FEMALE" | "UNISEX"|"GIFTS";
  categoryId: number;
  isNewArrival: boolean;
  hidePrice: boolean;
  isHidden: boolean;
  aboutPackaging?: string;
  allowAdditionalNotes: boolean;
  allowImageUpload: boolean;
  allowedCustomImageCount?: number | string;
  allowFrontMessage: boolean;
  allowBackMessage: boolean;
  frontMessageTitle?: string;
  backMessageTitle?: string;
  uploadImageTitle?: string;
  additionalNotesTitle?: string;
  customMessagePrice?: number | string;
}
export interface AllProductImageDto {
  id: number;
  imageUrl: string;
  is_Primary: boolean;
}

export interface AllProSizeVariantDto {
  id: number;
  size?: string;
  itemCode: string;
  quantity: number;
  sellingPrice: number;
  discount?: number;
  salePrice?: number;
  primary: boolean;
}

export interface AllProVariants {
  id: number; // Color variant ID
  colorId?: number;
  colorName: string;
  colorCode: string;
  primary?: boolean;
  sizes: AllProSizeVariantDto[];
}

export interface AllProductResDto {
  id: number;
  title: string;
  newArrival: boolean;
  hidePrice: boolean;
  hidden?: boolean;
  isHidden?: boolean;
  primaryImg?: AllProductImageDto;
  secondaryImg?: AllProductImageDto;
  allProVariants: AllProVariants[];
}

export interface ProductPageResDto {
  products: AllProductResDto[];
  totalProducts: number;
  totalPages: number;
}

export type ProductSort =
  | 'BEST_SELLING'
  | 'NEWEST'
  | 'PRICE_LOW_TO_HIGH'
  | 'PRICE_HIGH_TO_LOW';

export interface AllProductsReqWithFiltersDto {
  sort?: ProductSort;
  categoryIds?: number[];
  colorIds?: number[];
  sizes?: string[];
  newArrival?: boolean;
  leastPrice?: number;
  maxPrice?: number;
  saleOrDiscountItem?: boolean;
  onSale?: boolean;
  inStock?: boolean; // true: can be bought now, false: sold out, undefined: both
  searchKeyWord?: string;
  productsPerPage?: number;
  pageNumber?: number;
}

export interface ProductSizeVariant {
  id: number;
  size?: string;
  itemCode: string;
  quantity: number;
  sellingPrice: number;
  cost?: number;
  discount?: number;
  salePrice?: number;
  isPrimary: boolean;
}

export interface ProductColorVariant {
  id: number;
  isPrimary: boolean;
  color: MasterColor;
  images: ProductImage[]; // Images belong to the color variant, not each size
  sizeVariants: ProductSizeVariant[];
}

export interface ReviewUser {
  id: number;
  name?: string;
  email?: string;
}

export interface Review {
  id: number;
  user: ReviewUser;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface DetailedProductView {
  id: number;
  title: string;
  description?: string;
  videoUrl?: string | null;
  productFor: ForUnder;
  isNewArrival: boolean;
  hidePrice: boolean;
  isHidden?: boolean;
  allowAdditionalNotes?: boolean;
  aboutPackaging?: string;
  allowImageUpload?: boolean;
  allowedCustomImageCount?: number;
  allowFrontMessage?: boolean;
  allowBackMessage?: boolean;
  frontMessageTitle?: string;
  backMessageTitle?: string;
  uploadImageTitle?: string;
  additionalNotesTitle?: string;
  customMessagePrice?: number;
  category: {
    id: number;
    name: string;
    forUnderTarget: ForUnder;
  };
  reviews: Review[];
  packageCategories?: PackageCategoryResDto[];
  variants: ProductColorVariant[];
}
export interface PendingCustomImage {
  name: string;
  dataUrl: string;
  mimeType?: string;
}

export interface ProductCustomizations {
  frontMessage?: string;
  backMessage?: string;
  additionalNotes?: string;
  uploadedImageBase64?: string;
  uploadedImageName?: string;
  uploadedImages?: PendingCustomImage[];
  uploadedImageUrls?: string[];
}

export interface CartItem {
  productId: number;
  productTitle: string;
  forUnder?: ForUnder;
  variantId: number; // Size variant ID
  colorVariantId?: number;
  colorName: string;
  size: string;
  price: number; // Final unit price (basePrice + packageExtraPrice + customMessageExtraPrice)
  basePrice?: number;
  quantity: number;
  itemCode:string;
  image: string;
  colorCode: string;
  maxStock: number;
  packageOption?: SelectedPackageInfo;
  customizations?: ProductCustomizations;
  priceBreakdown?: ProductPriceBreakdown;
}
export interface ProductPriceBreakdown {
  sellingPrice: number;
  basePrice: number; // After product discount / salePrice
  discountPercent: number;
  salePrice: number;
  packageExtraPrice: number;
  customMessageExtraPrice: number;
  unitFinalPrice: number;
}
export interface ProductCustomizations {
  frontMessage?: string;
  backMessage?: string;
  additionalNotes?: string;
  uploadedImageBase64?: string;
  uploadedImageName?: string;
}
export interface SelectedPackageInfo {
  isDefault?: boolean;
  packageCategoryId?: number;
  packageCategoryTitle?: string;
  packageOptionId?: number | null;
  optionName?: string;
  packagePrice?: number;
  imageUrl?: string |null;
}
export type ForUnder = "MALE" | "FEMALE" | "UNISEX"|"GIFTS";

export interface CategoryReqDto {
  title: string;
  forUnder: ForUnder;
}

export interface CategoryResDto {
  id: number;
  title: string;
  forUnder: ForUnder;
  productCount: number;
}

export interface BasicRes {
  id: number;
  message: string;
}