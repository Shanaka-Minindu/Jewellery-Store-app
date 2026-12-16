"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  Filter,
  Loader2,
  MessageSquarePlus,
  Pencil,
  RefreshCw,
  RotateCcw,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { adminReviewService } from "@/services/adminReviewService";
import {
  AdminProductOption,
  AdminReviewItem,
  AdminUpdateReviewPayload,
} from "@/types/adminReview";
import { Pagination } from "@/components/ui/Pagination";

function formatReviewDate(iso?: string): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const StarRatingInput: React.FC<{
  value: number;
  onChange: (val: number) => void;
}> = ({ value, onChange }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((star) => {
      const active = star <= value;
      return (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          className="p-1 rounded-lg hover:bg-amber-50 transition-colors cursor-pointer"
        >
          <Star
            className={`w-5 h-5 ${
              active
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300 hover:text-amber-300"
            }`}
          />
        </button>
      );
    })}
    <span className="ml-2 text-xs font-bold text-gray-700 tabular-nums">
      {value} / 5
    </span>
  </div>
);

const StarDisplay: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="inline-flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={`w-4 h-4 ${
          star <= rating
            ? "fill-amber-400 text-amber-400"
            : "text-gray-200"
        }`}
      />
    ))}
  </div>
);

export const AdminReviewManager: React.FC = () => {
  const [products, setProducts] = useState<AdminProductOption[]>([]);
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [filterProductId, setFilterProductId] = useState<string>("");
  const [filterRating, setFilterRating] = useState<string>("");

  // Create form state
  const [newProductId, setNewProductId] = useState<string>("");
  const [newReviewerName, setNewReviewerName] = useState<string>("");
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>("");
  const [newVerified, setNewVerified] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Edit modal state
  const [editingReview, setEditingReview] = useState<AdminReviewItem | null>(null);
  const [editReviewerName, setEditReviewerName] = useState<string>("");
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState<string>("");
  const [editVerified, setEditVerified] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    adminReviewService
      .getProductOptions()
      .then((list) => {
        setProducts(list);
        if (list.length > 0 && !newProductId) {
          setNewProductId(String(list[0].id));
        }
      })
      .catch(() => {
        // Non-blocking if products list fails
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadReviews = useCallback(
    async (page: number) => {
      setIsLoading(true);
      try {
        const data = await adminReviewService.getReviews({
          productId: filterProductId ? Number(filterProductId) : null,
          rating: filterRating ? Number(filterRating) : null,
          page,
          size: 8,
        });
        setReviews(Array.isArray(data.content) ? data.content : []);
        setTotalPages(Number(data.totalPages ?? 0));
        setTotalElements(Number(data.totalElements ?? 0));
        setCurrentPage(Number(data.number ?? page));
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load reviews";
        toast.error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [filterProductId, filterRating]
  );

  useEffect(() => {
    loadReviews(currentPage);
  }, [loadReviews, currentPage]);

  const handleFilterProductChange = (val: string) => {
    setFilterProductId(val);
    setCurrentPage(0);
  };

  const handleFilterRatingChange = (val: string) => {
    setFilterRating(val);
    setCurrentPage(0);
  };

  const handleResetFilters = () => {
    setFilterProductId("");
    setFilterRating("");
    setCurrentPage(0);
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductId) {
      toast.error("Please select a product.");
      return;
    }
    if (!newReviewerName.trim()) {
      toast.error("Please enter a reviewer name.");
      return;
    }
    if (!newComment.trim()) {
      toast.error("Please enter a review comment.");
      return;
    }

    setIsCreating(true);
    try {
      await adminReviewService.createReview({
        productId: Number(newProductId),
        reviewerName: newReviewerName.trim(),
        rating: newRating,
        comment: newComment.trim(),
        verified: newVerified,
      });

      toast.success(`Review added under "${newReviewerName.trim()}"`);
      setNewReviewerName("");
      setNewRating(5);
      setNewComment("");
      setNewVerified(true);
      setCurrentPage(0);
      await loadReviews(0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to add review";
      toast.error(msg);
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (review: AdminReviewItem) => {
    setEditingReview(review);
    setEditReviewerName(review.reviewerName);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setEditVerified(review.verified);
  };

  const handleUpdateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    if (!editReviewerName.trim() || !editComment.trim()) {
      toast.error("Reviewer name and comment are required.");
      return;
    }

    setIsUpdating(true);
    try {
      const payload: AdminUpdateReviewPayload = {
        reviewerName: editReviewerName.trim(),
        rating: editRating,
        comment: editComment.trim(),
        verified: editVerified,
      };
      const updated = await adminReviewService.updateReview(editingReview.id, payload);
      setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setEditingReview(null);
      toast.success(`Review #${updated.id} updated`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update review";
      toast.error(msg);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteReview = async (review: AdminReviewItem) => {
    setDeletingId(review.id);
    try {
      await adminReviewService.deleteReview(review.id);
      toast.success(`Review #${review.id} deleted`);
      await loadReviews(currentPage);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete review";
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Reviews Management
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Add reviews under any customer name, filter by product or star rating, and edit or remove reviews.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadReviews(currentPage)}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Add Review Card */}
        <section className="rounded-3xl bg-white border border-gray-200/90 shadow-2xs p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Add Review Under Any Name
              </h2>
              <p className="text-xs text-gray-500">
                Publish a review for a selected product using any display name and star rating.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateReview} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="newReviewProduct"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Product <span className="text-rose-600">*</span>
                </label>
                {products.length > 0 ? (
                  <select
                    id="newReviewProduct"
                    value={newProductId}
                    onChange={(e) => setNewProductId(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none cursor-pointer"
                    required
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} (#{p.id})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="newReviewProduct"
                    type="number"
                    min={1}
                    value={newProductId}
                    onChange={(e) => setNewProductId(e.target.value)}
                    placeholder="Enter Product ID"
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none"
                    required
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="newReviewerName"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Reviewer Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="newReviewerName"
                  type="text"
                  value={newReviewerName}
                  onChange={(e) => setNewReviewerName(e.target.value)}
                  placeholder="e.g., Nethmi Perera"
                  maxLength={120}
                  className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Star Rating <span className="text-rose-600">*</span>
                </label>
                <StarRatingInput value={newRating} onChange={setNewRating} />
              </div>
            </div>

            <div>
              <label
                htmlFor="newReviewComment"
                className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Review Comment <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="newReviewComment"
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write the review comment..."
                maxLength={2000}
                className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none"
                required
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={newVerified}
                  onChange={(e) => setNewVerified(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 accent-gray-900 cursor-pointer"
                />
                <span>Mark as Verified Review</span>
              </label>

              <button
                type="submit"
                disabled={isCreating}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 hover:bg-black disabled:opacity-50 text-white font-semibold text-sm px-6 py-2.5 transition-colors cursor-pointer"
              >
                {isCreating && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isCreating ? "Publishing..." : "Add Review"}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Filter & Reviews List Card */}
        <section className="rounded-3xl bg-white border border-gray-200/90 shadow-2xs p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <Filter className="w-4 h-4 text-gray-600" />
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                All Reviews ({totalElements})
              </h2>
            </div>

            {/* Product & Rating Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={filterProductId}
                onChange={(e) => handleFilterProductChange(e.target.value)}
                aria-label="Filter by product"
                className="rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 outline-none cursor-pointer"
              >
                <option value="">All Products</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>

              <select
                value={filterRating}
                onChange={(e) => handleFilterRatingChange(e.target.value)}
                aria-label="Filter by star rating"
                className="rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 outline-none cursor-pointer"
              >
                <option value="">All Star Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>

              {(filterProductId || filterRating) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 rounded-2xl bg-gray-100 animate-pulse border border-gray-200/70"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl bg-gray-50 border border-gray-200/80 p-10 text-center text-sm text-gray-500">
              No reviews match the current filters.
            </div>
          ) : (
            <div className="space-y-3.5">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-2xl bg-gray-50/70 hover:bg-gray-50 border border-gray-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-mono font-bold text-gray-400">
                        #{review.id}
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {review.reviewerName}
                      </span>
                      {review.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <BadgeCheck className="w-3 h-3" />
                          <span>Verified</span>
                        </span>
                      )}
                      <StarDisplay rating={review.rating} />
                      <span className="text-xs text-gray-400">
                        · {formatReviewDate(review.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-gray-600">
                      Product:{" "}
                      <span className="text-gray-900">{review.productTitle}</span>{" "}
                      <span className="text-gray-400">(#{review.productId})</span>
                    </p>

                    <p className="text-sm text-gray-800 whitespace-pre-line break-words">
                      {review.comment}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(review)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-900 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === review.id}
                      onClick={() => handleDeleteReview(review)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === review.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              if (nextPage >= 0 && nextPage < totalPages) {
                setCurrentPage(nextPage);
              }
            }}
          />
        </section>
      </div>

      {/* Edit Review Modal */}
      {editingReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => setEditingReview(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Edit review #${editingReview.id}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 text-gray-900 shadow-2xl border border-gray-200 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Edit Review #{editingReview.id}
                </h3>
                <p className="text-xs text-gray-500">
                  Product: {editingReview.productTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingReview(null)}
                aria-label="Close edit modal"
                className="p-1.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Reviewer Name
                </label>
                <input
                  type="text"
                  value={editReviewerName}
                  onChange={(e) => setEditReviewerName(e.target.value)}
                  maxLength={120}
                  className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Star Rating
                </label>
                <StarRatingInput value={editRating} onChange={setEditRating} />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Comment
                </label>
                <textarea
                  rows={4}
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  maxLength={2000}
                  className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none"
                  required
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editVerified}
                  onChange={(e) => setEditVerified(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 accent-gray-900 cursor-pointer"
                />
                <span>Verified Review</span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingReview(null)}
                  className="rounded-xl bg-white hover:bg-gray-50 border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex items-center gap-2 rounded-xl bg-gray-900 hover:bg-black disabled:opacity-50 text-white px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  {isUpdating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isUpdating ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};