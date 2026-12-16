import {
  CarouselFontSizeKey,
  CarouselFontStyleKey,
  CarouselTextAlign,
} from "@/types/carousel";

export interface FontStyleOption {
  value: CarouselFontStyleKey;
  label: string;
  className: string;
}

export interface FontSizeOption {
  value: CarouselFontSizeKey;
  label: string;
}

export const CAROUSEL_FONT_OPTIONS: FontStyleOption[] = [
  {
    value: "serif",
    label: "Editorial Serif",
    className: "font-serif tracking-tight",
  },
  {
    value: "display",
    label: "Bold Display",
    className: "font-sans font-extrabold tracking-tight",
  },
  {
    value: "sans",
    label: "Clean Modern Sans",
    className: "font-sans tracking-normal",
  },
  {
    value: "elegant",
    label: "Refined Wide Serif",
    className: "font-serif tracking-wide",
  },
  {
    value: "mono",
    label: "Minimalist Mono",
    className: "font-mono tracking-tight",
  },
];

export const CAROUSEL_SIZE_OPTIONS: FontSizeOption[] = [
  { value: "SM", label: "Small" },
  { value: "MD", label: "Medium" },
  { value: "LG", label: "Large" },
  { value: "XL", label: "Extra Large" },
];

export function getCarouselFontClass(fontStyle?: string | null): string {
  const found = CAROUSEL_FONT_OPTIONS.find((opt) => opt.value === fontStyle);
  return found ? found.className : "font-serif tracking-tight";
}

export function getTopTextSizeClass(size?: string | null): string {
  switch (size) {
    case "SM":
      return "text-[10px] sm:text-xs tracking-[0.2em]";
    case "LG":
      return "text-xs sm:text-base tracking-[0.22em]";
    case "XL":
      return "text-sm sm:text-lg tracking-[0.24em]";
    case "MD":
    default:
      return "text-[11px] sm:text-sm tracking-[0.22em]";
  }
}

export function getTitleSizeClass(size?: string | null): string {
  switch (size) {
    case "SM":
      return "text-2xl sm:text-4xl lg:text-5xl";
    case "MD":
      return "text-3xl sm:text-5xl lg:text-6xl";
    case "XL":
      return "text-5xl sm:text-7xl lg:text-8xl";
    case "LG":
    default:
      return "text-4xl sm:text-6xl lg:text-7xl";
  }
}

export function getSubHeadingSizeClass(size?: string | null): string {
  switch (size) {
    case "SM":
      return "text-xs sm:text-sm lg:text-base";
    case "LG":
      return "text-base sm:text-xl lg:text-2xl";
    case "XL":
      return "text-lg sm:text-2xl lg:text-3xl";
    case "MD":
    default:
      return "text-sm sm:text-lg lg:text-xl";
  }
}

export function getCarouselAlignClasses(align?: CarouselTextAlign | null): {
  container: string;
  text: string;
  buttons: string;
} {
  switch (align) {
    case "CENTER":
      return {
        container: "items-center text-center mx-auto max-w-3xl",
        text: "text-center",
        buttons: "justify-center",
      };
    case "RIGHT":
      return {
        container: "items-end text-right ml-auto max-w-3xl",
        text: "text-right",
        buttons: "justify-end",
      };
    case "LEFT":
    default:
      return {
        container: "items-start text-left mr-auto max-w-3xl",
        text: "text-left",
        buttons: "justify-start",
      };
  }
}