"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { ExtendedCheckoutDisplayItem } from "@/types/checkout";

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
  const [openPackageMap, setOpenPackageMap] = useState<Record<string, boolean>>({});
  const [openCustomMap, setOpenCustomMap] = useState<Record<string, boolean>>({});
  const [discountError, setDiscountError] = useState<string | null>(null);

  const togglePackage = (key: string) =>
    setOpenPackageMap((prev) => ({ ...prev, [key]: !(prev[key] ?? true) }));

  const toggleCustom = (key: string) =>
    setOpenCustomMap((prev) => ({ ...prev, [key]: !(prev[key] ?? true) }));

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
          items.map((item, idx) => {
            const cardKey = `${item.variantId}-${idx}`;
            const isPkgOpen = openPackageMap[cardKey] ?? true;
            const isCustomOpen = openCustomMap[cardKey] ?? true;

            const pkg = (item.packageOption || {}) as Record<string, any>;
            const pkgName =
              pkg.packageName ?? pkg.optionName ?? pkg.title ?? pkg.name ?? "Selected Package";
            const pkgImage = pkg.packageImage ?? pkg.imageUrl ?? pkg.image;

            const hasPackage =
              Boolean(item.packageOption && !item.packageOption.isDefault) ||
              item.packageExtraPrice > 0;

            const hasCustomizations = Boolean(
              item.customizations?.frontMessage ||
                item.customizations?.backMessage ||
                item.customizations?.additionalNotes ||
                item.customizations?.uploadedImageBase64 ||
                item.customMessageExtraPrice > 0
            );

            const hasProductDiscount = item.sellingPrice > item.discountedBasePrice;

            return (
              <div
                key={cardKey}
                className={`rounded-2xl p-4 transition-all border ${
                  !item.available
                    ? "bg-red-50/70 border-red-400"
                    : "bg-gray-100/80 border-gray-200/80"
                }`}
              >
                {/* Top Row: Thumbnail + Badge + Title/Variant + Product Price (Before Addons) */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative w-14 h-14 rounded-xl bg-white border border-gray-200 shrink-0">
                      <Image
                        src={item.imageUrl || "/placeholder.png"}
                        alt={item.title}
                        fill
                        unoptimized
                        className="object-cover rounded-xl"
                      />
                      <span className="-top-2 -right-2 absolute w-5 h-5 rounded-full bg-gray-600 text-white text-[11px] font-semibold flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {item.title}
                        </p>
                        {!item.available && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-600 text-white">
                            <AlertTriangle className="w-3 h-3" /> Out of Stock
                          </span>
                        )}
                      </div>
                      {item.variantLabel && (
                        <p className="text-xs text-gray-500 mt-0.5">{item.variantLabel}</p>
                      )}
                      {!item.available && (
                        <p className="text-xs text-red-600 font-medium mt-1">
                          {item.stockMessage || "Insufficient stock for requested quantity."}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Product Discounted Price + Original Product Price */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-gray-900">
                      {formatRs(item.discountedBasePrice)}
                    </p>
                    {hasProductDiscount && (
                      <p className="text-xs text-gray-400 line-through">
                        {formatRs(item.sellingPrice)}
                      </p>
                    )}
                    {item.discountPercent && item.discountPercent > 0 ? (
                      <span className="inline-block text-[10px] font-bold text-red-600 bg-red-100 px-1.5 py-0.5 rounded mt-0.5">
                        {item.discountPercent}% OFF
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Packaging Section */}
                {hasPackage && (
                  <div className="mt-3 pt-2 border-t border-gray-200/70">
                    <button
                      type="button"
                      onClick={() => togglePackage(cardKey)}
                      className="w-full flex items-center justify-between text-xs text-gray-700 cursor-pointer py-1"
                    >
                      <span className="font-medium">Packaging:</span>
                      <div className="flex items-center gap-3">
                        {isPkgOpen ? (
                          <ChevronUp className="w-3.5 h-3.5 text-gray-600" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
                        )}
                        <span className="font-semibold text-gray-900">
                          +{formatRs(item.packageExtraPrice)}
                        </span>
                      </div>
                    </button>

                    {isPkgOpen && (
                      <div className="mt-2 bg-white rounded-xl p-3 border border-gray-200/80 flex items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-gray-500">Package</p>
                          <p className="text-xs font-semibold text-gray-900">{pkgName}</p>
                        </div>
                        {pkgImage && (
                          <img
                            src={pkgImage}
                            alt={pkgName}
                            className="w-16 h-16 rounded-lg object-cover border border-gray-200 shrink-0"
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Customize Options Section */}
                {hasCustomizations && (
                  <div className="mt-2 pt-2 border-t border-gray-200/70">
                    <button
                      type="button"
                      onClick={() => toggleCustom(cardKey)}
                      className="w-full flex items-center justify-between text-xs text-gray-700 cursor-pointer py-1"
                    >
                      <span className="font-medium">Customize options:</span>
                      <div className="flex items-center gap-3">
                        {isCustomOpen ? (
                          <ChevronUp className="w-3.5 h-3.5 text-gray-600" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
                        )}
                        <span className="font-semibold text-gray-900">
                          +{formatRs(item.customMessageExtraPrice)}
                        </span>
                      </div>
                    </button>

                    {isCustomOpen && (
                      <div className="mt-2 bg-white rounded-xl p-3 border border-gray-200/80 space-y-2.5">
                        <p className="text-xs font-medium text-gray-500">Customize data:</p>

                        {item.customizations?.frontMessage && (
                          <div className="bg-gray-100 rounded-lg px-3 py-2 text-xs text-gray-800">
                            <span className="text-[11px] text-gray-500 block">Front Message</span>
                            {item.customizations.frontMessage}
                          </div>
                        )}

                        {item.customizations?.backMessage && (
                          <div className="bg-gray-100 rounded-lg px-3 py-2 text-xs text-gray-800">
                            <span className="text-[11px] text-gray-500 block">Back Message</span>
                            {item.customizations.backMessage}
                          </div>
                        )}

                        {item.customizations?.additionalNotes && (
                          <div className="bg-gray-100 rounded-lg px-3 py-2 text-xs text-gray-800">
                            <span className="text-[11px] text-gray-500 block">
                              Additional notes
                            </span>
                            {item.customizations.additionalNotes}
                          </div>
                        )}

                        {item.customizations?.uploadedImageBase64 && (
                          <div className="bg-gray-100 rounded-lg p-2.5 space-y-1.5">
                            <span className="text-[11px] text-gray-500 block">Image</span>
                            <img
                              src={item.customizations.uploadedImageBase64}
                              alt={item.customizations.uploadedImageName || "Uploaded customization"}
                              className="w-20 h-20 rounded-lg object-cover border border-gray-200 bg-white"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Right Final Total (Product Discounted Price + Addons) * Qty */}
                <div className="mt-3 pt-2 flex justify-end">
                  <span className="text-sm font-bold text-gray-900">
                    {formatRs(item.lineTotal)}
                  </span>
                </div>
              </div>
            );
          })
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