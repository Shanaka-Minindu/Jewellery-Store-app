'use client';

import React, { use, useCallback, useEffect, useRef, useState } from 'react';
import { ReviewItem } from './ReviewItem';

import { useReviewModalStore } from '@/store/useReviewModalStore';
import { ReviewItemDto, ReviewSortOption } from '@/types/review';
import { reviewService } from '@/services/reviewService';
import { Pagination } from '../Pagination';


interface ReviewProps {
  params: Promise<{ productId: string }>;
  pageSize?: number;
}

export const Review: React.FC<ReviewProps> = ({ params, pageSize = 5 }) => {
  const { productId: rawProductId } = use(params);
  const numericProductId = Number(rawProductId);

  const openReviewBox = useReviewModalStore((state) => state.openReviewBox);

  const [reviews, setReviews] = useState<ReviewItemDto[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageCount, setPageCount] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [sortBy, setSortBy] = useState<ReviewSortOption>('recent');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const filterMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadReviews = useCallback(
    async (pageToFetch: number) => {
      if (!Number.isFinite(numericProductId) || numericProductId <= 0) {
        setError('Invalid product.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await reviewService.getProductReviews(
          numericProductId,
          pageToFetch,
          pageSize,
          sortBy,
          selectedRating
        );
        setReviews(data.reviews);
        setPageCount(Math.max(1, data.pageCount || 1));
        setCurrentPage(pageToFetch);
        setTotalElements(data.totalElements ?? data.reviews.length);
      } catch {
        setError('Could not load reviews right now.');
      } finally {
        setIsLoading(false);
      }
    },
    [numericProductId, pageSize, sortBy, selectedRating]
  );

  useEffect(() => {
    loadReviews(currentPage);
  }, [loadReviews, currentPage]);

  const handleSortChange = (nextSort: ReviewSortOption) => {
    setSortBy(nextSort);
    setCurrentPage(1);
  };

  const handleRatingFilter = (rating: number | null) => {
    setSelectedRating(rating);
    setCurrentPage(1);
    setIsFilterOpen(false);
  };

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Top Row: Title & Write a Review CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-gray-900">
          Customer Reviews
        </h2>

        <button
          type="button"
          onClick={() => openReviewBox(numericProductId)}
          className="min-w-[200px] sm:min-w-[230px] h-10 px-6 rounded-md bg-[#1A9681] hover:bg-[#157c6b] text-white text-xs font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
        >
          WRITE A REVIEW
        </button>
      </div>

      {/* Second Row: Product Reviews Tab + Filter & Sort Controls */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        {/* Active Tab */}
        <div className="border-b-2 border-gray-800 pb-2">
          <span className="text-xs font-medium tracking-[0.12em] uppercase text-gray-900">
            PRODUCT REVIEWS ({totalElements})
          </span>
        </div>

        {/* Filter Icon Button & Sort Dropdown */}
        <div className="flex items-center gap-2">
          {/* Funnel Filter Popover */}
          <div className="relative" ref={filterMenuRef}>
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-label="Filter reviews by star rating"
              className={`h-8 px-2.5 rounded border text-gray-700 flex items-center gap-1 transition-colors cursor-pointer ${
                selectedRating
                  ? 'border-[#1A9681] bg-[#1A9681]/5 text-[#1A9681]'
                  : 'border-gray-400 bg-white hover:border-gray-700'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              {selectedRating && (
                <span className="text-[11px] font-medium">{selectedRating}★</span>
              )}
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-white border border-gray-200 rounded-md shadow-md py-1 z-20">
                <button
                  type="button"
                  onClick={() => handleRatingFilter(null)}
                  className={`w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 cursor-pointer ${
                    selectedRating === null ? 'font-semibold text-[#1A9681]' : 'text-gray-700'
                  }`}
                >
                  All Ratings
                </button>
                {[5, 4, 3, 2, 1].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingFilter(star)}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 cursor-pointer ${
                      selectedRating === star ? 'font-semibold text-[#1A9681]' : 'text-gray-700'
                    }`}
                  >
                    {star} {star === 1 ? 'Star' : 'Stars'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sort Select */}
          <div className="relative">
            <select
              aria-label="Sort reviews"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as ReviewSortOption)}
              className="h-8 pl-3 pr-7 rounded border border-gray-400 bg-white text-xs text-gray-800 appearance-none outline-none hover:border-gray-700 focus:border-gray-900 cursor-pointer"
            >
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rating</option>
              <option value="lowest">Lowest Rating</option>
            </select>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5 text-gray-600 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </div>

      {/* Reviews List / Empty / Loading States */}
      <div className="mt-4">
        {isLoading ? (
          <div className="py-12 text-center text-sm text-gray-500">
            Loading reviews...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-red-600">{error}</div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center border-t border-gray-200">
            <p className="text-sm text-gray-500">
              {selectedRating
                ? `No ${selectedRating}-star reviews yet for this product.`
                : 'No reviews yet for this product. Be the first to write one.'}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-200 border-b border-gray-200">
              {reviews.map((item) => (
                <ReviewItem
                  key={item.id}
                  rating={item.rating}
                  name={item.reviewerName}
                  date={item.createdAt}
                  review={item.comment}
                  verified={item.verified}
                />
              ))}
            </div>

            <Pagination
              pageCount={pageCount}
              currentPage={currentPage}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </>
        )}
      </div>
    </section>
  );
};

export default Review;