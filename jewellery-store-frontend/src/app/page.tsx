import { HeroVideoSection } from '@/components/HeroVideoSection'
import { HomepageSection2 } from '@/components/home/HomepageSection2'
import { ProductItemSection } from '@/components/home/ProductItemSection'
import React from 'react'

const Home = () => {
  return (
    <div>
      
      <HeroVideoSection
  videoSrc="/videos/header_video2.mp4"
  posterSrc="/images/hero-poster.png"
  defaultCollection="women" // or "men"
/>
<ProductItemSection title="MEN BESTSELLERS" gender="MALE" />
<ProductItemSection title="WOMEN BESTSELLERS" gender="FEMALE" />
    </div>
  )
}

export default Home