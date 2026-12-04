'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile } from '@/components/profile/UserProfile';
import { useAuthStore } from '@/store/useAuthStore';

const AccountPage = () => {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  useEffect(() => {
    if (hasHydrated && !token) {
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

  if (!token) {
    return null;
  }

  return <UserProfile />;
};

export default AccountPage;