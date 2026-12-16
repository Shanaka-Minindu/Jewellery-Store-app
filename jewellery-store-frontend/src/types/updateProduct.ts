import { ForUnder } from "./category";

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
  videoUrl?: string | null;
  productFor: ForUnder;
  isNewArrival: boolean;
  hidePrice: boolean;
  isHidden: boolean;
  allowFrontMessage: boolean;
  allowBackMessage: boolean;
  allowImageUpload: boolean;
  allowedCustomImageCount?: number;
  allowAdditionalNotes: boolean;
  frontMessageTitle?: string;
  backMessageTitle?: string;
  uploadImageTitle?: string;
  additionalNotesTitle?: string;
  aboutPackaging?: string | null;
  customMessagePrice?: number;
  categoryId: number;
  packageCategoryIds?: number[];
  variants: UpdateVariantReqDto[];
}