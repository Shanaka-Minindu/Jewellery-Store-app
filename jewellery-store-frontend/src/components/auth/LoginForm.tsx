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
import { LoginFormValues, loginSchema } from '@/schemas/loginSchema';
import { GoogleAuthButton } from './GoogleAuthButton';

interface LoginFormProps {
  onSuccessRedirect?: string;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccessRedirect }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    setIsSubmitting(true);

    try {
      const data = await authService.login({
        email: values.email.trim(),
        password: values.password,
      });

      setSession({
        token: data.token,
        refreshToken: data.refreshToken,
        email: data.email,
        role: data.role,
      });

      toast.success(data.message || 'Login Success');

      const redirectTarget =
        searchParams.get('redirect') ||
        onSuccessRedirect ||
        (data.role === 'ADMIN' || data.role === 'SUPER_ADMIN' ? '/admin' : '/');

      router.push(redirectTarget);
    } catch (error: unknown) {
      let message = 'Please check your credentials';
      if (axios.isAxiosError(error)) {
        const respData = error.response?.data;
        if (typeof respData === 'string' && respData.trim()) {
          message = respData;
        } else if (respData && typeof respData === 'object' && 'message' in respData) {
          message = String((respData as { message?: string }).message || message);
        } else if (error.response?.status === 401 || error.response?.status === 403) {
          message = 'Invalid email or password';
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
        LOGIN
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email Input */}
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

        {/* Password Input */}
        <div>
          <input
            {...register('password')}
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            aria-label="Password"
            className="w-full h-12 px-5 text-sm text-gray-900 placeholder:text-gray-400 bg-white border border-gray-200 rounded-full outline-none transition-colors focus:border-gray-900"
          />
          {errors.password && (
            <p className="text-xs text-red-600 mt-1.5 pl-4">{errors.password.message}</p>
          )}
        </div>

        {/* Forgot your password? */}
        <div className="pt-0.5">
          <Link
            href="/account/forgot-password"
            className="text-xs text-gray-700 hover:text-black underline underline-offset-2"
          >
            Forgot your password?
          </Link>
        </div>

        {/* Backend / Auth Error */}
        {serverError && (
          <p className="text-xs text-red-600 text-center pt-1">{serverError}</p>
        )}

        {/* SIGN IN Pill Button */}
        <div className="pt-3 flex justify-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-9 h-12 rounded-full bg-[#2b2b2b] hover:bg-black text-white text-xs font-medium tracking-[0.18em] uppercase transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'SIGNING IN...' : 'SIGN IN'}
          </button>
        </div>

        {/* Create account Link */}
        <div className="pt-2 text-center">
          <Link
            href="/sign-up"
            className="text-xs text-gray-800 hover:text-black underline underline-offset-4"
          >
            Create account
          </Link>
        </div>
      </form>
      <GoogleAuthButton onSuccessRedirect={onSuccessRedirect} />
    </div>
  );
};