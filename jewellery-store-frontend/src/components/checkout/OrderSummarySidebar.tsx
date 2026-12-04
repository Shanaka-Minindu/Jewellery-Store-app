"use client";

import React, { useState } from "react";
import { ExtendedCheckoutDisplayItem } from "@/types/checkout";
import { CartItemDetailedDisplay } from "./CartItemDetailedDisplay";

interface OrderSummarySidebarProps {
  items: ExtendedCheckoutDisplayItem[];
  totalItemCount: number;
  subtotal: number;
  deliveryFee: number;
  discountCodeInput: string;
  onDiscountCodeChange: (val: string) => void;
  onApplyDiscount: () => Promise<void>;
  isApplyingDiscount: boolean;
  discountPercentage: number;
  discountAmount: number;
  finalTotal: number;
}

const formatRs = (val: number) =>
  `Rs ${Number(val || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const OrderSummarySidebar: React.FC<OrderSummarySidebarProps> = ({
  items,
  totalItemCount,
  subtotal,
  deliveryFee,
  discountCodeInput,
  onDiscountCodeChange,
  onApplyDiscount,
  isApplyingDiscount,
  discountPercentage,
  discountAmount,
  finalTotal,
}) => {
  const [discountError, setDiscountError] = useState<string | null>(null);

  const handleApplyClick = async () => {
    setDiscountError(null);
    if (!discountCodeInput.trim()) {
      setDiscountError("Enter a discount code");
      return;
    }
    try {
      await onApplyDiscount();
    } catch (err: unknown) {
      setDiscountError(err instanceof Error ? err.message : "Invalid discount code");
    }
  };

  return (
    <aside className="bg-gray-50/80 border-t lg:border-t-0 lg:border-l border-gray-200 px-4 sm:px-8 py-8 space-y-6 h-full">
      <div className="space-y-4">
        {items.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">Your cart is empty.</p>
        ) : (
          items.map((item, idx) => (
            <CartItemDetailedDisplay
              key={`${item.variantId}-${idx}`}
              item={item}
            />
          ))
        )}
      </div>

      {/* Discount Code Input */}
      <div className="space-y-1.5 pt-2 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={discountCodeInput}
            onChange={(e) => onDiscountCodeChange(e.target.value)}
            placeholder="Discount code"
            className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-lg outline-none focus:border-black"
          />
          <button
            type="button"
            onClick={handleApplyClick}
            disabled={isApplyingDiscount}
            className="px-4 py-2.5 text-sm font-medium bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isApplyingDiscount ? "Applying..." : "Apply"}
          </button>
        </div>
        {discountError && <p className="text-xs text-red-600">{discountError}</p>}
        {discountPercentage > 0 && (
          <p className="text-xs text-emerald-700 font-medium">
            {discountPercentage}% discount applied
          </p>
        )}
      </div>

      {/* Totals Breakdown */}
      <div className="space-y-2.5 pt-3 border-t border-gray-200 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>
            Subtotal ({totalItemCount} {totalItemCount === 1 ? "item" : "items"})
          </span>
          <span className="font-medium text-gray-900">{formatRs(subtotal)}</span>
        </div>

        {discountAmount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Discount ({discountPercentage}%)</span>
            <span>-{formatRs(discountAmount)}</span>
          </div>
        )}

        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span className="font-medium text-gray-900">
            {deliveryFee === 0 ? "FREE" : formatRs(deliveryFee)}
          </span>
        </div>

        <div className="flex justify-between items-baseline pt-3 border-t border-gray-200">
          <span className="text-base font-semibold text-gray-900">Total</span>
          <div className="text-right">
            <span className="text-xs text-gray-400 mr-1.5">LKR</span>
            <span className="text-lg font-bold text-gray-900">{formatRs(finalTotal)}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};