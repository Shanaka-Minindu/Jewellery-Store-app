"use client";

import React, { useEffect, useRef } from "react";
import { getCartItemKey, useCartStore } from "@/store/useCartStore";
import { CartItem } from "@/types/product";
import { Trash2, X, Plus, Minus } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "./ui/button";

const getGenderRouteSegment = (gender?: string) => {
  const g = gender?.toUpperCase();
  if (g === "MALE" || g === "MEN") return "MEN";
  if (g === "FEMALE" || g === "WOMEN") return "WOMEN";
  if (g === "UNISEX") return "UNISEX";
  if (g === "GIFTS") return "GIFTS";
  return "MEN";
};

export const CartDrawer = () => {
  const { items, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity } = useCartStore();
  const router = useRouter();

  const closeTimerRef = useRef<number | null>(null);
  const openedAtRef = useRef<number>(0);

  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (isCartOpen) {
      openedAtRef.current = Date.now();
    }
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, [isCartOpen]);

  const handleDrawerMouseEnter = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleDrawerMouseLeave = () => {
    if (Date.now() - openedAtRef.current < 250) return;

    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setIsCartOpen(false);
    }, 200);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    router.push("/store/check-out");
  };

  const handleOpenProduct = (item: CartItem) => {
    const params = new URLSearchParams();
    if (item.colorVariantId) params.set("colorVariantId", String(item.colorVariantId));
    if (item.variantId) params.set("sizeVariantId", String(item.variantId));
    if (item.packageOption?.packageOptionId && !item.packageOption.isDefault) {
      params.set("packageOptionId", String(item.packageOption.packageOptionId));
    }

    const genderSegment = getGenderRouteSegment(item.forUnder);
    const query = params.toString();
    setIsCartOpen(false);
    router.push(`/store/${genderSegment}/${item.productId}${query ? `?${query}` : ""}`);
  };

  return (
    <Drawer swipeDirection="right" open={isCartOpen} onOpenChange={setIsCartOpen}>
      <DrawerContent
        onMouseEnter={handleDrawerMouseEnter}
        onMouseLeave={handleDrawerMouseLeave}
        className="h-screen max-h-dvh bg-white p-6 flex flex-col sm:w-[450px] overflow-hidden"
      >
        {/* Top Header */}
        <DrawerHeader className="shrink-0 flex flex-row justify-between items-center border-b border-gray-200 pb-4 px-0 pt-0">
          <DrawerTitle className="text-base font-normal tracking-[0.22em]  uppercase text-gray-900">
            Your Bag ({totalItemsCount})
          </DrawerTitle>
          <DrawerClose
            render={
              <Button
                type="button"
                variant="ghost"
                size="lg"
                aria-label="Close Cart"
                className="h-10 w-10 rounded-full"
              />
            }
          >
            <X className="h-6 w-6" />
          </DrawerClose>
        </DrawerHeader>

        {/* Scrollable Cart Items List */}
        {items.length === 0 ? (
          <div className="flex-1 flex items-center tracking-[0.22em] justify-center text-gray-500 font-normal text-sm">
            Your bag is currently empty.
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto space-y-6 py-6 pr-1">
            {items.map((item, idx) => {
              const pkg = item.packageOption;
              const pkgPrice = Number(pkg?.packagePrice ?? 0);
              const pkgLabel =
                pkg?.optionName ?? (pkg as { packageName?: string } | undefined)?.packageName;
              const itemKey = `${getCartItemKey(item)}::${idx}`;

              return (
                <div
                  key={itemKey}
                  className="flex items-start gap-4 pb-6 border-b border-gray-100 last:border-b-0"
                >
                  {/* Clickable Product Image */}
                  <button
                    type="button"
                    onClick={() => handleOpenProduct(item)}
                    className="relative w-20 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 cursor-pointer group"
                  >
                    <Image
                      src={item.image || "/placeholder.png"}
                      alt={item.productTitle}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>

                  {/* Clickable Product & Variant/Package Details */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <button
                      type="button"
                      onClick={() => handleOpenProduct(item)}
                      className="text-left text-sm font-medium text-gray-900 hover:underline leading-snug cursor-pointer block truncate"
                    >
                      {item.productTitle}
                    </button>
                    <p className="text-xs text-gray-500">Color: {item.colorName}</p>
                    {item.size && <p className="text-xs text-gray-500">Size: {item.size}</p>}
                    {pkg && pkgLabel && (
                      <p className="text-xs text-gray-600">
                        Package:{" "}
                        <span className="font-medium text-gray-800">{pkgLabel}</span>{" "}
                        <span className="text-gray-500">
                          ({pkgPrice > 0 ? `+Rs ${pkgPrice.toLocaleString("en-US")}` : "Free"})
                        </span>
                      </p>
                    )}

                    {/* Quantity Stepper & Trash Icon Row */}
                    <div className="flex items-center justify-between pt-3">
                      <div className="flex items-center border border-gray-300 rounded-xl px-2 py-1 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.variantId,
                              item.quantity - 1,
                              pkg?.packageOptionId,
                              getCartItemKey(item)
                            )
                          }
                          className="text-gray-500 hover:text-black cursor-pointer p-1"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.variantId,
                              item.quantity + 1,
                              pkg?.packageOptionId,
                              getCartItemKey(item)
                            )
                          }
                          disabled={item.quantity >= item.maxStock}
                          className="text-gray-500 hover:text-black cursor-pointer p-1 disabled:opacity-30"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(
                            item.variantId,
                            pkg?.packageOptionId,
                            getCartItemKey(item)
                          )
                        }
                        className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer p-1"
                      >
                        <Trash2 className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-medium text-gray-900">
                      Rs{" "}
                      {(item.price * item.quantity).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pinned Footer Subtotal & Checkout */}
        {items.length > 0 && (
          <DrawerFooter className="shrink-0 border-t border-gray-200 pt-5 px-0 pb-1 space-y-4 bg-white">
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-base font-normal text-gray-900">Subtotal</span>
                <span className="text-base font-medium text-gray-900">
                  Rs{" "}
                  {totalPrice.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  LKR
                </span>
              </div>
              <p className="text-xs text-gray-500">Taxes and shipping calculated at checkout</p>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-4 bg-[#212121] text-white text-sm font-medium tracking-wide uppercase rounded-xl hover:bg-black transition-colors cursor-pointer text-center"
            >
              Check Out
            </button>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
};