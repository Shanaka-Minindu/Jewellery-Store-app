import { HomeHero } from '@/components/home/HomeHero'
import { HomepageSection2 } from '@/components/home/HomepageSection2'
import { ProductItemSection } from '@/components/home/ProductItemSection'
import { ReviewCarousel } from '@/components/home/ReviewCarousel'
import React from 'react'

const Home = () => {
  return (
    <div className="bg-white text-neutral-900">
      <HomeHero />
      <ProductItemSection title="MEN BESTSELLERS" forUnder="MALE" />
      <ProductItemSection title="WOMEN BESTSELLERS" forUnder="FEMALE" />
      
      <ReviewCarousel />
    </div>
  )
}

export default Home