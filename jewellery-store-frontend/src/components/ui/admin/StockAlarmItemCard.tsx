"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, ImageOff, PackageX } from "lucide-react";
import { StockAlarmItem } from "@/types/adminDashboard";

interface StockAlarmItemCardProps {
  item: StockAlarmItem;
}

const formatRs = (amount: number) =>
  `Rs ${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const StockAlarmItemCard: React.FC<StockAlarmItemCardProps> = ({ item }) => {
  const qty = Math.max(0, Number(item.availableQuantity ?? 0));
  const isOutOfStock = qty <= 0 || item.outOfStock;
  const formattedCode = item.itemCode?.startsWith("#") ? item.itemCode : `#${item.itemCode}`;

  const queryParams = new URLSearchParams();
  if (item.colorVariantId) queryParams.set("colorVariantId", String(item.colorVariantId));
  if (item.sizeVariantId) queryParams.set("sizeVariantId", String(item.sizeVariantId));
  const queryString = queryParams.toString();

  const productHref = item.productId
    ? `/admin/products/${item.productId}${queryString ? `?${queryString}` : ""}`
    : "#";

  return (
    <Link
      href={productHref}
      className={`group block w-full rounded-2xl bg-white p-4 sm:px-5 sm:py-4 border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isOutOfStock
          ? "border-rose-300/90 hover:border-rose-500 bg-gradient-to-r from-rose-50/40 via-white to-white"
          : "border-amber-300/90 hover:border-amber-500 bg-gradient-to-r from-amber-50/40 via-white to-white"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Thumbnail + Product & Variant Details */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-100 border border-gray-200/80 shrink-0 flex items-center justify-center">
            {item.productImage ? (
              <img
                src={item.productImage}
                alt={item.productTitle}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <ImageOff className="w-5 h-5 text-gray-400" />
            )}
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm sm:text-[15px] font-semibold text-gray-900 truncate group-hover:text-black">
                {item.productTitle}
              </h3>
              <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-gray-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                {item.colorCode && (
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: item.colorCode }}
                  />
                )}
                {item.colorName}
              </span>

              {item.size && (
                <>
                  <span className="text-gray-300">•</span>
                  <span>Size: {item.size}</span>
                </>
              )}

              <span className="text-gray-300">•</span>
              <span className="font-mono text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">
                {formattedCode}
              </span>
            </div>

            <p className="text-xs font-medium text-gray-500">
              Effective: <span className="text-gray-800">{formatRs(item.effectivePrice)}</span>
            </p>
          </div>
        </div>

        {/* Center & Right: Stock Status Pill + Selling Price */}
        <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-8 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 shrink-0">
          {isOutOfStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3.5 py-1.5 text-xs font-bold text-rose-700">
              <PackageX className="w-3.5 h-3.5 shrink-0" />
              <span>Out of Stock</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1.5 text-xs font-semibold text-amber-800">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                Available Stock:{" "}
                <strong className="font-bold text-amber-950">
                  {String(qty).padStart(2, "0")}
                </strong>
              </span>
            </span>
          )}

          <div className="text-right min-w-[96px]">
            <p className="text-[11px] text-gray-400">Selling Price</p>
            <p className="text-sm font-bold text-gray-900">
              {formatRs(item.sellingPrice)}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};