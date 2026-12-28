'use client';

import { useNavStore } from '@/store/navStore';
import React, { useEffect, useRef, useState } from 'react';
import { HomepageSection2 } from './home/HomepageSection2';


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


  const openNav = useNavStore((state) => state.openNav);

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
    openNav(['men', 'women']);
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
        className="absolute inset-0 to-transparent pointer-events-none"
      />

      {/* Left-aligned Editorial Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 py-24">
        <div className="max-w-2xl space-y-5">
          <div className="space-y-1 text-[10px] sm:text-xs font-medium tracking-[0.50em] text-[f5f0e6] uppercase text-shadow-lg text-shadow-black/40">
            <p>ELEVATE YOUR STYLE WITH JEWELLERY</p>
            <p>FIT FOR YOUR UNIQUE TASTE</p>
          </div>

          <h1 className="text-6xl sm:text-8xl lg:text-[100px] font-serif font-normal leading-none  text-[#f5f0e6] uppercase text-shadow-lg text-shadow-black/40">
            Ruby & Rue
          </h1>

          <p className=" sm:text-xl font-serif leading-relaxed text-[#f5f0e6] max-w-6xl text-shadow-lg text-shadow-black/40">
            Elevate Your Look With Real Elegant High Quality Jewellery
            <br />
            Picked Carefully For Your Unique Taste To Take Your Outfit To The Next Level.
            <br />
            Shop From The Beautiful Ruby and Rue Collection.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleViewCollection}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full  bg-black hover:bg-gray-500  text-white text-[11px] font-semibold tracking-[0.18em] uppercase transition-all cursor-pointer shadow-sm"
            >
              <span>VIEW OUR COLLECTION</span>
              <span aria-hidden="true" className="text-xs leading-none">
                •
              </span>
            </button>
          </div>
          <div className="hidden sm:block">
          <HomepageSection2/>
          </div>
          
        </div>
      </div>
    </section>
  );
};