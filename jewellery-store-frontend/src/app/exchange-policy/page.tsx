import React from "react";
import Link from "next/link";

export default function ExchangePolicyPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 px-4 py-14 sm:py-20">
      <div className="max-w-2xl mx-auto space-y-8 text-sm leading-relaxed">
        <header className="text-center space-y-2 pb-2">
          <h1 className="text-2xl sm:text-3xl font-normal tracking-[0.18em] uppercase text-gray-900">
            EXCHANGE POLICY
          </h1>
        </header>

        <section className="space-y-6">
          <p className="text-gray-700">
            At <strong className="font-semibold text-gray-900">Ruby & Rue</strong>, your
            satisfaction is our priority. We offer a{" "}
            <strong className="font-semibold text-gray-900">
              7-Day Hassle-Free Exchange
            </strong>{" "}
            to ensure a smooth shopping experience.
          </p>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              7-DAY HASSLE-FREE EXCHANGE
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>
                Exchange requests must be made{" "}
                <strong className="font-semibold text-gray-900">
                  within 7 days of delivery
                </strong>
              </li>
              <li>
                We do{" "}
                <strong className="font-semibold text-gray-900">
                  not offer refunds
                </strong>
                , but we&apos;re always happy to assist with an exchange
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              HOW TO REQUEST AN EXCHANGE
            </h2>
            <p className="text-gray-700">To initiate an exchange via courier, please:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>
                Email us within{" "}
                <strong className="font-semibold text-gray-900">
                  7 days of receiving the item
                </strong>{" "}
                at{" "}
                <a
                  href="mailto:support@rubyandrue.com"
                  className="underline underline-offset-4 text-gray-900 hover:text-gray-600"
                >
                  support@rubyandrue.com
                </a>
              </li>
              <li>
                Include your{" "}
                <strong className="font-semibold text-gray-900">order number</strong>{" "}
                and{" "}
                <strong className="font-semibold text-gray-900">
                  reason for exchange
                </strong>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              COURIER &amp; PRODUCT CONDITION
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li>
                If the exchange is due to a{" "}
                <strong className="font-semibold text-gray-900">
                  manufacturing defect, damage, or incorrect item
                </strong>
                , Meynora will cover the return shipping cost
              </li>
              <li>
                For all other exchange reasons (size, design preference, change of
                mind),{" "}
                <strong className="font-semibold text-gray-900">
                  the customer is responsible for return shipping
                </strong>
              </li>
              <li>
                Items must be returned in{" "}
                <strong className="font-semibold text-gray-900">
                  unused, unworn condition with original packaging
                </strong>
              </li>
              <li>
                Personalized or custom-engraved / custom-message items are not
                eligible for exchange unless damaged or defective upon arrival
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
              DAMAGED, MISSING, OR INCORRECT ITEMS
            </h2>
            <p className="text-gray-700">
              If you receive a damaged item, missing product, or incorrect order,
              please contact{" "}
              <a
                href="mailto:support@rubyandrue.com"
                className="underline underline-offset-4 text-gray-900 hover:text-gray-600"
              >
                support@rubyandrue.com
              </a>{" "}
              within{" "}
              <strong className="font-semibold text-gray-900">7 days</strong>, and
              we will resolve the issue promptly at no extra cost.
            </p>
          </div>
        </section>

        <footer className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          <Link href="/" className="underline underline-offset-4 hover:text-gray-900">
            Back to store
          </Link>
          <div className="flex flex-wrap items-center gap-4">
            
            <Link
              href="/shipping-policy"
              className="underline underline-offset-4 hover:text-gray-900"
            >
              Shipping Policy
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