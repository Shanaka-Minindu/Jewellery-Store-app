"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { CarouselItem } from "@/types/carousel";
import { carouselService } from "@/services/carouselService";
import {
  getCarouselAlignClasses,
  getCarouselFontClass,
  getSubHeadingSizeClass,
  getTitleSizeClass,
  getTopTextSizeClass,
} from "@/lib/carouselStyles";

interface HeroCarouselProps {
  initialItems?: CarouselItem[];
  autoPlayIntervalMs?: number;
}

function isExternalUrl(path: string): boolean {
  return path.startsWith("http://") || path.startsWith("https://");
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  initialItems = [],
  autoPlayIntervalMs = 6000,
}) => {
  const [items, setItems] = useState<CarouselItem[]>(initialItems);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    if (initialItems.length > 0) {
      setItems(initialItems);
      return;
    }

    let mounted = true;
    carouselService
      .getPublicCarouselItems()
      .then((data) => {
        if (!mounted || !Array.isArray(data)) return;
        const sorted = data
          .filter((it: CarouselItem & { active?: boolean }) => {
            const activeFlag = it.isActive ?? it.active ?? true;
            return Boolean(activeFlag && it.mediaUrl);
          })
          .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
        setItems(sorted);
      })
      .catch(() => {
        // Ignore error gracefully
      });

    return () => {
      mounted = false;
    };
  }, [initialItems]);

  useEffect(() => {
    if (activeIndex >= items.length && items.length > 0) {
      setActiveIndex(0);
    }
  }, [items.length, activeIndex]);

  const goToPrev = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  }, [items.length]);

  const goToNext = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
    }, autoPlayIntervalMs);

    return () => window.clearInterval(timer);
  }, [items.length, isPaused, autoPlayIntervalMs]);

  if (items.length === 0) {
    return null;
  }

  const currentItem = items[activeIndex];
  const alignClasses = getCarouselAlignClasses(currentItem.textAlign);

  const topTextFontClass = getCarouselFontClass(currentItem.topTextFontStyle);
  const titleFontClass = getCarouselFontClass(currentItem.titleFontStyle);
  const subHeadingFontClass = getCarouselFontClass(currentItem.subHeadingFontStyle);

  const topTextSizeClass = getTopTextSizeClass(currentItem.topTextFontSize);
  const titleSizeClass = getTitleSizeClass(currentItem.titleFontSize);
  const subHeadingSizeClass = getSubHeadingSizeClass(currentItem.subHeadingFontSize);

  const redirectTarget = currentItem.redirectPath?.trim() || "/store";
  const showButton = Boolean(currentItem.buttonText && currentItem.buttonText.trim());

  const buttonStyle: React.CSSProperties = {
    backgroundColor: currentItem.buttonBgColor || "#111111",
    color: currentItem.buttonTextColor || "#FFFFFF",
  };

  return (
    <section
      aria-label="Featured collections carousel"
      className="relative w-full h-[80vh] min-h-[600px] overflow-hidden bg-neutral-950 select-none"
    >
      {/* Slides Layer */}
      {items.map((slide, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 w-full h-full transition-all duration-700 ease-out ${
              isCurrent
                ? "opacity-100 scale-100 z-10"
                : "opacity-0 scale-[1.02] z-0 pointer-events-none"
            }`}
          >
            {slide.mediaType === "VIDEO" ? (
              <video
                src={slide.mediaUrl}
                autoPlay
                loop
                muted
                playsInline
                preload={idx === 0 ? "auto" : "metadata"}
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={slide.mediaUrl}
                alt={slide.mainTitle}
                loading={idx === 0 ? "eager" : "lazy"}
                fetchPriority={idx === 0 ? "high" : "auto"}
                className="w-full h-full object-cover"
              />
            )}

            {/* Readability Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/20" />
          </div>
        );
      })}

      {/* Overlay Content Layer */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-6 sm:px-12 lg:px-16 flex items-center">
        <div
          key={currentItem.id}
          className={`w-full flex flex-col gap-4 sm:gap-5 transition-all duration-500 ${alignClasses.container}`}
        >
          {currentItem.topText && currentItem.topText.trim() && (
            <p
              style={{ color: currentItem.topTextColor || "#FFFFFF" }}
              className={`uppercase whitespace-pre-line leading-relaxed drop-shadow-xs ${topTextFontClass} ${topTextSizeClass} ${alignClasses.text}`}
            >
              {currentItem.topText}
            </p>
          )}

          <h1
            style={{ color: currentItem.titleColor || "#FFFFFF" }}
            className={`leading-[1.06] drop-shadow-sm ${titleFontClass} ${titleSizeClass} ${alignClasses.text}`}
          >
            {currentItem.mainTitle}
          </h1>

          {currentItem.subHeading && currentItem.subHeading.trim() && (
            <p
              style={{ color: currentItem.subHeadingColor || "#F3F4F6" }}
              className={`whitespace-pre-line leading-relaxed max-w-2xl drop-shadow-xs ${subHeadingFontClass} ${subHeadingSizeClass} ${alignClasses.text}`}
            >
              {currentItem.subHeading}
            </p>
          )}

          {showButton && (
            <div className={`pt-3 flex ${alignClasses.buttons}`}>
              {isExternalUrl(redirectTarget) ? (
                <a
                  href={redirectTarget}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={buttonStyle}
                  className="inline-flex items-center justify-center gap-3 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] px-7 sm:px-9 py-3.5 sm:py-4 shadow-lg transition-all hover:opacity-90 hover:-translate-y-0.5"
                >
                  <span>{currentItem.buttonText}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-current opacity-85" />
                </a>
              ) : (
                <Link
                  href={redirectTarget}
                  style={buttonStyle}
                  className="inline-flex items-center justify-center gap-3 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] px-7 sm:px-9 py-3.5 sm:py-4 shadow-lg transition-all hover:opacity-90 hover:-translate-y-0.5"
                >
                  <span>{currentItem.buttonText}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-current opacity-85" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Previous / Next Controls */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous slide"
            className="hidden sm:flex z-20 absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-xs text-white items-center justify-center border border-white/20 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="hidden sm:flex z-20 absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-xs text-white items-center justify-center border border-white/20 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Bottom Indicators & Play/Pause */}
      {items.length > 1 && (
        <div className="z-20 absolute bottom-6 inset-x-0 flex items-center justify-center gap-3">
          <div className="flex items-center gap-2 bg-black/35 backdrop-blur-xs px-3.5 py-2 rounded-full border border-white/15">
            {items.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.mainTitle}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/75"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? "Play carousel" : "Pause carousel"}
            className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-xs text-white flex items-center justify-center border border-white/15 transition-colors cursor-pointer"
          >
            {isPaused ? (
              <Play className="w-3.5 h-3.5" />
            ) : (
              <Pause className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      )}
    </section>
  );
};