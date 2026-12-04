import React from 'react';

interface ReviewItemProps {
  rating: number;
  review: string;
  name: string;
  date: Date | string;
  verified?: boolean;
}

function formatReviewDate(date: Date | string): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return typeof date === 'string' ? date : '';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  }).format(parsed);
}

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

export const ReviewItem: React.FC<ReviewItemProps> = ({
  rating,
  review,
  name,
  date,
  verified = true,
}) => {
  const clampedRating = Math.max(0, Math.min(5, Math.round(rating)));
  const initial = getInitial(name);
  const formattedDate = formatReviewDate(date);

  return (
    <article className="w-full py-4">
      {/* Star Rating */}
      <div className="flex items-center gap-1" aria-label={`${clampedRating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, index) => {
          const isFilled = index < clampedRating;
          return (
            <svg
              key={index}
              viewBox="0 0 24 24"
              className={`w-4 h-4 ${
                isFilled ? 'fill-[#00875A] text-[#00875A]' : 'fill-gray-200 text-gray-200'
              }`}
              aria-hidden="true"
            >
              <path d="M12 1.75l2.98 6.04 6.67.97-4.82 4.7 1.14 6.64L12 17.66l-5.97 3.14 1.14-6.64-4.82-4.7 6.67-.97L12 1.75z" />
            </svg>
          );
        })}
      </div>

      {/* Reviewer Avatar, Name, Verified Badge & Date */}
      <div className="mt-3 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full bg-[#EFF2F1] text-[#111827] font-semibold text-sm flex items-center justify-center shrink-0 select-none"
          aria-hidden="true"
        >
          {initial}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-[#111827] leading-tight">
              {name}
            </span>
            {verified && (
              <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium text-[#374151] bg-white border border-gray-300 rounded-md leading-none">
                Verified
              </span>
            )}
          </div>
          <p className="text-xs text-[#6B7280] mt-1 leading-none">{formattedDate}</p>
        </div>
      </div>

      {/* Review Body */}
      <p className="mt-3 text-sm text-[#1F2937] leading-relaxed whitespace-pre-line">
        {review}
      </p>
    </article>
  );
};