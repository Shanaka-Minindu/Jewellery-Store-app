import { HeroVideoSection } from '@/components/HeroVideoSection'
import { HeroCarousel } from '@/components/home/HeroCarousel'
import { HomepageSection2 } from '@/components/home/HomepageSection2'
import { ProductItemSection } from '@/components/home/ProductItemSection'
import { ReviewCarousel } from '@/components/home/ReviewCarousel'
import { getPublicCarouselItems } from '@/lib/getPublicCarouselItems'
import React from 'react'

const Home = async () => {
  const carouselItems = await getPublicCarouselItems();
  return (
    <div className="bg-white text-neutral-900">
      {/* <HeroCarousel initialItems={carouselItems} /> */}
      <HeroVideoSection
        videoSrc="/videos/header_2.mp4"
        posterSrc="/images/hero-poster.png"
        defaultCollection="women" // or "men"
      />
      <ProductItemSection title="MEN BESTSELLERS" forUnder="MALE" />
      <ProductItemSection title="WOMEN BESTSELLERS" forUnder="FEMALE" />
      {/* <HeroVideoSection
        videoSrc="/videos/header_2.mp4"
        posterSrc="/images/hero-poster.png"
        defaultCollection="women" // or "men"
      /> */}
      <ReviewCarousel />
    </div>
  )
}

export default Home