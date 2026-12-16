"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  ImageOff,
  MessageSquareText,
  Package,
  Sparkles,
} from "lucide-react";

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
    <div className="rounded-3xl bg-white border border-gray-200/90 shadow-2xs px-5 py-4 sm:px-7 sm:py-6 text-gray-900 transition-colors">
      {/* Header Row (Always visible; toggles expand/collapse) */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
          <span className="inline-flex items-center rounded-full bg-gray-900 text-white text-xs font-bold px-3 py-1 shrink-0">
            {itemNumberLabel}
          </span>

          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-600 min-w-0">
            <span>Item Code:</span>
            <span className="font-mono font-semibold text-gray-900 bg-gray-100 px-2 py-0.5 rounded-md truncate">
              {item.itemCode || "-"}
            </span>
          </div>

          {hasAnyCustomization && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 shrink-0">
              <Sparkles className="w-3 h-3" />
              <span>Customized</span>
            </span>
          )}

          {!isExpanded && (
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-600 min-w-0">
              <span className="font-semibold text-gray-900 truncate">
                {item.productName}
              </span>
              <span className="text-gray-400">×{item.quantity}</span>
            </div>
          )}
        </div>

        <span className="shrink-0 p-1.5 rounded-xl text-gray-500 group-hover:text-gray-900 group-hover:bg-gray-100 transition-colors">
          {isExpanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </span>
      </button>

      {/* Expanded Body */}
      {isExpanded && (
        <div className="mt-5 pt-5 border-t border-gray-100 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Thumbnail */}
            <div className="lg:col-span-2 flex justify-center lg:justify-start">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-gray-50 border border-gray-200/80 shrink-0 flex items-center justify-center">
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
            <div className="lg:col-span-5 rounded-2xl bg-gray-50/80 border border-gray-200/70 p-4 space-y-2 text-xs sm:text-sm text-gray-700">
              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span className="text-gray-500">Item Code</span>
                <span className="text-gray-400">:</span>
                <span className="font-mono font-semibold text-gray-900 break-all">
                  {item.itemCode || "-"}
                </span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span className="text-gray-500">Product name</span>
                <span className="text-gray-400">:</span>
                <span className="font-semibold text-gray-900">{item.productName}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span className="text-gray-500">Variant Color</span>
                <span className="text-gray-400">:</span>
                <span className="font-medium text-gray-900">{item.variantColor || "-"}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span className="text-gray-500">Variant Size</span>
                <span className="text-gray-400">:</span>
                <span className="font-medium text-gray-900">{item.variantSize || "-"}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span className="text-gray-500">Quantity</span>
                <span className="text-gray-400">:</span>
                <span className="font-bold text-gray-900 tabular-nums">{item.quantity}</span>
              </div>

              <div className="grid grid-cols-[115px_12px_1fr] items-baseline">
                <span className="text-gray-500">Product Size</span>
                <span className="text-gray-400">:</span>
                <span className="font-medium text-gray-900">
                  {item.productSize || item.variantSize || "-"}
                </span>
              </div>
            </div>

            {/* Right Price & Packaging */}
            <div className="lg:col-span-5 rounded-2xl bg-gray-50/80 border border-gray-200/70 p-4 space-y-3 text-xs sm:text-sm text-gray-700">
              <div className="grid grid-cols-[125px_12px_1fr] items-baseline">
                <span className="text-gray-500">Product Price</span>
                <span className="text-gray-400">:</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  {formatCurrency(basePrice)}
                </span>
              </div>

              <div className="grid grid-cols-[125px_12px_1fr] items-start">
                <span className="pt-1 text-gray-500 inline-flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-gray-400" />
                  <span>Packaging</span>
                </span>
                <span className="pt-1 text-gray-400">:</span>
                <div className="flex flex-col items-center w-28">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center shadow-2xs">
                    {item.packageImage ? (
                      <img
                        src={item.packageImage}
                        alt={item.packageName || "Package"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-1 text-center">
                        <span className="text-[10px] font-bold leading-tight text-gray-700">
                          DEFAULT PACKAGE
                        </span>
                      </div>
                    )}
                    {pkgExtra === 0 && (
                      <span className="absolute top-1 right-1 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        FREE
                      </span>
                    )}
                  </div>
                  <span className="mt-1.5 text-xs text-center font-medium text-gray-800 line-clamp-2">
                    {item.packageName || "Default"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[125px_12px_1fr] items-baseline">
                <span className="text-gray-500">Packaging price</span>
                <span className="text-gray-400">:</span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  {pkgExtra > 0 ? formatCurrency(pkgExtra) : formatCurrency(0)}
                </span>
              </div>
            </div>
          </div>

          {/* Customization Section (Only rendered when at least one customization field exists) */}
          {hasAnyCustomization && (
            <div className="rounded-2xl bg-violet-50/45 border border-violet-200/70 p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquareText className="w-4 h-4 text-violet-700" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-violet-900">
                  Order Customization Details
                </h4>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  hasUploadedImages ? "md:grid-cols-12 gap-6" : "gap-4"
                } items-start`}
              >
                {/* Left Column: Messages, Notes, Customize Price */}
                <div
                  className={`${
                    hasUploadedImages ? "md:col-span-6" : "w-full"
                  } space-y-3.5 text-xs sm:text-sm text-gray-800`}
                >
                  {hasFrontMessage && (
                    <div>
                      <p className="mb-1 text-xs font-semibold text-gray-600">Message 1</p>
                      <div className="rounded-xl bg-white border border-gray-200/80 px-3.5 py-2.5 text-sm text-gray-900 break-words">
                        {item.frontMessage}
                      </div>
                    </div>
                  )}

                  {hasBackMessage && (
                    <div>
                      <p className="mb-1 text-xs font-semibold text-gray-600">Message 2</p>
                      <div className="min-h-[72px] rounded-xl bg-white border border-gray-200/80 px-3.5 py-2.5 text-sm text-gray-900 whitespace-pre-line break-words">
                        {item.backMessage}
                      </div>
                    </div>
                  )}

                  {hasAdditionalNotes && (
                    <div>
                      <p className="mb-1 text-xs font-semibold text-gray-600">
                        Additional notes
                      </p>
                      <div className="min-h-[64px] rounded-xl bg-white border border-gray-200/80 px-3.5 py-2.5 text-sm text-gray-900 whitespace-pre-line break-words">
                        {item.additionalNotes}
                      </div>
                    </div>
                  )}

                  <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-gray-200/80 px-3.5 py-2 text-xs sm:text-sm">
                    <span className="text-gray-600">Customize price:</span>
                    <span className="font-bold text-gray-900 tabular-nums">
                      {formatCurrency(customExtra)}
                    </span>
                  </div>
                </div>

                {/* Right Column: Uploaded Images Grid + Download Actions */}
                {hasUploadedImages && (
                  <div className="md:col-span-6 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs font-semibold text-gray-700">
                        {resolvedUploadedImages.length > 1
                          ? `Custom Images (${resolvedUploadedImages.length})`
                          : "Uploaded Image"}
                      </span>

                      {resolvedUploadedImages.length > 1 && (
                        <button
                          type="button"
                          onClick={handleDownloadAllImages}
                          disabled={downloadingIndex !== null}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-800 transition-colors disabled:opacity-50 cursor-pointer"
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
                          className="rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-2xs flex flex-col"
                        >
                          <div className="relative w-full h-44 bg-gray-50/70 flex items-center justify-center overflow-hidden p-2">
                            <img
                              src={url}
                              alt={`Custom upload ${imgIdx + 1} for ${item.productName}`}
                              className="w-full h-full object-contain rounded-lg"
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-gray-100 bg-white">
                            <span className="text-xs font-semibold text-gray-700">
                              Image #{imgIdx + 1}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open full image in new tab"
                                className="inline-flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 p-1.5 text-gray-700 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>

                              <button
                                type="button"
                                onClick={() => handleDownloadImage(url, imgIdx)}
                                disabled={downloadingIndex !== null}
                                className="inline-flex items-center gap-1 rounded-lg bg-gray-900 hover:bg-gray-800 text-white px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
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
          <div className="pt-2 flex justify-end">
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-gray-900 text-white px-4 py-2.5 text-sm font-bold tabular-nums">
              <span className="text-gray-300 font-medium">Total price:</span>
              <span>{formatCurrency(totalItemPrice)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};