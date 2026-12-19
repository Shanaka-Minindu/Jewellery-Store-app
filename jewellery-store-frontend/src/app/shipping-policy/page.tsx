import React from "react";
import Link from "next/link";

export default function ShippingPolicyPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 px-4 py-14 sm:py-20">
      <div className="max-w-2xl mx-auto space-y-8 text-sm leading-relaxed">
        <header className="text-center space-y-2 pb-2">
          <h1 className="text-2xl sm:text-3xl font-normal tracking-[0.18em] uppercase text-gray-900">
            SHIPPING POLICY
          </h1>
        </header>

        <section className="space-y-6">
          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              SHIPPING POLICY
            </h2>
            <p className="text-gray-700">
              At <strong className="font-semibold text-gray-900">Ruby and Rue</strong>, we aim to
              deliver your order as quickly and securely as possible.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              ORDER PROCESSING
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>
                Orders are processed within{" "}
                <strong className="font-semibold text-gray-900">1 business day</strong>.
              </li>
              <li>
                Orders placed on weekends or public holidays will be processed on the{" "}
                <strong className="font-semibold text-gray-900">next business day</strong>.
              </li>
              <li>
                Once your order has been dispatched, you will receive a confirmation via{" "}
                <strong className="font-semibold text-gray-900">SMS or email</strong>.
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              SHIPPING RATES
            </h2>
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-700">
                <span>Order Shipping Fee</span>
                <span>Rate</span>
              </div>
              <div className="divide-y divide-gray-100 text-gray-700">
                <div className="flex items-center justify-between px-4 py-2.5">
                  <span>Orders up to Rs 2,899</span>
                  <span className="font-semibold text-gray-900">LKR 299</span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5">
                  <span>Orders above Rs 2,899 (or 2+ items)</span>
                  <span className="font-semibold text-gray-900">FREE</span>
                </div>
              </div>
            </div>
            <p className="text-gray-700">
              Free shipping is automatically applied at checkout—no promo code required.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              DELIVERY TIME
            </h2>
            <p className="text-gray-700">
              We deliver <strong className="font-semibold text-gray-900">island-wide across Sri Lanka</strong>.
            </p>
            <p className="text-gray-700">
              Estimated delivery time:{" "}
              <strong className="font-semibold text-gray-900">3–5 business days</strong> from
              the date your order is placed.
            </p>
            <p className="text-gray-700">
              Please note that deliveries may take slightly longer during public holidays,
              promotional periods, or due to unforeseen courier delays.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              ORDER TRACKING
            </h2>
            <p className="text-gray-700">
              Once your order has been shipped, you will receive your tracking details via{" "}
              <strong className="font-semibold text-gray-900">SMS or email</strong>.
            </p>
            <p className="text-gray-700">
              If you do not receive your tracking information within{" "}
              <strong className="font-semibold text-gray-900">2 business days</strong>, please
              contact our support team.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              INCORRECT SHIPPING DETAILS
            </h2>
            <p className="text-gray-700">
              Please ensure that your shipping address and contact number are accurate before
              placing your order. We are not responsible for delays or failed deliveries caused
              by incorrect information provided by the customer.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              DAMAGED OR MISSING ORDERS
            </h2>
            <p className="text-gray-700">
              If your order arrives damaged or if any item is missing, please contact us within{" "}
              <strong className="font-semibold text-gray-900">48 hours</strong> of receiving
              your parcel so we can assist you promptly.
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              CONTACT US
            </h2>
            <p className="text-gray-700">
              If you have any questions regarding shipping or your order, please contact us:
            </p>
            <ul className="space-y-1.5 text-gray-700">
              <li>
                Email:{" "}
                <a
                  href="mailto:rubyandrue@gmail.com"
                  className="underline underline-offset-4 text-gray-900 hover:text-gray-600"
                >
                  rubyandrue@gmail.com
                </a>
              </li>
              <li>
                Phone / WhatsApp:{" "}
                <a
                  href="tel:+94770766428"
                  className="underline underline-offset-4 text-gray-900 hover:text-gray-600"
                >
                  +94 77 076 6428
                </a>
              </li>
            </ul>
            <p className="pt-2 text-gray-700">
              Thank you for shopping with{" "}
              <strong className="font-semibold text-gray-900">Ruby & Rue</strong>.
            </p>
          </div>
        </section>

        <footer className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <Link href="/" className="underline underline-offset-4 hover:text-gray-900">
            Back to store
          </Link>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/exchange-policy"
              className="underline underline-offset-4 hover:text-gray-900"
            >
              Exchange Policy
            </Link>
            
            <Link
              href="/privacy-policy"
              className="underline underline-offset-4 hover:text-gray-900"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="underline underline-offset-4 hover:text-gray-900">
              Terms and policies
            </Link>
            <Link href="/contact" className="underline underline-offset-4 hover:text-gray-900">
            Contact Us
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}