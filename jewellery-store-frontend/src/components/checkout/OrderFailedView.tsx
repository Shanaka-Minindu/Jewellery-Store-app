"use client";

import React from "react";
import Link from "next/link";
import { XCircle, RotateCcw, Phone, Mail, MapPin } from "lucide-react";

interface OrderFailedViewProps {
  orderId?: string | number | null;
  retryHref?: string;
}

export const OrderFailedView: React.FC<OrderFailedViewProps> = ({
  orderId,
  retryHref = "/store/check-out",
}) => {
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
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
            <XCircle className="w-9 h-9" />
          </div>
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-full bg-rose-50 border border-rose-200 px-3.5 py-1 text-xs font-semibold text-rose-700">
            Order Unsuccessful
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Order Placement Failed
          </h1>
          <p className="text-sm text-gray-600">
            We could not complete your order or payment. Please try again or reach out to our support team for assistance.
          </p>
        </div>

        {orderId !== undefined && orderId !== null && String(orderId).trim() !== "" && (
          <div className="rounded-2xl bg-gray-50 border border-gray-200 px-5 py-4 flex items-center justify-between text-sm">
            <span className="text-gray-500 font-medium">Order ID</span>
            <span className="text-base font-bold text-gray-900">#{orderId}</span>
          </div>
        )}

        <div className="rounded-2xl bg-amber-50/60 border border-amber-200/80 p-5 text-left space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">
            Contact Support
          </h2>

          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gray-700 shrink-0" />
              <span>Phone: +94 77 076 6428</span>
            </div>

            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gray-700 shrink-0" />
              <span>Email: rubyandrue@gmail.com</span>
            </div>

            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-gray-700 shrink-0" />
              <span>Location: Makola South, Sri Lanka</span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href={retryHref}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold px-6 py-3.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </Link>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 text-sm font-semibold px-6 py-3.5 transition-colors"
          >
            Contact Page
          </Link>
        </div>
      </div>
    </div>
  );
};