export type ForUnderPackage = "MALE" | "FEMALE" | "UNISEX"|"GIFTS";

export interface PackageOptionItem {
  id?: number;
  packageOptionId?: number;
  name: string;
  packageName?: string;
  imageUrl?: string | null;
  packageImage?: string | null;
  price: number;
  packagePrice?: number;
  isDefault?: boolean;
}

export interface PackageCategoryReqDto {
  title: string;
  forUnder: ForUnderPackage;
  options: PackageOptionItem[];
}

export interface PackageCategoryResDto {
  id: number;
  title: string;
  forUnder: ForUnderPackage;
  productCount: number;
  options: PackageOptionItem[];
}