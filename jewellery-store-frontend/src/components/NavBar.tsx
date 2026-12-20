"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, ShoppingBag, User } from "lucide-react";

import { useCartStore } from "@/store/useCartStore";
import { useNavSateStore } from "@/store/navStore";
import { useAuthStore } from "@/store/useAuthStore";
import { ProductSearch } from "./ui/navbar/ProductSearch";


const ADMIN_ROLES = new Set(["ADMIN", "SUPER_ADMIN"]);

export const NavBar: React.FC = () => {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const cartCloseTimeoutRef = useRef<number | null>(null);

  const { openNavModal, openWomen, openMen, isWomenOpen, isMenOpen, clearGender } =
    useNavSateStore();
  const { isCartOpen, setIsCartOpen, items } = useCartStore();
  const { token, role, user } = useAuthStore() as {
    token?: string | null;
    role?: string | null;
    user?: { firstName?: string; name?: string; email?: string } | null;
  };

  const totalCartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const isAuthenticated = Boolean(token && role);
  const isAdminUser = Boolean(role && ADMIN_ROLES.has(role));

  const displaySource =
    user?.firstName?.trim() || user?.name?.trim() || user?.email?.trim() || "";
  const userInitial = displaySource ? displaySource.charAt(0).toUpperCase() : "U";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (cartCloseTimeoutRef.current) {
        window.clearTimeout(cartCloseTimeoutRef.current);
      }
    };
  }, []);

  const handleCartHoverEnter = () => {
    if (cartCloseTimeoutRef.current) {
      window.clearTimeout(cartCloseTimeoutRef.current);
      cartCloseTimeoutRef.current = null;
    }
    setIsCartOpen(true);
  };

  const handleCartHoverLeave = () => {
    if (cartCloseTimeoutRef.current) {
      window.clearTimeout(cartCloseTimeoutRef.current);
    }
    cartCloseTimeoutRef.current = window.setTimeout(() => {
      setIsCartOpen(false);
    }, 180);
  };

  return (
    <header
      className={`sticky top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md py-4 shadow-md border-b border-gray-200/80"
          : "bg-white py-4.5 shadow-xs border-b border-gray-200"
      }`}
    >
      <div className="max-w-7xl mx-auto min-h-12 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 relative">
        {/* Left Section: Menu Toggle & Navigation Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            onClick={() => openNavModal()}
            onMouseEnter={() => openNavModal()}
            className="text-gray-900 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer p-2"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5 stroke-[2]" />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-gray-900">
            <Link
              href="/"
              onClick={() => clearGender()}
              className={`relative py-1.5 transition-colors font-medium tracking-[0.22em] uppercase hover:text-black ${
                !(isMenOpen || isWomenOpen) && pathname === "/"
                  ? "text-black"
                  : "text-gray-700"
              }`}
            >
              Home
              {!(isMenOpen || isWomenOpen) && pathname === "/" && (
                <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-black rounded-full" />
              )}
            </Link>

            <button
              type="button"
              onClick={() => openMen()}
              onMouseEnter={() => openMen()}
              className={`relative py-1.5 transition-colors hover:text-black font-medium tracking-[0.22em] uppercase cursor-pointer ${
                isMenOpen ? "text-black" : "text-gray-700"
              }`}
            >
              Men
              {isMenOpen && (
                <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-black rounded-full" />
              )}
            </button>

            <button
              type="button"
              onClick={() => openWomen()}
              onMouseEnter={() => openWomen()}
              className={`relative py-1.5 transition-colors hover:text-black font-medium tracking-[0.22em] uppercase cursor-pointer ${
                isWomenOpen ? "text-black" : "text-gray-700"
              }`}
            >
              Women
              {isWomenOpen && (
                <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-black rounded-full" />
              )}
            </button>
          </nav>
        </div>

        {/* Center Section: Logo */}
        <div className="hidden sm:block absolute left-1/2 -translate-x-1/2">
          <Link href="/" onClick={() => clearGender()} className="block">
            <div className="relative h-10 w-40 lg:h-11 lg:w-48">
              <Image
                src="/logon.png"
                alt="Ruby and Rue Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
          </Link>
        </div>

        {/* Right Section: Expandable Search, Account / Dashboard, Cart */}
        <div className="flex items-center gap-3 sm:gap-4 text-gray-900">
          <ProductSearch />

          {!isAuthenticated ? (
            <Link
              href="/sign-in"
              className="w-10 h-10 rounded-full border border-gray-200 hover:border-gray-400 hover:bg-gray-50 flex items-center justify-center transition-colors"
              aria-label="Account Login"
            >
              <User className="w-5 h-5 stroke-[1.85]" />
            </Link>
          ) : isAdminUser ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 hover:bg-black text-white text-xs font-bold px-4 py-2.5 shadow-2xs transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/account"
              aria-label="User Account"
              title={displaySource || "Account"}
              className="w-10 h-10 rounded-full bg-gray-900 hover:bg-black text-white text-sm font-bold flex items-center justify-center shadow-2xs transition-colors shrink-0"
            >
              {userInitial}
            </Link>
          )}

          {/* Cart Hover Zone */}
          <div
            onMouseEnter={() => setIsCartOpen(true)}
            className="relative flex items-center"
          >
            <button
              type="button"
              onClick={() => setIsCartOpen(!isCartOpen)}
              className="relative w-10 h-10 rounded-full border border-gray-200 hover:border-gray-400 hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.85]" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gray-950 text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center tabular-nums">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};