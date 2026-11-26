import React, { Suspense } from 'react';
import { RegisterForm } from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <main className="min-h-[75vh] bg-white flex items-center justify-center pt-20 pb-16">
      <Suspense fallback={<div className="text-sm text-gray-500">Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}