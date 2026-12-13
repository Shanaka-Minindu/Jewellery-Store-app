import React from "react";
import Link from "next/link";

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 px-4 py-14 sm:py-20">
      <div className="max-w-2xl mx-auto space-y-8 text-sm leading-relaxed">
        <header className="text-center space-y-2 pb-2">
          <h1 className="text-2xl sm:text-3xl font-normal tracking-[0.18em] uppercase text-gray-900">
            TERMS OF SERVICE
          </h1>
        </header>

        <section className="space-y-4 text-gray-700">
          <p>
            Welcome to <strong className="font-semibold text-gray-900">Ruby & Rue</strong>.
            These Terms of Service govern your access to and use of our website and any
            purchases made through our platform. By visiting our site or placing an
            order, you agree to be bound by the terms outlined below. Please read them
            carefully before using our services.
          </p>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            USE OF THE WEBSITE
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>
              You are responsible for maintaining the confidentiality of your account
              information, including your username and password.
            </li>
            <li>
              All activities carried out under your account are your responsibility.
            </li>
            <li>
              Please ensure your login details are kept secure and are not shared with
              any third party.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            ORDERS, SHIPPING &amp; DELIVERY
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>
              Orders will be delivered only to the shipping address provided at checkout.
            </li>
            <li>
              Customers are responsible for ensuring that all contact details, including
              phone number and delivery address, are accurate.
            </li>
            <li>
              Standard delivery time is{" "}
              <strong className="font-semibold text-gray-900">3–5 business days</strong>{" "}
              from the date of order placement.
            </li>
            <li>
              While we strive to dispatch orders on time, delivery timelines may be
              affected by public holidays, courier delays, or factors beyond our control.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            CUSTOMIZATION &amp; PERSONALIZED ORDERS
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>
              When submitting custom text or images for personalization, you confirm that
              you hold the rights to use the uploaded content and that it does not
              infringe upon any third-party intellectual property or applicable laws.
            </li>
            <li>
              Please review all custom messages and uploaded files carefully before
              placing your order, as personalized items are produced to your exact
              specifications.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            IMAGE &amp; CONTENT RIGHTS
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>
              All images, designs, and visual content displayed on{" "}
              <strong className="font-semibold text-gray-900">rubeandrue.com</strong> are
              the exclusive property of{" "}
              <strong className="font-semibold text-gray-900">Ruby & Rue</strong>.
            </li>
            <li>
              Unauthorized use, reproduction, copying, or distribution of any website
              content without prior written permission is strictly prohibited.
            </li>
          </ul>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            CHANGES TO THESE TERMS
          </h2>
          <p className="text-gray-700">
            Meynora reserves the right to update or modify these Terms of Service at any
            time. Continued use of the website constitutes acceptance of the revised
            terms.
          </p>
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
            
            <Link href="/contact" className="underline underline-offset-4 hover:text-gray-900">
            Contact Us
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}