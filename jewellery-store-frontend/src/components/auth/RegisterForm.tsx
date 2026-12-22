'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { RegisterFormValues, registerSchema } from '@/schemas/registerSchema';
import { GoogleAuthButton } from './GoogleAuthButton';

interface RegisterFormProps {
  onSuccessRedirect?: string;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSuccessRedirect }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    setIsSubmitting(true);

    try {
      const data = await authService.register({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
      });

      setSession({
        token: data.token,
        refreshToken: data.refreshToken,
        email: data.email,
        role: data.role,
      });

      toast.success(data.message || 'User Registration Success');

      const redirectTarget = searchParams.get('redirect') || onSuccessRedirect || '/';
      router.push(redirectTarget);
    } catch (error: unknown) {
      let message = 'Could not create account. Please try again.';
      if (axios.isAxiosError(error)) {
        const respData = error.response?.data;
        if (typeof respData === 'string' && respData.trim()) {
          message = respData;
        } else if (respData && typeof respData === 'object' && 'message' in respData) {
          message = String((respData as { message?: string }).message || message);
        }
      } else if (error instanceof Error && error.message) {
        message = error.message;
      }

      setServerError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-12">
      <h1 className="text-xl sm:text-2xl font-normal tracking-[0.2em] text-center text-gray-900 uppercase mb-8">
        CREATE ACCOUNT
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* First Name */}
        <div>
          <input
            {...register('firstName')}
            type="text"
            autoComplete="given-name"
            placeholder="First name"
            aria-label="First name"
            className="w-full h-12 px-5 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-200 rounded-full outline-none transition-colors focus:border-gray-900"
          />
          {errors.firstName && (
            <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.firstName.message}</p>
          )}
        </div>

        {/* Last Name */}
        <div>
          <input
            {...register('lastName')}
            type="text"
            autoComplete="family-name"
            placeholder="Last name"
            aria-label="Last name"
            className="w-full h-12 px-5 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-200 rounded-full outline-none transition-colors focus:border-gray-900"
          />
          {errors.lastName && (
            <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.lastName.message}</p>
          )}
        </div>

        {/* Email */}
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

        {/* Phone Number (07XXXXXXXX) */}
        <div>
          <input
            {...register('phone')}
            type="tel"
            inputMode="numeric"
            maxLength={10}
            autoComplete="tel"
            placeholder="Phone number (07XXXXXXXX)"
            aria-label="Phone number"
            className="w-full h-12 px-5 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-200 rounded-full outline-none transition-colors focus:border-gray-900"
          />
          {errors.phone && (
            <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.phone.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <input
            {...register('password')}
            type="password"
            autoComplete="new-password"
            placeholder="Password"
            aria-label="Password"
            className="w-full h-12 px-5 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-200 rounded-full outline-none transition-colors focus:border-gray-900"
          />
          {errors.password && (
            <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.password.message}</p>
          )}
        </div>

        {/* Server Error */}
        {serverError && (
          <p className="text-xs text-red-600 text-center pt-1">{serverError}</p>
        )}

        {/* CREATE Pill Button */}
        <div className="pt-3 flex justify-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-9 h-12 rounded-full bg-[#2b2b2b] hover:bg-black text-white text-xs font-medium tracking-[0.18em] uppercase transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'CREATING...' : 'CREATE'}
          </button>
        </div>

        {/* Back to Login */}
        <div className="pt-2 text-center">
          <Link
            href="/sign-in"
            className="text-xs text-gray-800 hover:text-black underline underline-offset-4"
          >
            Already have an account? Sign in
          </Link>
        </div>
      </form>
      <GoogleAuthButton onSuccessRedirect={onSuccessRedirect} />
    </div>
  );
};