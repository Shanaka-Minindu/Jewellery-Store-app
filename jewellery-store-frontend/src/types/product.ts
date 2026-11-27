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
  productFor: Gender;
  isNewArrival: boolean;
  hidePrice: boolean;
  categoryId: number;
  colors: ProductColorReqDto[];
}

export interface ProductFormValues {
  title: string;
  description?: string;
  productFor: "MALE" | "FEMALE" | "UNISEX";
  categoryId: number;
  isNewArrival: boolean;
  hidePrice: boolean;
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
  primaryImg?: AllProductImageDto;
  secondaryImg?: AllProductImageDto;
  allProVariants: AllProVariants[];
}

export interface AllProductsReqWithFiltersDto {
  categoryIds?: number[];
  colorIds?: number[];
  sizes?: string[];
  newArrival?: boolean;
  leastPrice?: number;
  maxPrice?: number;
  saleOrDiscountItem?: boolean;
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
  productFor: Gender;
  isNewArrival: boolean;
  hidePrice: boolean;
  category: {
    id: number;
    name: string;
    targetGender: Gender;
  };
  reviews: Review[];
  variants: ProductColorVariant[];
}

export interface CartItem {
  productId: number;
  productTitle: string;
  variantId: number; // Size variant ID
  colorVariantId?: number;
  colorName: string;
  size: string;
  colorCode: string;
  price: number;
  quantity: number;
  image: string;
  maxStock: number;
}

export type Gender = "MALE" | "FEMALE" | "UNISEX";

export interface CategoryReqDto {
  title: string;
  gender: Gender;
}

export interface CategoryResDto {
  id: number;
  title: string;
  gender: Gender;
  productCount: number;
}

export interface BasicRes {
  id: number;
  message: string;
}