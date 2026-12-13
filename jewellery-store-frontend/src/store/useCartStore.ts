import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem } from "@/types/product";

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  updateQuantity: (variantId: number, qty: number, packageOptionId?: number | null) => void;
  removeFromCart: (variantId: number, packageOptionId?: number | null) => void;
  clearCart: () => void;
}

const getItemKey = (item: Pick<CartItem, "variantId" | "packageOption" | "customizations">) => {
  const pkgId = item.packageOption?.packageOptionId ?? "default";
  const imgSignature = item.customizations?.uploadedImages?.length
    ? item.customizations.uploadedImages.map((img) => `${img.name}:${img.dataUrl.length}`).join("|")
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

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isCartOpen: false,
      setIsCartOpen: (open) => set({ isCartOpen: open }),
      addToCart: (newItem) =>
        set((state) => {
          const newKey = getItemKey(newItem);
          const existingIndex = state.items.findIndex((i) => getItemKey(i) === newKey);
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
      updateQuantity: (variantId, qty, packageOptionId) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId &&
            (packageOptionId === undefined || i.packageOption?.packageOptionId === packageOptionId)
              ? { ...i, quantity: Math.max(1, Math.min(qty, i.maxStock)) }
              : i
          ),
        })),
      removeFromCart: (variantId, packageOptionId) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.variantId === variantId &&
                (packageOptionId === undefined ||
                  i.packageOption?.packageOptionId === packageOptionId)
              )
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "shopping-cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);