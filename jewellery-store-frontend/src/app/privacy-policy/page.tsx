import React from "react";
import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 px-4 py-14 sm:py-20">
      <div className="max-w-2xl mx-auto space-y-8 text-sm leading-relaxed">
        <header className="text-center space-y-2 pb-2">
          <h1 className="text-2xl sm:text-3xl font-normal tracking-[0.18em] uppercase text-gray-900">
            PRIVACY POLICY
          </h1>
        </header>

        <section className="space-y-4 text-gray-700">
          <p>
            At <strong className="font-semibold text-gray-900">Ruby & Rue</strong>, we are
            committed to protecting your privacy and ensuring the security of your
            personal information. This Privacy Policy explains how we collect, use, and
            safeguard your data when you visit or make a purchase from our website.
          </p>
          <p>
            By accessing or using our website, you agree to the practices outlined in this
            policy.
          </p>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-5">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            INFORMATION WE COLLECT
          </h2>
          <p className="text-gray-700">We may collect the following types of information:</p>

          <div className="space-y-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-gray-900">
              PERSONAL INFORMATION
            </h3>
            <p className="text-gray-700">
              This includes your name, email address, phone number, shipping and billing
              addresses, order personalization messages or uploaded images, and other
              details you provide during account registration, checkout, or customer
              support interactions.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-gray-900">
              PAYMENT &amp; BILLING INFORMATION
            </h3>
            <p className="text-gray-700">
              Payment details are securely processed through trusted third-party payment
              providers.{" "}
              <strong className="font-semibold text-gray-900">
              Ruby & Rue does not store or have direct access to your credit or debit card
                information.
              </strong>
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-gray-900">
              BROWSING &amp; DEVICE INFORMATION
            </h3>
            <p className="text-gray-700">
              We may collect technical data such as your IP address, browser type, device
              information, and browsing behavior through cookies and similar technologies
              to improve your experience on our website.
            </p>
          </div>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            HOW WE USE YOUR INFORMATION
          </h2>
          <p className="text-gray-700">We use your information to:</p>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>Process, personalize, confirm, and deliver your orders</li>
            <li>Communicate with you regarding purchases, updates, or customer support</li>
            <li>Personalize your shopping experience and recommend relevant products</li>
            <li>Improve our website, services, and customer experience</li>
            <li>Detect, prevent, and address fraud or unauthorized activity</li>
          </ul>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-5">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            INFORMATION SHARING
          </h2>
          <p className="text-gray-700">
            Your privacy matters to us. We do{" "}
            <strong className="font-semibold text-gray-900">not</strong> sell or rent your
            personal information.
          </p>
          <p className="text-gray-700">
            We may share your information only in the following situations:
          </p>

          <div className="space-y-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-gray-900">
              TRUSTED SERVICE PROVIDERS
            </h3>
            <p className="text-gray-700">
              We may share necessary data with third-party service providers such as
              payment gateways, delivery partners, and cloud/technology providers who help
              us operate our business. These partners are obligated to keep your
              information secure and confidential.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-gray-900">
              LEGAL REQUIREMENTS
            </h3>
            <p className="text-gray-700">
              We may disclose your information if required to do so by law, regulation, or
              legal process.
            </p>
          </div>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            COOKIES &amp; TRACKING TECHNOLOGIES
          </h2>
          <p className="text-gray-700">We use cookies and similar technologies to:</p>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            <li>Enhance website functionality and performance</li>
            <li>Analyze website traffic and user behavior</li>
            <li>Remember your preferences and cart items for a better shopping experience</li>
          </ul>
          <p className="text-gray-700 pt-1">
            You can manage or disable cookies through your browser settings. Please note
            that disabling cookies may affect certain features of the website.
          </p>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            DATA SECURITY
          </h2>
          <p className="text-gray-700">
            We take reasonable and industry-standard measures to protect your personal
            information from unauthorized access, misuse, or disclosure. However, no online
            platform or method of data transmission is completely secure, and we cannot
            guarantee absolute security.
          </p>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            YOUR RIGHTS &amp; CONTACT US
          </h2>
          <p className="text-gray-700">
            You may request access to, correction of, or deletion of your personal
            information at any time by contacting us at{" "}
            <a
              href="mailto:support@rubyandrue.com"
              className="underline underline-offset-4 text-gray-900 hover:text-gray-600"
            >
              support@rubyandrue.com
            </a>
            .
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