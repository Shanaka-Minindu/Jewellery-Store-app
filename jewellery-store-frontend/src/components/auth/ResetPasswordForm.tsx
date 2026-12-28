'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { authService, getAuthErrorMessage } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { ResetPasswordFormValues, resetPasswordSchema } from '@/schemas/passwordResetSchema';

const inputClassName =
  'w-full h-12 px-5 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-200 rounded-full outline-none transition-colors focus:border-gray-900';

export const ResetPasswordForm: React.FC = () => {
  const router = useRouter();
  const token = useSearchParams().get('token');
  const clearSession = useAuthStore((state) => state.clearSession);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (!token) return;
    setServerError(null);
    try {
      const data = await authService.resetPassword(token, values.password);
      clearSession();
      toast.success(data.message);
      router.replace('/sign-in');
    } catch (error: unknown) {
      setServerError(getAuthErrorMessage(error, 'Could not change your password. Please try again.'));
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-12">
      <h1 className="text-xl sm:text-2xl font-normal tracking-[0.2em] text-center text-gray-900 uppercase mb-8">
        New password
      </h1>

      {token ? (
        <form method="post" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <input
              {...register('password')}
              type="password"
              autoComplete="new-password"
              placeholder="New password"
              aria-label="New password"
              className={inputClassName}
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.password.message}</p>
            )}
          </div>

          <div>
            <input
              {...register('confirmPassword')}
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              aria-label="Confirm new password"
              className={inputClassName}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.confirmPassword.message}</p>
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
              {isSubmitting ? 'SAVING...' : 'SAVE PASSWORD'}
            </button>
          </div>
        </form>
      ) : (
        <p role="alert" className="text-sm text-gray-700 text-center">
          This reset link is incomplete. Please request a new one.
        </p>
      )}

      <div className="pt-6 text-center">
        <Link
          href="/account/forgot-password"
          className="text-xs text-gray-800 hover:text-black underline underline-offset-4"
        >
          Request a new link
        </Link>
      </div>
    </div>
  );
};
