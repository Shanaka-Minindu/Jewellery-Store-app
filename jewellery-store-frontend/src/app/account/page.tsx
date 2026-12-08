'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile } from '@/components/profile/UserProfile';
import { useAuthStore } from '@/store/useAuthStore';

const AccountPage = () => {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);
  const email = useAuthStore((state) => state.email);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const {removePersistedAuth} = useAuthStore();

  useEffect(() => {
    if (hasHydrated && !token || !role || !email) {
      removePersistedAuth();
      router.replace('/sign-in');
    }
  }, [hasHydrated, token, router]);

  if (!hasHydrated) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-sm text-gray-500">
        Loading...
      </div>
    );
  }

  if (!token || !role || !email) {
    return null;
  }

  return <UserProfile />;
};

export default AccountPage;