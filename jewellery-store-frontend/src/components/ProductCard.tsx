"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AllProductResDto, AllProSizeVariantDto } from "@/types/product";

interface ProductCardProps {
  product: AllProductResDto;
  onClick: (product: AllProductResDto) => void;
}

const formatPrice = (value: number) =>
  `Rs ${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getEffectivePrice = (sv: AllProSizeVariantDto): number => {
  if (sv.salePrice && Number(sv.salePrice) > 0) return Number(sv.salePrice);
  if (sv.discount && Number(sv.discount) > 0) {
    return Number(sv.sellingPrice) * (1 - Number(sv.discount) / 100);
  }
  return Number(sv.sellingPrice);
};

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  const colorVariants = product.allProVariants || [];
  const allSizeVariants = colorVariants.flatMap((cv) => cv.sizes || []);

  // 1. Sold out only when all size variants across all color variants have quantity <= 0
  const isSoldOut =
    allSizeVariants.length > 0 && allSizeVariants.every((sv) => (sv.quantity ?? 0) <= 0);

  // 2. Hover image toggle
  const primaryImage = product.primaryImg?.imageUrl || "/placeholder.png";
  const secondaryImage = product.secondaryImg?.imageUrl || primaryImage;
  const currentImage = isHovered ? secondaryImage : primaryImage;

  // 3. Pricing, sale & discount calculations
  const cheapestSize =
    allSizeVariants.length > 0
      ? allSizeVariants.reduce((best, curr) =>
          getEffectivePrice(curr) < getEffectivePrice(best) ? curr : best
        )
      : null;

  const minPrice = cheapestSize ? getEffectivePrice(cheapestSize) : 0;
  const originalPrice = cheapestSize ? Number(cheapestSize.sellingPrice) : 0;

  const discountPercent =
    cheapestSize?.discount && Number(cheapestSize.discount) > 0
      ? Math.round(Number(cheapestSize.discount))
      : cheapestSize?.salePrice &&
          Number(cheapestSize.salePrice) > 0 &&
          originalPrice > minPrice
        ? Math.round(((originalPrice - minPrice) / originalPrice) * 100)
        : 0;

  const hasDiscount = originalPrice > minPrice && minPrice > 0;
  const uniqueFinalPrices = new Set(
    allSizeVariants.map((sv) => getEffectivePrice(sv).toFixed(2))
  );
  const showFromPrefix = uniqueFinalPrices.size > 1;

  return (
    <div
      onClick={() => onClick(product)}
      className="group flex flex-col cursor-pointer w-full max-w-sm bg-white overflow-hidden space-y-2.5"
    >
      {/* Image Container */}
      <div
        className="relative w-full aspect-[4/5] bg-gray-100 overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Image
          src={currentImage}
          alt={product.title}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          sizes="(max-width: 768px) 100vw, 384px"
        />

        {/* Top-Left Stacked Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col items-start gap-1.5">
          {isSoldOut && (
            <span className="bg-white text-gray-900 text-xs font-medium px-3 py-1 rounded-full shadow-xs">
              Sold out
            </span>
          )}

          {discountPercent > 0 && (
            <span className="bg-[#dc2626] text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-xs">
               {discountPercent}% OFF
            </span>
          )}

          {!isSoldOut && discountPercent === 0 && product.newArrival && (
            <span className="bg-neutral-900 text-white text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-xs">
              New Arrival
            </span>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-col items-center text-center space-y-1.5 px-2 pt-1">
        <h3 className="text-md text-gray-900 font-semibold group-hover:underline truncate w-full">
          {product.title}
        </h3>

        {!product.hidePrice && cheapestSize && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            {hasDiscount && (
              <span className="text-gray-400 line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
            <span className="text-gray-600 font-normal">
              {showFromPrefix ? ` ${formatPrice(minPrice)}` : formatPrice(minPrice)}
            </span>
            {discountPercent > 0 && (
              <span className="bg-[#dc2626] text-white text-[10px] font-bold px-2 py-0.5 rounded-full leading-tight">
                -{discountPercent}%
              </span>
            )}
          </div>
        )}

        {/* Available Color Swatches */}
        <div className="flex items-center justify-center gap-2.5 pt-1">
          {colorVariants.map((variant) => {
            const sizes = variant.sizes || [];
            const isColorOutOfStock =
              sizes.length > 0 && sizes.every((sv) => (sv.quantity ?? 0) <= 0);

            return (
              <div
                key={variant.id}
                className="relative flex items-center justify-center"
                title={`${variant.colorName} ${isColorOutOfStock ? "(Out of Stock)" : ""}`}
              >
                <span
                  className={`w-4 h-4 rounded-full border border-gray-300 shadow-2xs ${
                    isColorOutOfStock ? "opacity-45 bg-gray-200" : ""
                  }`}
                  style={
                    isColorOutOfStock ? undefined : { backgroundColor: variant.colorCode }
                  }
                />

                {isColorOutOfStock && (
                  <span className="absolute w-5 h-[1.5px] bg-gray-500 -rotate-45 pointer-events-none" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};