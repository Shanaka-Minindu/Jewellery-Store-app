"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { ExtendedCheckoutDisplayItem } from "@/types/checkout";

interface CartItemDetailedDisplayProps {
  item: ExtendedCheckoutDisplayItem;
  defaultPackageOpen?: boolean;
  defaultCustomOpen?: boolean;
}

const formatRs = (val: number) =>
  `Rs ${Number(val || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const CartItemDetailedDisplay: React.FC<CartItemDetailedDisplayProps> = ({
  item,
  defaultPackageOpen = true,
  defaultCustomOpen = true,
}) => {
  const [isPkgOpen, setIsPkgOpen] = useState<boolean>(defaultPackageOpen);
  const [isCustomOpen, setIsCustomOpen] = useState<boolean>(defaultCustomOpen);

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

  console.log(item);

  return (
    <div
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
            onClick={() => setIsPkgOpen((prev) => !prev)}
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
            onClick={() => setIsCustomOpen((prev) => !prev)}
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
};