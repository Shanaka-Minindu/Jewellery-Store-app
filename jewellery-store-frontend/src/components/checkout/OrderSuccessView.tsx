"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, ShoppingBag, ArrowRight } from "lucide-react";

interface OrderSuccessViewProps {
  orderId: string | number;
}

export const OrderSuccessView: React.FC<OrderSuccessViewProps> = ({ orderId }) => {
  return (
    <div className="min-h-[75vh] bg-gray-50/70 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl bg-white border border-gray-200 shadow-sm p-6 sm:p-10 text-center space-y-6">
        <div className="flex justify-center">
          <img
            src="/logon.png"
            alt="Ruby and Rue Logo"
            className="h-12 w-auto object-contain"
          />
        </div>

        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-9 h-9" />
          </div>
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            Order Confirmed
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Order Placed Successfully
          </h1>
          <p className="text-sm text-gray-600">
            Thank you for your order. We have received your order and begun processing it.
          </p>
        </div>

        <div className="rounded-2xl bg-gray-50 border border-gray-200 px-5 py-4 flex items-center justify-between text-sm">
          <span className="text-gray-500 font-medium">Order ID</span>
          <span className="text-base font-bold text-gray-900">#{orderId}</span>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/store"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold px-6 py-3.5 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 text-sm font-semibold px-6 py-3.5 transition-colors"
          >
            <span>Back to Home</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};