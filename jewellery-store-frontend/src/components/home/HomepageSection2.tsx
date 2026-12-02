'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

interface VideoCardItem {
  label: string;
  href: string;
  videoSrc: string;
  ariaLabel: string;
}

const CARDS: VideoCardItem[] = [
  {
    label: 'Men',
    href: '/store/MEN',
    videoSrc: 'videos/boy_video.mp4',
    ariaLabel: 'Explore Men jewellery collection',
  },
  {
    label: 'Women',
    href: '/store/WOMEN',
    videoSrc: 'videos/girl_video.mp4',
    ariaLabel: 'Explore Women jewellery collection',
  },
];

export const HomepageSection2: React.FC = () => {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [shouldLoadVideos, setShouldLoadVideos] = useState(false);

  // Defer video loading until section approaches viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideos(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Trigger muted autoplay once video sources attach
  useEffect(() => {
    if (!shouldLoadVideos) return;
    videoRefs.current.forEach((vid) => {
      vid?.play().catch(() => {
        // Autoplay fallback if blocked by browser policy
      });
    });
  }, [shouldLoadVideos]);

  return (
    <section
      ref={sectionRef}
      aria-label="Shop by gender"
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 z-20"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7">
        {CARDS.map((card, idx) => (
          <button
            key={card.href}
            type="button"
            onClick={() => router.push(card.href)}
            aria-label={card.ariaLabel}
            className="group relative w-full aspect-[4/3] sm:aspect-square max-h-[520px] rounded-[28px] overflow-hidden bg-neutral-900 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            {/* Looping Muted Video from /public */}
            <video
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              autoPlay
              loop
              muted
              playsInline
              preload={shouldLoadVideos ? 'auto' : 'none'}
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 pointer-events-none"
            >
              {shouldLoadVideos && <source src={card.videoSrc} type="video/mp4" />}
            </video>

            {/* Subtle dark scrim for crisp white label legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors duration-300 pointer-events-none"
            />

            {/* Centered Label */}
            <span className="relative z-10 flex items-center justify-center w-full h-full text-white text-2xl sm:text-3xl font-bold tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-105">
              {card.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};