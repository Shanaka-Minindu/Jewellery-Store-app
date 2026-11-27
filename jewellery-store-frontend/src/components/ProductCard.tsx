"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AllProductResDto } from "@/types/product";

interface ProductCardProps {
  product: AllProductResDto;
  onClick: (product: AllProductResDto) => void;
}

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

  // 3. Sale or discount check across size variants
  const hasSaleOrDiscount = allSizeVariants.some(
    (sv) => (sv.discount && sv.discount > 0) || (sv.salePrice && sv.salePrice > 0)
  );

  // 4. Lowest effective price across all size variants
  const effectivePrices = allSizeVariants.map((sv) => {
    if (sv.salePrice && sv.salePrice > 0) return Number(sv.salePrice);
    if (sv.discount && sv.discount > 0) {
      return Number(sv.sellingPrice) * (1 - Number(sv.discount) / 100);
    }
    return Number(sv.sellingPrice);
  });

  const minPrice = effectivePrices.length > 0 ? Math.min(...effectivePrices) : 0;

  return (
    <div
      onClick={() => onClick(product)}
      className="group flex flex-col cursor-pointer w-full max-w-sm bg-white overflow-hidden space-y-3"
    >
      {/* Image Container */}
      <div
        className="relative w-full h-[400px] bg-gray-100 rounded-2xl overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Image
          src={currentImage}
          alt={product.title}
          fill
          unoptimized
          className="object-cover transition-opacity duration-300 ease-in-out"
          sizes="(max-width: 768px) 100vw, 384px"
        />

        {product.newArrival && (
          <span className="absolute top-3 left-3 bg-black text-white text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md shadow-sm">
            New Arrival
          </span>
        )}

        {hasSaleOrDiscount && !isSoldOut && (
          <span className="absolute top-3 right-3 bg-red-600 text-white text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md shadow-sm">
            Sale
          </span>
        )}

        {isSoldOut && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-black text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-xl shadow-md">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-col items-center text-center space-y-1.5 px-2">
        <h3 className="text-sm font-medium text-gray-900 group-hover:underline truncate w-full">
          {product.title}
        </h3>

        {!product.hidePrice && (
          <p className="text-xs text-gray-700 font-normal">
            From Rs{" "}
            {minPrice.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        )}

        {/* Available Color Swatches */}
        <div className="flex items-center justify-center gap-2 pt-1">
          {colorVariants.map((variant) => {
            const sizes = variant.sizes || [];
            const isColorOutOfStock =
              sizes.length > 0 && sizes.every((sv) => (sv.quantity ?? 0) <= 0);

            return (
              <div
                key={variant.id}
                className="relative group/swatch flex items-center justify-center"
                title={`${variant.colorName} ${isColorOutOfStock ? "(Out of Stock)" : ""}`}
              >
                <span
                  className={`w-4 h-4 rounded-full border border-gray-300 shadow-xs transition-transform ${
                    isColorOutOfStock ? "opacity-40" : ""
                  }`}
                  style={{ backgroundColor: variant.colorCode }}
                />

                {isColorOutOfStock && (
                  <span className="absolute w-6 h-[1.5px] bg-gray-400 rotate-45 pointer-events-none rounded-full" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};