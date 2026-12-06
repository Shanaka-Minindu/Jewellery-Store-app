export type PackageGender = "MALE" | "FEMALE" | "UNISEX";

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
  gender: PackageGender;
  options: PackageOptionItem[];
}

export interface PackageCategoryResDto {
  id: number;
  title: string;
  gender: PackageGender;
  productCount: number;
  options: PackageOptionItem[];
}