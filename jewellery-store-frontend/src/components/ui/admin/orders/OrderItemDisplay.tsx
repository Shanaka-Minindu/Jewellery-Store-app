"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Download, ExternalLink, ImageOff } from "lucide-react";

export interface OrderItemDisplayData {
  id: number | string;
  itemCode?: string | null;
  productName: string;
  productImage?: string | null;
  variantColor: string;
  variantSize?: string | null;
  productSize?: string | null;
  quantity: number;
  productPrice: number; // Base/product price (or unit price)
  unitPrice?: number; // Final per-unit price including package & customization
  packageOptionId?: number | null;
  packageCategoryTitle?: string | null;
  packageName?: string | null;
  packageImage?: string | null;
  packageExtraPrice?: number | null;
  frontMessage?: string | null;
  backMessage?: string | null;
  additionalNotes?: string | null;
  customMessageExtraPrice?: number | null;
  uploadedImageUrl?: string | null;
  uploadedImageUrls?: string[] | null;
}

interface OrderItemDisplayProps {
  item: OrderItemDisplayData;
  index: number; // 0-based -> renders "Item 01", "Item 02", etc.
  defaultExpanded?: boolean;
  formatCurrency?: (amount: number) => string;
}

const defaultFormatCurrency = (amount: number) =>
  `Rs ${Number(amount || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function hasValue(val?: string | null): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

export const OrderItemDisplay: React.FC<OrderItemDisplayProps> = ({
  item,
  index,
  defaultExpanded = true,
  formatCurrency = defaultFormatCurrency,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [downloadingIndex, setDownloadingIndex] = useState<number | "all" | null>(null);

  const itemNumberLabel = `Item ${String(index + 1).padStart(2, "0")}`;

  const resolvedUploadedImages = useMemo(() => {
    if (Array.isArray(item.uploadedImageUrls) && item.uploadedImageUrls.length > 0) {
      return item.uploadedImageUrls.filter(hasValue);
    }
    if (hasValue(item.uploadedImageUrl)) {
      return [item.uploadedImageUrl];
    }
    return [];
  }, [item.uploadedImageUrls, item.uploadedImageUrl]);

  const hasFrontMessage = hasValue(item.frontMessage);
  const hasBackMessage = hasValue(item.backMessage);
  const hasAdditionalNotes = hasValue(item.additionalNotes);
  const hasUploadedImages = resolvedUploadedImages.length > 0;

  const hasAnyCustomization =
    hasFrontMessage ||
    hasBackMessage ||
    hasAdditionalNotes ||
    hasUploadedImages ||
    Number(item.customMessageExtraPrice ?? 0) > 0;

  const pkgExtra = Number(item.packageExtraPrice ?? 0);
  const customExtra = Number(item.customMessageExtraPrice ?? 0);
  const basePrice = Number(item.productPrice ?? 0);
  const computedUnitPrice =
    item.unitPrice !== undefined && item.unitPrice !== null
      ? Number(item.unitPrice)
      : basePrice + pkgExtra + customExtra;
  const totalItemPrice = computedUnitPrice * Number(item.quantity ?? 1);

  const triggerSingleDownload = async (url: string, imgIdx: number) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch image");
    const blob = await response.blob();
    const extension = blob.type.split("/")[1]?.split("+")[0] || "png";
    const suffix = resolvedUploadedImages.length > 1 ? `_${imgIdx + 1}` : "";
    const fileName = `${itemNumberLabel.replace(/\s+/g, "_")}_${
      item.itemCode || item.id
    }_custom${suffix}.${extension}`;

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  };

  const handleDownloadImage = async (url: string, imgIdx: number) => {
    setDownloadingIndex(imgIdx);
    try {
      await triggerSingleDownload(url, imgIdx);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingIndex(null);
    }
  };

  const handleDownloadAllImages = async () => {
    if (resolvedUploadedImages.length === 0) return;
    setDownloadingIndex("all");
    try {
      for (let i = 0; i < resolvedUploadedImages.length; i++) {
        try {
          await triggerSingleDownload(resolvedUploadedImages[i], i);
        } catch {
          window.open(resolvedUploadedImages[i], "_blank", "noopener,noreferrer");
        }
      }
    } finally {
      setDownloadingIndex(null);
    }
  };

  return (
    <div className="rounded-3xl bg-[#F4F4F4] px-5 py-4 sm:px-7 sm:py-5 text-[#111111]">
      {/* Header Row (Always visible; toggles expand/collapse) */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-1 min-w-0">
          <span className="text-[15px] font-bold underline underline-offset-4 text-black shrink-0">
            {itemNumberLabel}
          </span>

          <div className="flex items-center gap-2 text-sm text-[#111111] min-w-0">
            <span className="shrink-0">Item Code</span>
            <span className="shrink-0">:</span>
            <span className="font-medium truncate">{item.itemCode || "-"}</span>
          </div>

          {!isExpanded && (
            <div className="flex items-center gap-2 text-sm text-[#111111] min-w-0">
              <span className="shrink-0">Product name</span>
              <span className="shrink-0">:</span>
              <span className="font-medium truncate">{item.productName}</span>
            </div>
          )}
        </div>

        <span className="shrink-0 p-1 text-black">
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 stroke-[2.5]" />
          ) : (
            <ChevronDown className="w-5 h-5 stroke-[2.5]" />
          )}
        </span>
      </button>

      {/* Expanded Body */}
      {isExpanded && (
        <div className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Thumbnail */}
            <div className="lg:col-span-2 flex justify-center lg:justify-start">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-white border border-black/5 shrink-0 flex items-center justify-center">
                {item.productImage ? (
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageOff className="w-6 h-6 text-gray-400" />
                )}
              </div>
            </div>

            {/* Middle Product & Variant Details */}
            <div className="lg:col-span-5 space-y-2 text-[14px] text-[#111111]">
              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span>Item Code</span>
                <span>:</span>
                <span className="font-medium break-all">{item.itemCode || "-"}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span>Product name</span>
                <span>:</span>
                <span className="font-medium">{item.productName}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span>Variant Color</span>
                <span>:</span>
                <span className="font-medium">{item.variantColor || "-"}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span>Variant Size</span>
                <span>:</span>
                <span className="font-medium">{item.variantSize || "-"}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span>Quantity</span>
                <span>:</span>
                <span className="font-medium">{item.quantity}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span>Product Size</span>
                <span>:</span>
                <span className="font-medium">
                  {item.productSize || item.variantSize || "-"}
                </span>
              </div>
            </div>

            {/* Right Price & Packaging */}
            <div className="lg:col-span-5 space-y-2.5 text-[14px] text-[#111111]">
              <div className="grid grid-cols-[125px_12px_1fr] items-baseline">
                <span>Product Price</span>
                <span>:</span>
                <span className="font-medium">{formatCurrency(basePrice)}</span>
              </div>

              <div className="grid grid-cols-[125px_12px_1fr] items-start">
                <span className="pt-1">Packaging</span>
                <span className="pt-1">:</span>
                <div className="flex flex-col items-center w-28">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white border border-black/10 flex items-center justify-center">
                    {item.packageImage ? (
                      <img
                        src={item.packageImage}
                        alt={item.packageName || "Package"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-1 text-center">
                        <span className="text-[10px] font-bold leading-tight">
                          DEFAULT PACKAGE
                        </span>
                      </div>
                    )}
                    {pkgExtra === 0 && (
                      <span className="absolute top-1 right-1 rounded-full bg-[#10B981] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        FREE
                      </span>
                    )}
                  </div>
                  <span className="mt-1.5 text-xs text-center font-medium text-[#111111] line-clamp-2">
                    {item.packageName || "Default"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[125px_12px_1fr] items-baseline">
                <span>Packaging price</span>
                <span>:</span>
                <span className="font-medium">
                  {pkgExtra > 0 ? formatCurrency(pkgExtra) : formatCurrency(0)}
                </span>
              </div>
            </div>
          </div>

          {/* Customization Section (Only rendered when at least one customization field exists) */}
          {hasAnyCustomization && (
            <div className="mt-5 lg:ml-[16.666%] rounded-2xl bg-[#E6E6E6] p-5 sm:p-6">
              <div
                className={`grid grid-cols-1 ${
                  hasUploadedImages ? "md:grid-cols-12 gap-6" : "gap-4"
                } items-start`}
              >
                {/* Left Column: Messages, Notes, Customize Price */}
                <div
                  className={`${
                    hasUploadedImages ? "md:col-span-6" : "w-full"
                  } space-y-4 text-[14px] text-[#111111]`}
                >
                  {hasFrontMessage && (
                    <div>
                      <p className="mb-1.5 font-normal">Message 1 :</p>
                      <div className="rounded-md bg-white px-3.5 py-2 text-sm text-[#111111] break-words">
                        {item.frontMessage}
                      </div>
                    </div>
                  )}

                  {hasBackMessage && (
                    <div>
                      <p className="mb-1.5 font-normal">Message 2 :</p>
                      <div className="min-h-[76px] rounded-md bg-white px-3.5 py-2.5 text-sm text-[#111111] whitespace-pre-line break-words">
                        {item.backMessage}
                      </div>
                    </div>
                  )}

                  {hasAdditionalNotes && (
                    <div>
                      <p className="mb-1.5 font-normal">Additional notes</p>
                      <div className="min-h-[64px] rounded-md bg-white px-3.5 py-2.5 text-sm text-[#111111] whitespace-pre-line break-words">
                        {item.additionalNotes}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <span>Customize price :</span>
                    <span className="font-medium">{formatCurrency(customExtra)}</span>
                  </div>
                </div>

                {/* Right Column: Uploaded Images Grid + Download Actions */}
                {hasUploadedImages && (
                  <div className="md:col-span-6 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[14px] font-medium text-[#111111]">
                        {resolvedUploadedImages.length > 1
                          ? `Custom Images (${resolvedUploadedImages.length}) :`
                          : "Image :"}
                      </span>

                      {resolvedUploadedImages.length > 1 && (
                        <button
                          type="button"
                          onClick={handleDownloadAllImages}
                          disabled={downloadingIndex !== null}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-gray-50 border border-black/15 px-3 py-1.5 text-xs font-medium text-[#111111] transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {downloadingIndex === "all" ? "Downloading..." : "Download All"}
                          </span>
                        </button>
                      )}
                    </div>

                    <div
                      className={`grid gap-3 ${
                        resolvedUploadedImages.length > 1
                          ? "grid-cols-1 sm:grid-cols-2"
                          : "grid-cols-1 max-w-[260px]"
                      }`}
                    >
                      {resolvedUploadedImages.map((url, imgIdx) => (
                        <div
                          key={`${url}-${imgIdx}`}
                          className="rounded-xl overflow-hidden bg-white border border-black/10 flex flex-col"
                        >
                          <div className="relative w-full h-44 bg-white flex items-center justify-center overflow-hidden">
                            <img
                              src={url}
                              alt={`Custom upload ${imgIdx + 1} for ${item.productName}`}
                              className="w-full h-full object-contain"
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 px-2.5 py-2 border-t border-black/5 bg-gray-50/80">
                            <span className="text-xs font-medium text-gray-700">
                              Image #{imgIdx + 1}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open full image in new tab"
                                className="inline-flex items-center justify-center rounded-md bg-white hover:bg-gray-100 border border-black/15 p-1.5 text-gray-700 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>

                              <button
                                type="button"
                                onClick={() => handleDownloadImage(url, imgIdx)}
                                disabled={downloadingIndex !== null}
                                className="inline-flex items-center gap-1 rounded-md bg-white hover:bg-gray-100 border border-black/15 px-2.5 py-1 text-xs font-medium text-[#111111] transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>
                                  {downloadingIndex === imgIdx ? "..." : "Download"}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Total Price */}
          <div className="mt-5 flex justify-end">
            <div className="flex items-center gap-2 text-[15px] font-bold text-black">
              <span>Total price :</span>
              <span>{formatCurrency(totalItemPrice)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};