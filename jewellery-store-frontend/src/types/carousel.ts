export type CarouselMediaType = "IMAGE" | "VIDEO";
export type CarouselTextAlign = "LEFT" | "CENTER" | "RIGHT";
export type CarouselFontSizeKey = "SM" | "MD" | "LG" | "XL";

export type CarouselFontStyleKey =
  | "sans"
  | "serif"
  | "display"
  | "elegant"
  | "mono";

export interface CarouselItem {
  id: number;
  topText?: string | null;
  mainTitle: string;
  subHeading?: string | null;
  buttonText?: string | null;
  redirectPath?: string | null;
  mediaType: CarouselMediaType;
  mediaUrl: string;
  textAlign: CarouselTextAlign;
  topTextFontStyle: string;
  titleFontStyle: string;
  subHeadingFontStyle: string;
  topTextFontSize: CarouselFontSizeKey | string;
  titleFontSize: CarouselFontSizeKey | string;
  subHeadingFontSize: CarouselFontSizeKey | string;
  topTextColor: string;
  titleColor: string;
  subHeadingColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CarouselItemPayload {
  topText?: string;
  mainTitle: string;
  subHeading?: string;
  buttonText?: string;
  redirectPath?: string;
  mediaType: CarouselMediaType;
  mediaUrl: string;
  textAlign: CarouselTextAlign;
  topTextFontStyle: string;
  titleFontStyle: string;
  subHeadingFontStyle: string;
  topTextFontSize: string;
  titleFontSize: string;
  subHeadingFontSize: string;
  topTextColor: string;
  titleColor: string;
  subHeadingColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  sortOrder: number;
  isActive: boolean;
}

