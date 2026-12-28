"use client";

import React, { useEffect, useState } from "react";
import { HeroVideoSection } from "@/components/HeroVideoSection";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { carouselService } from "@/services/carouselService";
import { CarouselItem } from "@/types/carousel";

// A slow slide must not keep the carousel hidden forever.
const MEDIA_TIMEOUT_MS = 10000;

/** Resolves to false only when the slide's image or video is broken. */
function preloadMedia(item: CarouselItem): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(true), MEDIA_TIMEOUT_MS);
    const finish = (loaded: boolean) => {
      window.clearTimeout(timer);
      resolve(loaded);
    };

    if (item.mediaType === "VIDEO") {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.onloadeddata = () => finish(true);
      video.onerror = () => finish(false);
      video.src = item.mediaUrl;
      video.load();
    } else {
      const image = new Image();
      image.onload = () => finish(true);
      image.onerror = () => finish(false);
      image.src = item.mediaUrl;
    }
  });
}

async function loadSlides(): Promise<CarouselItem[]> {
  const data = await carouselService.getPublicCarouselItems();
  if (!Array.isArray(data)) return [];

  const slides = data
    .filter((item) => item.isActive !== false && item.mediaUrl)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);

  const loaded = await Promise.all(slides.map(preloadMedia));
  return slides.filter((_, index) => loaded[index]);
}

/**
 * Shows the video section until every carousel slide is ready, then only the
 * carousel. The video stays if there are no slides or they fail to load.
 */
export const HomeHero: React.FC = () => {
  const [slides, setSlides] = useState<CarouselItem[]>([]);

  useEffect(() => {
    let mounted = true;
    loadSlides()
      .then((loaded) => {
        if (mounted) setSlides(loaded);
      })
      .catch(() => {
        // Keep showing the video section.
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (slides.length > 0) {
    return <HeroCarousel items={slides} />;
  }

  return (
    <HeroVideoSection
      videoSrc="/videos/header_2.mp4"
      posterSrc="/images/hero-poster.png"
      defaultCollection="women" // or "men"
    />
  );
};
