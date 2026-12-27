'use client';

import { createEncryptedStorage } from '@/lib/encrypted-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';
const STORAGE_SECRET = process.env.NEXT_PUBLIC_STORAGE_SECRET ?? 'hello2imauth43';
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
  removePersistedAuth: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

function getJwtExpirationMs(jwt: string | null): number | null {
  if (!jwt) return null;
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(jsonPayload) as { exp?: number };
    return typeof parsed.exp === 'number' ? parsed.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isJwtExpired(jwt: string | null, skewMs = 0): boolean {
  if (!jwt) return true;
  const expMs = getJwtExpirationMs(jwt);
  if (!expMs) return true;
  return Date.now() >= expMs - skewMs;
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

      removePersistedAuth: () => {
        set({
          token: null,
          refreshToken: null,
          email: null,
          role: null,
        });
        if (typeof window !== 'undefined') {
          useAuthStore.persist.clearStorage();
          localStorage.removeItem('jewellery-auth-storage');
        }
      },

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
    }),
    {
      name: 'jewellery-auth-storage',
      storage: createJSONStorage(() => createEncryptedStorage(STORAGE_SECRET)),
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        email: state.email,
        role: state.role,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;

        const refreshExpired = state.refreshToken ? isJwtExpired(state.refreshToken, 0) : false;
        const accessExpired = state.token ? isJwtExpired(state.token, 0) : false;

        if (refreshExpired || (accessExpired && !state.refreshToken)) {
          state.removePersistedAuth();
        }

        state.setHasHydrated(true);
      },
    }
  )
);