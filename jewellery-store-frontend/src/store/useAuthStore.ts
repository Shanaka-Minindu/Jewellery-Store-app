'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';

export interface AuthSessionPayload {
  token: string;
  refreshToken: string;
  email: string;
  role: UserRole;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  email: string | null;
  role: UserRole | null;
  hasHydrated: boolean;

  setSession: (payload: AuthSessionPayload) => void;
  setTokens: (token: string, refreshToken?: string) => void;
  clearSession: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      email: null,
      role: null,
      hasHydrated: false,

      setSession: ({ token, refreshToken, email, role }) =>
        set({
          token,
          refreshToken,
          email,
          role,
        }),

      setTokens: (token, refreshToken) =>
        set((state) => ({
          token,
          refreshToken: refreshToken ?? state.refreshToken,
        })),

      clearSession: () =>
        set({
          token: null,
          refreshToken: null,
          email: null,
          role: null,
        }),

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
    }),
    {
      name: 'jewellery-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        email: state.email,
        role: state.role,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);