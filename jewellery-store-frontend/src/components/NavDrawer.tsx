'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { LayoutDashboard, Minus, Plus, User, X } from 'lucide-react';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { getSectionCategories, STORE_SECTIONS, StoreSection } from '@/lib/storeSections';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavStore } from '@/store/navStore';

const rowClassName =
  'flex w-full min-h-14 items-center justify-between text-left text-sm tracking-[0.22em] uppercase text-gray-900 hover:text-gray-600 transition-colors cursor-pointer';
const subLinkClassName =
  'flex min-h-11 items-center text-[15px] text-gray-800 hover:text-black hover:underline underline-offset-4';

const DrawerSection: React.FC<{ section: StoreSection }> = ({ section }) => {
  const { categories, categoriesStatus, expandedSections, toggleSection, loadCategories, closeNav } =
    useNavStore();
  const isExpanded = expandedSections.includes(section.key);
  const panelId = `drawer-${section.key}`;
  const Icon = isExpanded ? Minus : Plus;

  return (
    <li className="border-b border-gray-200">
      <button
        type="button"
        onClick={() => toggleSection(section.key)}
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? panelId : undefined}
        className={rowClassName}
      >
        {section.label}
        <Icon className="w-4 h-4 stroke-[1.5]" />
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <ul className="pb-3 pl-3">
              <li>
                <Link
                  href={section.href}
                  onClick={closeNav}
                  className={`${subLinkClassName} font-semibold`}
                >
                  Shop all {section.label.toLowerCase()}
                </Link>
              </li>
              {getSectionCategories(categories, section).map((category) => (
                <li key={category.id}>
                  <Link
                    href={`${section.href}?category=${category.id}`}
                    onClick={closeNav}
                    className={subLinkClassName}
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
              {categoriesStatus === 'loading' && (
                <li role="status" className="flex min-h-11 items-center">
                  <span className="sr-only">Loading categories</span>
                  <span className="h-3 w-32 animate-pulse rounded-full bg-gray-200" />
                </li>
              )}
              {categoriesStatus === 'error' && (
                <li className="flex min-h-11 items-center gap-2 text-sm text-gray-600">
                  Couldn&apos;t load categories.
                  <button
                    type="button"
                    onClick={() => void loadCategories()}
                    className="min-h-11 text-gray-900 underline underline-offset-4 cursor-pointer"
                  >
                    Try again
                  </button>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
};

const DrawerAccountLinks: React.FC = () => {
  const { token, role } = useAuthStore();
  const closeNav = useNavStore((state) => state.closeNav);
  const linkClassName =
    'inline-flex min-h-11 items-center gap-3 text-sm tracking-wide text-gray-900 hover:underline underline-offset-4';

  if (!token || !role) {
    return (
      <div className="flex items-center justify-between">
        <Link href="/sign-in" onClick={closeNav} className={linkClassName}>
          <User className="w-5 h-5 stroke-[1.5]" />
          Sign in
        </Link>
        <Link href="/sign-up" onClick={closeNav} className={linkClassName}>
          Create account
        </Link>
      </div>
    );
  }

  const isAdminUser = role === 'ADMIN' || role === 'SUPER_ADMIN';
  const Icon = isAdminUser ? LayoutDashboard : User;
  return (
    <Link href={isAdminUser ? '/admin' : '/account'} onClick={closeNav} className={linkClassName}>
      <Icon className="w-5 h-5 stroke-[1.5]" />
      {isAdminUser ? 'Dashboard' : 'My account'}
    </Link>
  );
};

// Only rendered while the drawer is open, so usePathname never runs during prerendering
const DrawerBody: React.FC = () => {
  const pathname = usePathname();
  const closeNav = useNavStore((state) => state.closeNav);
  const openedOnRef = useRef(pathname);

  // Covers the browser back button, which changes page without a click in the drawer
  useEffect(() => {
    if (pathname !== openedOnRef.current) closeNav();
  }, [pathname, closeNav]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 py-3 pl-6 pr-3">
        <DrawerTitle className="text-base font-normal tracking-[0.22em] uppercase text-gray-900">
          Menu
        </DrawerTitle>
        <DrawerClose
          aria-label="Close menu"
          className="flex h-11 w-11 items-center justify-center rounded-full text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-6 h-6 stroke-[1.5]" />
        </DrawerClose>
      </div>

      <nav aria-label="Menu" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-2">
        <ul>
          <li className="border-b border-gray-200">
            <Link href="/" onClick={closeNav} className={rowClassName}>
              Home
            </Link>
          </li>
          {STORE_SECTIONS.map((section) => (
            <DrawerSection key={section.key} section={section} />
          ))}
          <li className="border-b border-gray-200">
            <Link href="/store/latest" onClick={closeNav} className={rowClassName}>
              Latest drop
            </Link>
          </li>
          <li>
            <Link href="/store/sale" onClick={closeNav} className={rowClassName}>
              Flash sale
            </Link>
          </li>
        </ul>
      </nav>

      <div className="shrink-0 border-t border-gray-200 px-6 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <DrawerAccountLinks />
      </div>
    </MotionConfig>
  );
};

export const NavDrawer: React.FC = () => {
  const isNavOpen = useNavStore((state) => state.isNavOpen);
  const closeNav = useNavStore((state) => state.closeNav);

  return (
    <Drawer
      swipeDirection="left"
      open={isNavOpen}
      onOpenChange={(open) => {
        if (!open) closeNav();
      }}
    >
      <DrawerContent className="h-dvh bg-white [--drawer-content-width:min(88%,26rem)]! motion-reduce:transition-none">
        <DrawerBody />
      </DrawerContent>
    </Drawer>
  );
};
