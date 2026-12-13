"use client";

import React, { useMemo } from "react";
import { ExtendedCheckoutDisplayItem } from "@/types/checkout";

interface CartItemDetailedDisplayProps {
  item: ExtendedCheckoutDisplayItem;
}

const formatRs = (val: number) =>
  `Rs ${Number(val || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const CartItemDetailedDisplay: React.FC<CartItemDetailedDisplayProps> = ({ item }) => {
  const customPreviewImages = useMemo(() => {
    const c = item.customizations as any;
    if (!c) return [];

    if (Array.isArray(c.uploadedImages) && c.uploadedImages.length > 0) {
      return c.uploadedImages
        .filter((img: any) => Boolean(img?.dataUrl))
        .map((img: any, idx: number) => ({
          src: img.dataUrl,
          name: img.name || `Custom image ${idx + 1}`,
        }));
    }

    if (Array.isArray(c.uploadedImageUrls) && c.uploadedImageUrls.length > 0) {
      return c.uploadedImageUrls.map((url: string, idx: number) => ({
        src: url,
        name: `Custom image ${idx + 1}`,
      }));
    }

    if (c.uploadedImageBase64) {
      return [
        {
          src: c.uploadedImageBase64,
          name: c.uploadedImageName || "Custom image 1",
        },
      ];
    }

    return [];
  }, [item.customizations]);

  const pkg = (item.packageOption || {}) as Record<string, any>;
  const pkgName = pkg.packageName ?? pkg.optionName ?? pkg.title ?? pkg.name;

  return (
    <div className="flex gap-3.5 pb-4 border-b border-gray-200 last:border-b-0 last:pb-0">
      <div className="relative w-16 h-16 rounded-xl bg-white border border-gray-200 overflow-hidden shrink-0">
        <img
          src={item.imageUrl || "/placeholder.png"}
          alt={item.title}
          className="w-full h-full object-cover"
        />
        <span className="absolute -top-1.5 -right-1.5 bg-gray-800 text-white text-[10px] font-semibold w-5 h-5 rounded-full flex items-center justify-center">
          {item.quantity}
        </span>
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-gray-900 truncate">{item.title}</h3>
          <span className="text-sm font-semibold text-gray-900 shrink-0">
            {formatRs(item.lineTotal)}
          </span>
        </div>

        {item.variantLabel && (
          <p className="text-xs text-gray-500 truncate">{item.variantLabel}</p>
        )}

        {pkgName && (
          <p className="text-xs text-gray-600">
            Package: {pkgName}
            {item.packageExtraPrice > 0 ? ` (+${formatRs(item.packageExtraPrice)})` : ""}
          </p>
        )}

        {item.customizations?.frontMessage && (
          <p className="text-xs text-gray-600 break-words">
            Front: {item.customizations.frontMessage}
          </p>
        )}

        {item.customizations?.backMessage && (
          <p className="text-xs text-gray-600 break-words">
            Back: {item.customizations.backMessage}
          </p>
        )}

        {item.customizations?.additionalNotes && (
          <p className="text-xs text-gray-600 break-words">
            Notes: {item.customizations.additionalNotes}
          </p>
        )}

        {customPreviewImages.length > 0 && (
          <div className="pt-1.5 space-y-1.5">
            <p className="text-[11px] font-medium text-gray-600">
              Custom Images ({customPreviewImages.length}):
            </p>
            <div className="flex flex-wrap gap-2">
              {customPreviewImages.map((img: { src: string; name: string }, idx: number) => (
                <div
                  key={`${img.name}-${idx}`}
                  className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-lg p-1"
                >
                  <img
                    src={img.src}
                    alt={img.name}
                    className="w-10 h-10 rounded object-cover border border-gray-100"
                  />
                  <span className="text-[11px] text-gray-700 max-w-[110px] truncate pr-1">
                    {img.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!item.available && item.stockMessage && (
          <p className="text-xs text-red-600 font-medium pt-0.5">{item.stockMessage}</p>
        )}
      </div>
    </div>
  );
};