"use client";

import React from "react";
import Link from "next/link";

interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterProps {
    brandName?: string;
    year?: number;
    poweredByName?: string;
    poweredByHref?: string;
    socialLinks?: {
      facebook?: string;
      instagram?: string;
      tiktok?: string;
    };
    mainMenuLinks?: FooterLinkItem[];
    supportLinks?: FooterLinkItem[];
  }

const DEFAULT_MAIN_MENU: FooterLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Mens", href: "/store/MEN" },
  { label: "Womens", href: "/store/WOMEN" },
  { label: "Latest Drop", href: "/store/latest" },
  
];

const DEFAULT_SUPPORT_LINKS: FooterLinkItem[] = [
  { label: "Exchange Policy", href: "/exchange-policy" },
  { label: "Shipping Policy", href: "/shipping-policy" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Contact Us", href: "/contact" },
];

export const Footer: React.FC<FooterProps> = ({
    brandName = "RUBY AND RUE",
    year = 2026,
    poweredByName = "Shanaka Minindu",
    poweredByHref = "https://www.instagram.com/shanaka_kariyawasam_/",
    socialLinks = {
      facebook: "https://www.facebook.com/share/1F4ASaeQ1J/?mibextid=wwXIfr",
      instagram: "https://www.instagram.com/ruby_and_rue/",
      tiktok: "https://www.tiktok.com/@ruby_and_rue?_r=1&_t=ZS-9Cb6jgSI8Je",
    },
    mainMenuLinks = DEFAULT_MAIN_MENU,
    supportLinks = DEFAULT_SUPPORT_LINKS,
  }) => {
  

  return (
    <footer className="w-full bg-white text-[#111111] border-t border-black/5 pt-14 pb-10">
      <div className=" mx-auto px-6 sm:px-10">
        {/* Three-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Column 1: PURPOSE */}
          <div className="md:col-span-5 space-y-4">
            <h2 className="text-[13px] font-normal tracking-[0.22em] uppercase text-[#111111]">
              PURPOSE
            </h2>

            <p className="text-[13px] leading-6 text-[#222222]">
              Our mission is to enhance your style with high-quality, affordable
              accessories. We constantly improve our designs and quality, ensuring
              you get the best every day.
            </p>

            <p className="text-[13px] leading-6 text-[#222222]">
              We treat our customers like royalty, providing the best possible
              service and delivering your favorite pieces quickly so you can enjoy
              them sooner.
            </p>

            <p className="text-[13px] leading-6 font-bold text-[#111111]">
              Discover the perfect blend of style, quality, and service with us!
            </p>

            {/* Social Icons */}
            <div className="pt-3 flex items-center gap-4 text-[#111111]">
              {socialLinks.facebook && (
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="hover:opacity-70 transition-opacity"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H6.5v3.2h2.8V22h4.2z" />
                  </svg>
                </a>
              )}

              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="hover:opacity-70 transition-opacity"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-none stroke-current"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              )}

              {socialLinks.tiktok && (
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="hover:opacity-70 transition-opacity"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Column 2: MAIN MENU */}
          <div className="md:col-span-3 md:col-start-7 space-y-4">
            <h2 className="text-[13px] font-normal tracking-[0.22em] uppercase text-[#111111]">
              MAIN MENU
            </h2>

            <ul className="space-y-2.5 text-[13px] text-[#222222]">
              {mainMenuLinks.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-black hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="hover:text-black hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: INFORMATION & SUPPORT */}
          <div className="md:col-span-3 space-y-4">
            <h2 className="text-[13px] font-normal tracking-[0.22em] uppercase text-[#111111]">
              INFORMATION &amp; SUPPORT
            </h2>

            <ul className="space-y-2.5 text-[13px] text-[#222222]">
              {supportLinks.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-black hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="hover:text-black hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Credit */}
        <div className="mt-14 pt-2 text-center space-y-1 text-[12px] text-[#222222]">
        <p>
          &copy; {year} {brandName}
        </p>
          <p>
            Powered by{" "}
            <a
              href={poweredByHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-black transition-colors"
            >
              {poweredByName}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};