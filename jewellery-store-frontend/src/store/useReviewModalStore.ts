'use client';

import { create } from 'zustand';

interface ReviewModalState {
  isOpen: boolean;
  productId: number | null;
  openReviewBox: (productId: number) => void;
  closeReviewBox: () => void;
}

export const useReviewModalStore = create<ReviewModalState>((set) => ({
  isOpen: false,
  productId: null,

  openReviewBox: (productId: number) =>
    set({
      isOpen: true,
      productId,
    }),

  closeReviewBox: () =>
    set({
      isOpen: false,
      productId: null,
    }),
}));