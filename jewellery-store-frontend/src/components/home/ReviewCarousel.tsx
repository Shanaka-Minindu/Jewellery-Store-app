"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { reviewService } from "@/services/reviewService";
import { ReviewCarouselData, ReviewCarouselItem } from "@/types/review";


interface ReviewCarouselProps {
  initialData?: ReviewCarouselData;
}

const getProductHref = (item: ReviewCarouselItem) => {
  if (!item.productId) return "/store";
  const g = item.productFor?.toUpperCase();
  const segment =
    g === "MALE" || g === "MEN"
      ? "MEN"
      : g === "FEMALE" || g === "WOMEN"
        ? "WOMEN"
        : "UNISEX";
  return `/store/${segment}/${item.productId}`;
};

export const ReviewCarousel: React.FC<ReviewCarouselProps> = ({ initialData }) => {
  const [reviews, setReviews] = useState<ReviewCarouselItem[]>(
    initialData?.reviews ?? []
  );
  const [averageRating, setAverageRating] = useState<number>(
    initialData?.averageRating ?? 0
  );
  const [totalReviewsCount, setTotalReviewsCount] = useState<number>(
    initialData?.totalReviewsCount ?? 0
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    let mounted = true;

    reviewService
      .getCarouselReviews()
      .then((data) => {
        if (!mounted || !data) return;
        if (data.reviews.length > 0) {
          setReviews(data.reviews);
          setActiveIndex(0);
        }
        setAverageRating(data.averageRating);
        setTotalReviewsCount(data.totalReviewsCount);
      })
      .catch(() => {
        // Keep initialData if request fails
      });

    return () => {
      mounted = false;
    };
  }, []);

  const goPrev = useCallback(() => {
    if (reviews.length <= 1) return;
    setActiveIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  }, [reviews.length]);

  const goNext = useCallback(() => {
    if (reviews.length <= 1) return;
    setActiveIndex((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
  }, [reviews.length]);

  if (reviews.length === 0) {
    return null;
  }

  const current = reviews[activeIndex];
  const displayRating = current.rating ?? 5;

  return (
    <section
      aria-label="Customer reviews carousel"
      className="w-full bg-white py-16 sm:py-20 px-4 sm:px-8"
    >
      <div className="max-w-5xl mx-auto">
        <h2 className="text-center text-2xl sm:text-3xl font-normal tracking-[0.14em] uppercase text-neutral-900">
          WHAT OUR CUSTOMERS ARE SAYING
        </h2>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm text-neutral-800">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className="w-3.5 h-3.5 fill-neutral-900 text-neutral-900"
              />
            ))}
          </div>

          <span className="font-medium tabular-nums">
            {averageRating > 0 ? averageRating.toFixed(2) : "4.59"} ★
          </span>

          <span className="text-neutral-600 tabular-nums">
            ({totalReviewsCount.toLocaleString("en-US")})
          </span>

          <span className="inline-flex items-center gap-1.5 ml-1">
            <span className="w-4 h-4 rounded-[3px] bg-sky-500 text-white inline-flex items-center justify-center">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span className="text-neutral-700 font-normal">Verified</span>
          </span>
        </div>

        <div className="mt-10 relative flex items-center justify-center">
          {reviews.length > 1 && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous customer review"
              className="z-10 mr-3 sm:mr-6 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-neutral-800 hover:bg-neutral-100 transition-colors shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[1.75]" />
            </button>
          )}

          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-neutral-100 px-6 sm:px-14 py-10 sm:py-12 text-center space-y-4">
            <div
              aria-hidden="true"
              className="text-2xl sm:text-5xl font-serif font-bold text-neutral-900 leading-none select-none"
            >
              &rdquo;
            </div>

            <p className="text-sm sm:text-base text-neutral-800 whitespace-pre-line break-words max-w-xl mx-auto">
              {current.comment}
            </p>

            <div className="pt-1 flex items-center justify-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= displayRating
                      ? "fill-neutral-900 text-neutral-900"
                      : "text-neutral-300"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-900">
              <span>{current.reviewerName || "Anonymous"}</span>
              {current.verified && (
                <span className="w-4 h-4 rounded-full bg-neutral-900 text-white inline-flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
            </div>

            <div className="pt-1">
              <Link
                href={getProductHref(current)}
                className="text-xs sm:text-sm text-neutral-800 underline underline-offset-4 hover:text-black transition-colors"
              >
                {current.productTitle}
              </Link>
            </div>
          </div>

          {reviews.length > 1 && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next customer review"
              className="z-10 ml-3 sm:ml-6 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-neutral-800 hover:bg-neutral-100 border border-neutral-200 shadow-xs transition-colors shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 stroke-[1.75]" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};