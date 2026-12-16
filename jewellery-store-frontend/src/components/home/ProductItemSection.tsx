"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { productService } from "@/services/productService";
import { AllProductResDto, ForUnder } from "@/types/product";
import { ProductCard } from "../ProductCard";


interface ProductItemSectionProps {
  title?: string;
  forUnder?: ForUnder;
  categoryId?: number | null;
  excludeProductId?: number | null;
}

const normalizeGender = (raw?: string): ForUnder => {
  const upper = raw?.trim().toUpperCase();
  if (upper === "FEMALE" || upper === "WOMEN") return "FEMALE";
  if (upper === "UNISEX") return "UNISEX";
  return "MALE";
};

const getForUnderStoreSlug = (forUnder: ForUnder): string => {
  if (forUnder === "MALE") return "MEN";
  if (forUnder === "FEMALE") return "WOMEN";
  if (forUnder === "GIFTS") return "GIFTS";
  return "UNISEX";
};

const parseEnvCategoryId = (): number | null => {
  const raw = process.env.NEXT_PUBLIC_PRODUCT_SECTION_CATEGORY_ID?.trim();
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

export const ProductItemSection: React.FC<ProductItemSectionProps> = ({
  title = "OUR BESTSELLERS",
  forUnder: forUnderProps,
  categoryId: categoryIdProp,
  excludeProductId = null,
}) => {
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const resolvedGender = forUnderProps ?? normalizeGender(process.env.NEXT_PUBLIC_PRODUCT_SECTION_GENDER);
  const resolvedCategoryId =
    categoryIdProp !== undefined ? categoryIdProp : parseEnvCategoryId();

  const [products, setProducts] = useState<AllProductResDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [thumbWidthPercent, setThumbWidthPercent] = useState<number>(35);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);
  
  useEffect(() => {
    let active = true;
    const loadRandomProducts = async () => {
      setLoading(true);
      try {
        const data = await productService.getRandom10Products(
          resolvedGender,
          resolvedCategoryId
        );
        if (active) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to fetch random products:", err);
        if (active) {
          setProducts([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadRandomProducts();
    return () => {
      active = false;
    };
  }, [resolvedGender, resolvedCategoryId]);

  const updateScrollMetrics = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = Math.max(0, scrollWidth - clientWidth);

    if (maxScroll <= 1) {
      setThumbWidthPercent(100);
      setScrollProgress(0);
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    const ratio = clientWidth / scrollWidth;
    const nextThumbWidth = Math.max(20, Math.min(80, ratio * 100));
    setThumbWidthPercent(nextThumbWidth);

    const progress = (scrollLeft / maxScroll) * (100 - nextThumbWidth);
    setScrollProgress(Math.max(0, Math.min(100 - nextThumbWidth, progress)));

    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateScrollMetrics();
    window.addEventListener("resize", updateScrollMetrics);
    return () => window.removeEventListener("resize", updateScrollMetrics);
  }, [products, updateScrollMetrics]);

  const handleScrollBy = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const step = Math.max(320, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === "right" ? step : -step,
      behavior: "smooth",
    });
  };

  const handleProductClick = (product: AllProductResDto) => {
    const slug = getForUnderStoreSlug(resolvedGender);
    router.push(`/store/${slug}/${product.id}`);
  };

  const handleViewAll = () => {
    const slug = getForUnderStoreSlug(resolvedGender);
    const query = resolvedCategoryId ? `?categoryId=${resolvedCategoryId}` : "";
    router.push(`/store/${slug}${query}`);
  };

  const normalizedExcludeId =
    excludeProductId !== undefined &&
    excludeProductId !== null &&
    Number.isFinite(Number(excludeProductId))
      ? Number(excludeProductId)
      : null;

  const safeProducts = (Array.isArray(products) ? products : []).filter(
    (product) => normalizedExcludeId === null || Number(product.id) !== normalizedExcludeId
  );

  return (
    <section className="w-full py-15 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Centered Section Title */}
        <div className="text-center">
          <h2 className="text-md sm:text-xl font-medium tracking-[0.22em] uppercase text-gray-800">
            {title}
          </h2>
        </div>

        {/* Horizontal Scrollable Cards Strip */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, idx) => (
              <div key={idx} className="space-y-3 animate-pulse">
                <div className="w-full aspect-[4/5] bg-gray-100" />
                <div className="h-4 bg-gray-100 rounded w-3/4 mx-auto" />
                <div className="h-3 bg-gray-100 rounded w-1/2 mx-auto" />
              </div>
            ))}
          </div>
        ) : safeProducts.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-500">
            No products found for this collection.
          </div>
        ) : (
          <div className="relative group/carousel">
            {/* Left Scroll Button */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleScrollBy("left")}
                aria-label="Scroll products left"
                className="hidden sm:flex items-center justify-center absolute left-2 top-[40%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-900 border border-gray-200 shadow-sm cursor-pointer transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}

            {/* Right Scroll Button */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleScrollBy("right")}
                aria-label="Scroll products right"
                className="hidden sm:flex items-center justify-center absolute right-2 top-[40%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-900 border border-gray-200 shadow-sm cursor-pointer transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

<div
              ref={scrollContainerRef}
              onScroll={updateScrollMetrics}
              className="flex items-start gap-4 overflow-x-auto scroll-smooth p-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            >
              {safeProducts.map((product) => (
                <div
                  key={product.id}
                  className="shrink-0 w-[68%] sm:w-[46%] md:w-[38%] lg:w-[30.2%]"
                >
                  <ProductCard product={product} onClick={handleProductClick} />
                </div>
              ))}
            </div>

            {/* Horizontal Scroll Track Indicator (matching reference bottom bar) */}
            <div className="mt-5 w-full h-[2px] bg-gray-200 relative overflow-hidden">
              <div
                className="h-full bg-neutral-200 transition-all duration-150"
                style={{
                  width: `${thumbWidthPercent}%`,
                  transform: `translateX(${(scrollProgress / Math.max(1, 100 - thumbWidthPercent)) * (100 - thumbWidthPercent)}%)`,
                }}
              />
            </div>
          </div>
        )}

        {/* Centered VIEW ALL Button */}
        <div className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={handleViewAll}
            className="px-7 py-2.5 bg-[#212121] hover:bg-black text-white text-[11px] font-medium tracking-[0.18em] uppercase rounded-md transition-colors cursor-pointer"
          >
            View All
          </button>
        </div>
      </div>
    </section>
  );
};