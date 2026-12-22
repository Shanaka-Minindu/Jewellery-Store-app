'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';

interface GoogleAuthButtonProps {
  onSuccessRedirect?: string;
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({ onSuccessRedirect }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);
  const [isLoading, setIsLoading] = useState(false);

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    const credential = credentialResponse.credential;
    if (!credential) {
      toast.error('Google sign-in did not return a credential.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await authService.googleLogin(credential);
      setSession({
        token: data.token,
        refreshToken: data.refreshToken,
        email: data.email,
        role: data.role,
      });

      toast.success(data.message || 'Signed in with Google');

      const redirectTarget =
        searchParams.get('redirect') ||
        onSuccessRedirect ||
        (data.role === 'ADMIN' || data.role === 'SUPER_ADMIN' ? '/admin' : '/');

      router.push(redirectTarget);
    } catch {
      toast.error('Google authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-4 flex flex-col items-center gap-3">
      <div className="w-full flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-[11px] uppercase tracking-widest text-gray-400">or</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      <div className={isLoading ? 'opacity-50 pointer-events-none' : ''}>
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => toast.error('Google sign-in was cancelled or failed.')}
          useOneTap={false}
        />
      </div>
    </div>
  );
};