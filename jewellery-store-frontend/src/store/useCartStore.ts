'use client';

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { CartItem } from "@/types/product";
import { createEncryptedStorage } from "@/lib/encrypted-storage";

const CART_STORAGE_SECRET = process.env.NEXT_PUBLIC_STORAGE_SECRET ?? "";

export const getCartItemKey = (
  item: Pick<CartItem, "variantId" | "packageOption" | "customizations">
) => {
  const pkgId = item.packageOption?.packageOptionId ?? "default";
  const imgSignature = item.customizations?.uploadedImages?.length
    ? item.customizations.uploadedImages
        .map((img) => `${img.name}:${img.dataUrl.length}`)
        .join("|")
    : item.customizations?.uploadedImageUrls?.join("|") ||
      item.customizations?.uploadedImageName ||
      "";
  const customHash = item.customizations
    ? JSON.stringify({
        f: item.customizations.frontMessage || "",
        b: item.customizations.backMessage || "",
        n: item.customizations.additionalNotes || "",
        img: imgSignature,
      })
    : "";
  return `${item.variantId}::${pkgId}::${customHash}`;
};

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  hasHydrated: boolean;
  setIsCartOpen: (open: boolean) => void;
  setHasHydrated: (hydrated: boolean) => void;
  addToCart: (item: CartItem) => void;
  updateQuantity: (
    variantId: number,
    qty: number,
    packageOptionId?: number | null,
    itemKey?: string
  ) => void;
  removeFromCart: (
    variantId: number,
    packageOptionId?: number | null,
    itemKey?: string
  ) => void;
  clearCart: () => void;
}

const matchesCartItem = (
  item: CartItem,
  variantId: number,
  packageOptionId?: number | null,
  itemKey?: string
) => {
  if (itemKey !== undefined) {
    return getCartItemKey(item) === itemKey;
  }
  return (
    item.variantId === variantId &&
    (packageOptionId === undefined ||
      (item.packageOption?.packageOptionId ?? null) === (packageOptionId ?? null))
  );
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isCartOpen: false,
      hasHydrated: false,
      setIsCartOpen: (open) => set({ isCartOpen: open }),
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      addToCart: (newItem) =>
        set((state) => {
          const newKey = getCartItemKey(newItem);
          const existingIndex = state.items.findIndex((i) => getCartItemKey(i) === newKey);
          if (existingIndex > -1) {
            const updatedItems = [...state.items];
            const newQty = Math.min(
              updatedItems[existingIndex].quantity + newItem.quantity,
              newItem.maxStock
            );
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: newQty,
              price: newItem.price,
              basePrice: newItem.basePrice,
              packageOption: newItem.packageOption,
              customizations: newItem.customizations,
              priceBreakdown: newItem.priceBreakdown,
            };
            return { items: updatedItems, isCartOpen: true };
          }
          return { items: [...state.items, newItem], isCartOpen: true };
        }),
      updateQuantity: (variantId, qty, packageOptionId, itemKey) =>
        set((state) => ({
          items: state.items.map((i) =>
            matchesCartItem(i, variantId, packageOptionId, itemKey)
              ? { ...i, quantity: Math.max(1, Math.min(qty, i.maxStock)) }
              : i
          ),
        })),
      removeFromCart: (variantId, packageOptionId, itemKey) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !matchesCartItem(i, variantId, packageOptionId, itemKey)
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "shopping-cart-storage",
      storage: createJSONStorage(() => createEncryptedStorage(CART_STORAGE_SECRET)),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);