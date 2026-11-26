'use client';

import { useNavSateStore } from '@/store/navStore';
import React, { useEffect, useRef, useState } from 'react';


interface HeroVideoSectionProps {
  videoSrc?: string;
  posterSrc?: string;
  defaultCollection?: 'women' | 'men';
}

export const HeroVideoSection: React.FC<HeroVideoSectionProps> = ({
  videoSrc = '/videos/hero-jewellery.mp4',
  posterSrc = '/images/hero-poster.jpg',
  defaultCollection = 'women',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);


  const {openAll} = useNavSateStore();

  // Defer heavy video byte loading until hero is near/in viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Ensure autoplay starts smoothly once source is attached
  useEffect(() => {
    if (!shouldLoadVideo || !videoRef.current) return;
    videoRef.current.play().catch(() => {
      // Browser autoplay policy fallback if needed
    });
  }, [shouldLoadVideo]);

  const handleViewCollection = () => {
    openAll()
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[85vh] sm:min-h-screen flex items-center overflow-hidden bg-black text-white"
    >
      {/* Poster image renders immediately for fast first paint (LCP) */}
      {posterSrc && (
        <img
          src={posterSrc}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />
      )}

      {/* Background Video stored in /public */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload={shouldLoadVideo ? 'auto' : 'none'}
        poster={posterSrc}
        aria-label="Jewellery collection showcase video"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
      >
        {shouldLoadVideo && <source src={videoSrc} type="video/mp4" />}
      </video>

      {/* Subtle gradient overlay for crisp text contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent pointer-events-none"
      />

      {/* Left-aligned Editorial Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 py-24">
        <div className="max-w-2xl space-y-5">
          <div className="space-y-1 text-[10px] sm:text-xs font-medium tracking-[0.50em] text-amber-300 uppercase">
            <p>ELEVATE YOUR STYLE WITH JEWELLERY</p>
            <p>FIT FOR YOUR UNIQUE TASTE</p>
          </div>

          <h1 className="text-6xl sm:text-8xl lg:text-[100px] font-serif font-normal leading-none text-white uppercase">
            Meynora .
          </h1>

          <p className=" sm:text-lg font-serif leading-relaxed text-gray-200 max-w-6xl">
            Elevate Your Look With Real Elegant High Quality Jewellery
            <br />
            Picked Carefully For Your Unique Taste To Take Your Outfit To The Next Level.
            <br />
            Shop From The Beautiful Meynora Collection.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleViewCollection}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white hover:bg-gray-100 text-black text-[11px] font-semibold tracking-[0.18em] uppercase transition-all cursor-pointer shadow-sm"
            >
              <span>VIEW OUR COLLECTION</span>
              <span aria-hidden="true" className="text-xs leading-none">
                •
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};