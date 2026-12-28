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

// Text sizes scale with the carousel's own width (cqw), so the wording keeps the
// same proportions at every 16:9 size. The parent must have the `@container` class.
export function getTopTextSizeClass(size?: string | null): string {
  switch (size) {
    case "SM":
      return "text-[clamp(8px,0.95cqw,12px)] tracking-[0.2em]";
    case "LG":
      return "text-[clamp(9px,1.25cqw,16px)] tracking-[0.22em]";
    case "XL":
      return "text-[clamp(10px,1.4cqw,18px)] tracking-[0.24em]";
    case "MD":
    default:
      return "text-[clamp(8px,1.1cqw,14px)] tracking-[0.22em]";
  }
}

export function getTitleSizeClass(size?: string | null): string {
  switch (size) {
    case "SM":
      return "text-[clamp(16px,3.75cqw,48px)]";
    case "MD":
      return "text-[clamp(18px,4.7cqw,60px)]";
    case "XL":
      return "text-[clamp(24px,7.5cqw,96px)]";
    case "LG":
    default:
      return "text-[clamp(20px,5.6cqw,72px)]";
  }
}

export function getSubHeadingSizeClass(size?: string | null): string {
  switch (size) {
    case "SM":
      return "text-[clamp(10px,1.25cqw,16px)]";
    case "LG":
      return "text-[clamp(12px,1.9cqw,24px)]";
    case "XL":
      return "text-[clamp(13px,2.35cqw,30px)]";
    case "MD":
    default:
      return "text-[clamp(11px,1.56cqw,20px)]";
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