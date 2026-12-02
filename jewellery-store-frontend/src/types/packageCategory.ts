export type PackageGender = 'MALE' | 'FEMALE' | 'UNISEX';

export interface PackageOptionItem {
  id?: number;
  name: string;
  imageUrl?: string;
  price: number;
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