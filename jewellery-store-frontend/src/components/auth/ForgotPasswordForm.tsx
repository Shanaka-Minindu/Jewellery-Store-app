'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authService, getAuthErrorMessage } from '@/services/authService';
import { ForgotPasswordFormValues, forgotPasswordSchema } from '@/schemas/passwordResetSchema';

export const ForgotPasswordForm: React.FC = () => {
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      const data = await authService.forgotPassword(values.email);
      setSentMessage(data.message);
    } catch (error: unknown) {
      setServerError(getAuthErrorMessage(error, 'Could not send the reset link. Please try again.'));
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-12">
      <h1 className="text-xl sm:text-2xl font-normal tracking-[0.2em] text-center text-gray-900 uppercase mb-4">
        Reset password
      </h1>

      {sentMessage ? (
        <div role="status" className="text-sm text-gray-700 text-center space-y-2">
          <p>{sentMessage}</p>
          <p>The link expires in 30 minutes. Check your spam folder if you don&apos;t see it.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-600 text-center mb-8">
            Enter your email and we&apos;ll send you a link to choose a new password.
          </p>

          <form method="post" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="Email"
                aria-label="Email"
                className="w-full h-12 px-5 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-200 rounded-full outline-none transition-colors focus:border-gray-900"
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.email.message}</p>
              )}
            </div>

            {serverError && (
              <p role="alert" className="text-xs text-red-600 text-center pt-1">{serverError}</p>
            )}

            <div className="pt-3 flex justify-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-9 h-12 rounded-full bg-[#2b2b2b] hover:bg-black text-white text-xs font-medium tracking-[0.18em] uppercase transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'SENDING...' : 'SEND LINK'}
              </button>
            </div>
          </form>
        </>
      )}

      <div className="pt-6 text-center">
        <Link
          href="/sign-in"
          className="text-xs text-gray-800 hover:text-black underline underline-offset-4"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
};
