import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

// The URL holds the reset token, so it must not be passed on to other sites
export const metadata: Metadata = { referrer: 'no-referrer' };

export default function ResetPasswordPage() {
  return (
    <main className="min-h-[75vh] bg-white flex items-center justify-center pt-20 pb-16">
      <Suspense fallback={<div className="text-sm text-gray-500">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
