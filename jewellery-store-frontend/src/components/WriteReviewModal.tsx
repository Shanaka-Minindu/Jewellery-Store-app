'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import apiClient from '@/lib/axios';
import { useAuthStore } from '@/store/useAuthStore';
import { useReviewModalStore } from '@/store/useReviewModalStore';
import { authService } from '@/services/authService';
import { reviewModalService } from '@/services/reviewModalService';
import { PurchasedProductItemDto } from '@/types/review';


type ModalStep = 1 | 2 | 3;

interface WriteReviewModalProps {
  onReviewSubmitted?: () => void;
}

export const WriteReviewModal: React.FC<WriteReviewModalProps> = ({
  onReviewSubmitted,
}) => {
  const isOpen = useReviewModalStore((state) => state.isOpen);
  const initialProductId = useReviewModalStore((state) => state.productId);
  const closeReviewBox = useReviewModalStore((state) => state.closeReviewBox);

  const token = useAuthStore((state) => state.token);
  const setSession = useAuthStore((state) => state.setSession);

  const [step, setStep] = useState<ModalStep>(1);

  // Step 1 state (Guest phone OR inline login)
  const [phone, setPhone] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [verifiedGuestPhone, setVerifiedGuestPhone] = useState<string | null>(null);

  // Step 2 state (Purchased products)
  const [purchasedItems, setPurchasedItems] = useState<PurchasedProductItemDto[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

  // Step 3 state (Rating & review comment)
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAuthenticatedItems = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const items = await reviewModalService.getMyPurchasedProducts(initialProductId);
      setPurchasedItems(items);
      const preselect = items.find(
        (item) => !item.alreadyReviewed && item.productId === initialProductId
      );
      setSelectedProductId(preselect ? preselect.productId : null);
      setStep(2);
    } catch {
      setErrorMsg('Could not load your purchased products.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    setErrorMsg(null);
    setPhone('');
    setLoginEmail('');
    setLoginPassword('');
    setVerifiedGuestPhone(null);
    setPurchasedItems([]);
    setSelectedProductId(null);
    setRating(0);
    setHoverRating(0);
    setComment('');

    if (token) {
      loadAuthenticatedItems();
    } else {
      setStep(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, token, initialProductId]);

  if (!isOpen) return null;

  const handleStep1Next = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedPhone = phone.trim();
    const trimmedEmail = loginEmail.trim();

    // Option A: Inline login if email & password are entered
    if (trimmedEmail || loginPassword) {
      if (!trimmedEmail || !loginPassword) {
        setErrorMsg('Please enter both email and password to log in.');
        return;
      }

      setIsLoading(true);
      try {
        const authData = await authService.login({
          email: trimmedEmail,
          password: loginPassword,
        });
        setSession({
          token: authData.token,
          refreshToken: authData.refreshToken,
          email: authData.email,
          role: authData.role,
        });
        const items = await apiClient
          .get<PurchasedProductItemDto[]>('/user/reviews/purchased-products', {
            headers: { Authorization: `Bearer ${authData.token}` },
            params: initialProductId ? { productId: initialProductId } : undefined,
          })
          .then((res) => res.data);

        setPurchasedItems(items);
        const preselect = items.find(
          (item) => !item.alreadyReviewed && item.productId === initialProductId
        );
        setSelectedProductId(preselect ? preselect.productId : null);
        setStep(2);
      } catch {
        setErrorMsg('Invalid email or password.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Option B: Guest phone number (must start with 07 and have 10 digits)
    if (!/^07\d{8}$/.test(trimmedPhone)) {
      setErrorMsg('Please enter a valid 10-digit phone number starting with 07.');
      return;
    }

    setIsLoading(true);
    try {
      const items = await reviewModalService.getGuestPurchasedProducts(
        trimmedPhone,
        initialProductId
      );
      if (items.length === 0) {
        setErrorMsg('No orders found for this phone number.');
        return;
      }
      setVerifiedGuestPhone(trimmedPhone);
      setPurchasedItems(items);
      const preselect = items.find(
        (item) => !item.alreadyReviewed && item.productId === initialProductId
      );
      setSelectedProductId(preselect ? preselect.productId : null);
      setStep(2);
    } catch (err: unknown) {
      let msg = 'Could not find orders for this phone number.';
      if (axios.isAxiosError(err) && err.response?.data && typeof err.response.data === 'object') {
        const d = err.response.data as { message?: string };
        if (d.message) msg = d.message;
      }
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep2Next = () => {
    setErrorMsg(null);
    if (!selectedProductId) {
      setErrorMsg('Please select a purchased product to review.');
      return;
    }
    setStep(3);
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProductId) {
      setErrorMsg('No product selected.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setErrorMsg('Please select a star rating from 1 to 5.');
      return;
    }
    if (!comment.trim()) {
      setErrorMsg('Please write your review before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      await reviewModalService.submitReview({
        productId: selectedProductId,
        phone: !token ? verifiedGuestPhone ?? undefined : undefined,
        rating,
        comment: comment.trim(),
      });

      toast.success('Thank you! Your review has been posted.');
      onReviewSubmitted?.();
      closeReviewBox();
    } catch (err: unknown) {
      let msg = 'Could not post your review. Please try again.';
      if (axios.isAxiosError(err) && err.response?.data && typeof err.response.data === 'object') {
        const d = err.response.data as { message?: string };
        if (d.message) msg = d.message;
      }
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStarDisplay = hoverRating || rating;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-2xl rounded-[28px] bg-[#EFEFEF] px-6 sm:px-12 py-10 shadow-xl">
        {/* Top-Right Close Button */}
        <button
          type="button"
          onClick={closeReviewBox}
          aria-label="Close review modal"
          className="absolute right-6 top-6 text-gray-900 hover:text-black transition-colors cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* STEP 1: Phone Number or Login (Only shown when not logged in) */}
        {step === 1 && !token && (
          <form onSubmit={handleStep1Next} noValidate className="max-w-md mx-auto">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-900">
                Enter Your Phone Number
              </h2>
              <p className="text-xs font-semibold text-gray-800 mt-0.5">
                That Used For The Order
              </p>
            </div>

            <div className="mt-4">
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="07XXXXXXXX"
                aria-label="Phone number used for order"
                className="w-full h-12 px-4 rounded-xl bg-white text-sm text-gray-900 placeholder:text-gray-400 outline-none border border-transparent focus:border-gray-400"
              />
            </div>

            {/* Or Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-300" />
              <span className="text-xs font-semibold text-gray-900">Or</span>
              <div className="h-px flex-1 bg-gray-300" />
            </div>

            {/* Inline Login */}
            <h3 className="text-center text-base font-semibold text-gray-900 mb-3">
              Login
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-900 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  autoComplete="email"
                  className="w-full h-12 px-4 rounded-xl bg-white text-sm text-gray-900 outline-none border border-transparent focus:border-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-900 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full h-12 px-4 rounded-xl bg-white text-sm text-gray-900 outline-none border border-transparent focus:border-gray-400"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="mt-3 text-xs font-medium text-red-600 text-center">
                {errorMsg}
              </p>
            )}

            <div className="mt-6 pt-4 border-t border-gray-300 flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="w-36 h-11 rounded-lg bg-[#888888] hover:bg-[#707070] text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? 'Loading...' : 'Next'}
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Purchased Products Selection */}
        {step === 2 && (
          <div>
            <h2 className="text-center text-lg font-semibold text-gray-900 mb-6">
              Purchased Products
            </h2>

            {isLoading ? (
              <div className="py-12 text-center text-sm text-gray-600">
                Loading your purchased products...
              </div>
            ) : purchasedItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-600">
                No purchased products found.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 max-h-[340px] overflow-y-auto px-1">
                {purchasedItems.map((item) => {
                  const isDisabled = item.alreadyReviewed;
                  const isSelected = selectedProductId === item.productId && !isDisabled;

                  return (
                    <button
                      key={item.productId}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => {
                        setErrorMsg(null);
                        setSelectedProductId(item.productId);
                      }}
                      className={`group flex flex-col items-center text-center rounded-xl p-2 transition-all ${
                        isDisabled
                          ? 'opacity-40 cursor-not-allowed'
                          : isSelected
                          ? 'ring-2 ring-gray-900 bg-white/70 cursor-pointer'
                          : 'hover:bg-white/50 cursor-pointer'
                      }`}
                    >
                      <div className="w-28 h-32 rounded-2xl overflow-hidden bg-gray-200 flex items-center justify-center">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-gray-500">No Image</span>
                        )}
                      </div>
                      <span className="mt-2.5 text-xs font-semibold text-gray-900 leading-snug line-clamp-2">
                        {item.title}
                      </span>
                      {isDisabled && (
                        <span className="mt-1 text-[11px] font-medium text-gray-600">
                          Already Reviewed
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {errorMsg && (
              <p className="mt-4 text-xs font-medium text-red-600 text-center">
                {errorMsg}
              </p>
            )}

            <div className="mt-8 flex items-center justify-between">
              {!token ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStep(1);
                  }}
                  className="text-xs font-medium text-gray-700 hover:text-gray-900 underline cursor-pointer"
                >
                  Change Phone / Login
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={handleStep2Next}
                disabled={!selectedProductId || isLoading}
                className="w-36 h-11 rounded-lg bg-[#888888] hover:bg-[#707070] text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Write Review & Post */}
        {step === 3 && (
          <form onSubmit={handlePostReview} noValidate className="max-w-lg mx-auto">
            <h2 className="text-center text-lg font-semibold text-gray-900">
              We Are Happy To See Your Review
            </h2>

            {/* 5 Large Star Selectors */}
            <div
              className="mt-5 flex items-center justify-center gap-3"
              role="radiogroup"
              aria-label="Star rating"
            >
              {[1, 2, 3, 4, 5].map((starValue) => {
                const filled = starValue <= activeStarDisplay;
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => {
                      setRating(starValue);
                      setErrorMsg(null);
                    }}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`${starValue} ${starValue === 1 ? 'star' : 'stars'}`}
                    className="p-1 transition-transform hover:scale-105 cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={filled ? '#111827' : 'none'}
                      stroke="#111827"
                      strokeWidth="1.6"
                      className="w-10 h-10"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 2.25l2.92 6.08 6.7.97-4.85 4.72 1.15 6.68L12 17.25l-5.92 3.16 1.13-6.68-4.85-4.72 6.7-.97L12 2.25z"
                      />
                    </svg>
                  </button>
                );
              })}
            </div>

            {/* Review Textarea */}
            <div className="mt-5">
              <label className="block text-xs font-semibold text-gray-900 mb-1.5">
                Review
              </label>
              <textarea
                rows={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts about this jewellery piece..."
                className="w-full p-4 rounded-2xl bg-white text-sm text-gray-900 placeholder:text-gray-400 outline-none border border-transparent focus:border-gray-400 resize-none"
              />
            </div>

            {errorMsg && (
              <p className="mt-3 text-xs font-medium text-red-600 text-center">
                {errorMsg}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(2);
                }}
                className="text-xs font-medium text-gray-700 hover:text-gray-900 underline cursor-pointer"
              >
                Back to Products
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 h-11 rounded-lg bg-[#888888] hover:bg-[#707070] text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'Posting...' : 'Post My Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};