'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { OrderCheckout } from '@/components/checkout/OrderCheckout';
import { useAuthStore } from '@/store/useAuthStore';
import apiClient from '@/lib/axios';

export default function CheckOutPage() {
  const { token, email, hasHydrated } = useAuthStore();
  const isAuthenticated = Boolean(hasHydrated && token);

  const handleValidateDiscount = async (code: string) => {
    try {
      const response = await apiClient.get<{
        percentage?: number;
        expDate?: string;
        valid?: boolean;
      }>(`/getdiscount/${encodeURIComponent(code)}`);

      const data = response.data;
      if (!data || data.valid === false || Number(data.percentage ?? 0) <= 0) {
        return { percentage: 0, expDate: '', valid: false };
      }

      return {
        percentage: Number(data.percentage),
        expDate: data.expDate ?? '',
        valid: true,
      };
    } catch {
      // Never surface raw 403/404/network status text to the user for invalid codes
      return { percentage: 0, expDate: '', valid: false };
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-10 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-serif tracking-wide text-gray-900">
          <img
            src="/logon.png"
            alt="Ruby and Rue Logo"
            className="h-7 w-auto object-contain"
          />
          </Link>
          <Link href="/" aria-label="Store" className="text-gray-800 hover:text-black">
            <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
          </Link>
        </div>
      </header>

      <OrderCheckout
        isAuthenticated={isAuthenticated}
        userEmail={email ?? undefined}
        onValidateDiscount={handleValidateDiscount}
      />
    </main>
  );
}