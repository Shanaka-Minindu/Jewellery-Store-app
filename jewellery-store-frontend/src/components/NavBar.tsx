"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, ShoppingBag, User } from "lucide-react";

import { getActiveSection, STORE_SECTIONS } from "@/lib/storeSections";
import { useCartStore } from "@/store/useCartStore";
import { useNavStore } from "@/store/navStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ProductSearch } from "./ui/navbar/ProductSearch";
import { SectionMenu } from "./ui/navbar/SectionMenu";

const iconButtonClassName =
  "relative w-10 h-10 shrink-0 rounded-full border border-gray-200 hover:border-gray-400 hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer";

export const NavBar: React.FC = () => {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);

  const isNavOpen = useNavStore((state) => state.isNavOpen);
  const openNav = useNavStore((state) => state.openNav);
  const loadCategories = useNavStore((state) => state.loadCategories);
  const { setIsCartOpen, items } = useCartStore();
  const { token, role, email } = useAuthStore();

  const totalCartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const activeSection = getActiveSection(pathname);

  const isAuthenticated = Boolean(token && role);
  const isAdminUser = role === "ADMIN" || role === "SUPER_ADMIN";

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      // Only colours change on scroll. A height change would move the page and flip isScrolled back and forth.
      className={`sticky top-0 left-0 right-0 z-40 border-b py-2.5 lg:py-4.5 transition-[background-color,border-color,box-shadow] duration-300 hover:bg-white has-[:focus-visible]:bg-white ${
        isScrolled
          ? "bg-white/65 backdrop-blur-md shadow-md border-gray-200/60"
          : "bg-white shadow-xs border-gray-200"
      }`}
    >
      <div className="max-w-7xl mx-auto min-h-12 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 relative">
        {/* Left Section: Menu Toggle & Navigation Links */}
        <div className="flex items-center gap-1 md:gap-4 lg:gap-8">
          <button
            type="button"
            onClick={() => openNav(activeSection ? [activeSection] : [])}
            className="-ml-2 w-11 h-11 shrink-0 flex items-center justify-center text-gray-900 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            aria-expanded={isNavOpen}
          >
            <Menu className="w-5 h-5 stroke-[2]" />
          </button>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-4 lg:gap-7 text-xs lg:text-sm">
              <li>
                <Link
                  href="/"
                  aria-current={pathname === "/" ? "page" : undefined}
                  className={`relative block py-1.5 transition-colors font-medium tracking-[0.22em] uppercase hover:text-black ${
                    pathname === "/" ? "text-black" : "text-gray-700"
                  }`}
                >
                  Home
                  {pathname === "/" && (
                    <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-black rounded-full" />
                  )}
                </Link>
              </li>
              {STORE_SECTIONS.map((section) => (
                <SectionMenu
                  key={section.key}
                  section={section}
                  isActive={activeSection === section.key}
                />
              ))}
            </ul>
          </nav>

          {/* Logo: beside the menu button on phones, centred from sm up */}
          <Link
            href="/"
            className="block sm:absolute sm:left-1/2 sm:-translate-x-1/2"
          >
            <div className="relative h-8 w-24 min-[360px]:w-28 sm:h-10 sm:w-36 lg:h-11 lg:w-48">
              <Image
                src="/logon.png"
                alt="Ruby and Rue home"
                fill
                sizes="(min-width: 1024px) 192px, 144px"
                className="object-contain"
                priority
              />
            </div>
          </Link>
        </div>

        {/* Right Section: Expandable Search, Account / Dashboard, Cart */}
        <div className="flex items-center gap-2 sm:gap-4 text-gray-900">
          <ProductSearch />

          {!isAuthenticated ? (
            <Link href="/sign-in" className={iconButtonClassName} aria-label="Sign in">
              <User className="w-5 h-5 stroke-[1.85]" />
            </Link>
          ) : isAdminUser ? (
            <Link
              href="/admin"
              aria-label="Dashboard"
              className="h-10 w-10 lg:w-auto lg:px-4 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-gray-900 hover:bg-black text-white text-xs font-bold shadow-2xs transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden lg:inline">Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/account"
              aria-label="My account"
              title={email ?? "My account"}
              className="w-10 h-10 rounded-full bg-gray-900 hover:bg-black text-white text-sm font-bold flex items-center justify-center shadow-2xs transition-colors shrink-0"
            >
              {email ? email.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className={iconButtonClassName}
            aria-haspopup="dialog"
            aria-label={`Shopping bag, ${totalCartCount} ${totalCartCount === 1 ? "item" : "items"}`}
          >
            <ShoppingBag className="w-5 h-5 stroke-[1.85]" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-gray-950 text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
                {totalCartCount > 99 ? "99+" : totalCartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
