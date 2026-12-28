'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getSectionCategories, StoreSection } from '@/lib/storeSections';
import { useNavStore } from '@/store/navStore';

interface SectionMenuProps {
  section: StoreSection;
  isActive: boolean;
}

// Short delays ignore a mouse that is only passing over the bar
const OPEN_DELAY_MS = 100;
const CLOSE_DELAY_MS = 150;

const itemClassName =
  'block rounded-xl px-4 py-2.5 text-sm text-gray-900 hover:bg-gray-100 focus-visible:bg-gray-100 outline-none transition-colors';

export const SectionMenu: React.FC<SectionMenuProps> = ({ section, isActive }) => {
  const categories = useNavStore((state) => state.categories);
  const [isOpen, setIsOpen] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const panelId = `nav-${section.key}-menu`;

  const setOpenNow = (open: boolean) => {
    window.clearTimeout(timerRef.current);
    setIsOpen(open);
  };
  const setOpenAfter = (open: boolean, delay: number) => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsOpen(open), delay);
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const sectionCategories = getSectionCategories(categories, section);
  const isPanelVisible = isOpen && sectionCategories.length > 0;

  return (
    <li
      className="relative"
      // Touch goes straight to the store page, so only a real mouse opens the menu
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpenAfter(true, OPEN_DELAY_MS)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpenAfter(false, CLOSE_DELAY_MS)}
      onFocus={(e) => e.target.matches(':focus-visible') && setOpenNow(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpenNow(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && isPanelVisible) {
          linkRef.current?.focus();
          setOpenNow(false);
        }
      }}
    >
      <Link
        ref={linkRef}
        href={section.href}
        onClick={() => setOpenNow(false)}
        aria-current={isActive ? 'page' : undefined}
        aria-expanded={isPanelVisible}
        aria-controls={isPanelVisible ? panelId : undefined}
        className={`relative block py-1.5 font-medium tracking-[0.22em] uppercase transition-colors hover:text-black ${
          isActive || isPanelVisible ? 'text-black' : 'text-gray-700'
        }`}
      >
        {section.label}
        {isActive && (
          <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-black rounded-full" />
        )}
      </Link>

      {isPanelVisible && (
        // The top padding keeps the menu open while the mouse moves down to it
        <div id={panelId} className="absolute left-0 top-full -ml-4 pt-7">
          <ul className="w-60 max-h-[70vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
            <li>
              <Link
                href={section.href}
                onClick={() => setOpenNow(false)}
                className={`${itemClassName} font-semibold`}
              >
                Shop all {section.label.toLowerCase()}
              </Link>
            </li>
            {sectionCategories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`${section.href}?category=${category.id}`}
                  onClick={() => setOpenNow(false)}
                  className={itemClassName}
                >
                  {category.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
};
