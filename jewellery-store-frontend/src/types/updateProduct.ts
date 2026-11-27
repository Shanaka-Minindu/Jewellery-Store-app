import { Gender } from "./category";

export interface UpdateImageReqDto {
  id?: number;
  imageUrl: string;
  isPrimary: boolean;
}

export interface UpdateSizeVariantReqDto {
  id?: number;
  size?: string;
  itemCode: string;
  quantity: number;
  sellingPrice: number;
  cost?: number;
  discount?: number;
  salePrice?: number;
  isPrimary: boolean;
}

export interface UpdateVariantReqDto {
  id?: number; // Color variant ID
  colorId: number;
  isPrimary: boolean;
  images: UpdateImageReqDto[];
  sizes: UpdateSizeVariantReqDto[];
}

export interface UpdateProductReqDto {
  title: string;
  description?: string;
  productFor: Gender;
  isNewArrival: boolean;
  hidePrice: boolean;
  categoryId: number;
  variants: UpdateVariantReqDto[];
}