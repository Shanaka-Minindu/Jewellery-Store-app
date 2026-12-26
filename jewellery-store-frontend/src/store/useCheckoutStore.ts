'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createEncryptedStorage } from '@/lib/encrypted-storage';
import type { ProductCustomizations, ProductPriceBreakdown } from '@/types/product';

export type CheckoutMode = 'cart' | 'buy_now';

export interface CheckoutSnapshotItem {
  productId: number;
  productTitle: string;
  gender?: string;
  variantId: number;
  colorVariantId: number;
  colorName: string;
  colorCode: string;
  size: string;
  itemCode: string;
  quantity: number;
  lineTotalPrice: number;
  image: string;
  maxStock: number;
  packageOption: Record<string, unknown>;
  customizations: ProductCustomizations;
  priceBreakdown: ProductPriceBreakdown;
}

export interface CheckoutRecord {
  mode: CheckoutMode;
  savedAt: string;
  item: CheckoutSnapshotItem;
}

interface CheckoutState {
  checkoutData: CheckoutRecord | null;
  hasHydrated: boolean;
  setCheckoutData: (record: CheckoutRecord) => void;
  clearCheckoutData: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

const CHECKOUT_STORAGE_SECRET = process.env.NEXT_PUBLIC_STORAGE_SECRET ?? '';

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      checkoutData: null,
      hasHydrated: false,
      setCheckoutData: (record) => set({ checkoutData: record }),
      clearCheckoutData: () => set({ checkoutData: null }),
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
    }),
    {
      name: 'checkout-data-storage',
      storage: createJSONStorage(() => createEncryptedStorage(CHECKOUT_STORAGE_SECRET)),
      partialize: (state) => ({ checkoutData: state.checkoutData }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);