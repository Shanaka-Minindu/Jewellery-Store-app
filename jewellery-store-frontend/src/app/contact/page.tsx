import React from "react";
import Link from "next/link";
import { MessageCircle, Phone, Mail, MapPin } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900 px-4 py-14 sm:py-20">
      <div className="max-w-2xl mx-auto space-y-8 text-sm leading-relaxed">
        <header className="text-center space-y-2 pb-2">
          <h1 className="text-2xl sm:text-3xl font-normal tracking-[0.18em] uppercase text-gray-900">
            CONTACT INFORMATION
          </h1>
        </header>

        <section className="text-gray-700">
          <p>
            We&apos;re here to help. If you have questions about your order, need
            product assistance, or want more information about{" "}
            <strong className="font-semibold text-gray-900">Ruby & Rue</strong>, feel
            free to reach out to us directly.
          </p>
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-5">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            GET IN TOUCH
          </h2>

          <div className="space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-gray-900">
                <MessageCircle className="w-4 h-4 text-gray-800 shrink-0" />
                <span>WhatsApp</span>
              </div>
              <p className="text-gray-700">
                Chat with us on WhatsApp for quick support
              </p>
              <a
                href="https://wa.me/94766554967"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-semibold text-gray-900 hover:underline underline-offset-4"
              >
                076 655 4967
              </a>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-gray-900">
                <Phone className="w-4 h-4 text-gray-800 shrink-0" />
                <span>Call Us</span>
              </div>
              <p className="text-gray-700">
                Speak directly with our customer support team
              </p>
              <a
                href="tel:+94767203617"
                className="inline-block font-semibold text-gray-900 hover:underline underline-offset-4"
              >
                076 655 4967
              </a>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-gray-900">
                <Mail className="w-4 h-4 text-gray-800 shrink-0" />
                <span>Email</span>
              </div>
              <a
                href="mailto:support@rubyandrue.com"
                className="inline-block underline underline-offset-4 text-gray-900 hover:text-gray-600"
              >
                support@rubyandrue.com
              </a>
            </div>
          </div>
        </section>

        <hr className="border-gray-300" />

        

        <section className="space-y-2.5">
          <h2 className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-gray-900">
            CUSTOMER SUPPORT HOURS
          </h2>
          <div className="text-gray-700 space-y-0.5">
            <p>Monday &mdash; Saturday</p>
            <p>9:00 AM &mdash; 6:00 PM</p>
          </div>
          <p className="text-gray-700 pt-1">
            Closed on Sundays &amp; Public Holidays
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
            <Link href="/terms" className="underline underline-offset-4 hover:text-gray-900">
              Terms and policies
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}