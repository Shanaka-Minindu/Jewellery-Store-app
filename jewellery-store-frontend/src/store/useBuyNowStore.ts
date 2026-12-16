'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  ForUnder,
  ProductCustomizations,
  ProductPriceBreakdown,
  SelectedPackageInfo,
} from '@/types/product';

export interface BuyNowItem {
  productId: number;
  productTitle: string;
  forUnder?: ForUnder;
  variantId: number;
  colorVariantId?: number;
  colorName: string;
  colorCode: string;
  size: string;
  itemCode: string;
  quantity: number;
  price: number; // Final unit price (basePrice + packageExtraPrice + customExtraPrice)
  basePrice: number;
  lineTotalPrice: number;
  image: string;
  maxStock: number;
  packageOption?: SelectedPackageInfo;
  customizations?: ProductCustomizations;
  priceBreakdown?: ProductPriceBreakdown;
  savedAt: string;
}

interface BuyNowState {
  buyNowItem: BuyNowItem | null;
  setBuyNowItem: (item: BuyNowItem) => void;
  clearBuyNowItem: () => void;
}

export const useBuyNowStore = create<BuyNowState>()(
  persist(
    (set) => ({
      buyNowItem: null,

      setBuyNowItem: (item) => set({ buyNowItem: item }),

      clearBuyNowItem: () => set({ buyNowItem: null }),
    }),
    {
      name: 'jewellery-buy-now-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);