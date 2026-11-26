import { HeroVideoSection } from '@/components/HeroVideoSection'
import React from 'react'

const Home = () => {
  return (
    <div>
      <HeroVideoSection
  videoSrc="/videos/women_video.mp4"
  posterSrc="/images/hero-poster.png"
  defaultCollection="women" // or "men"
/>
    </div>
  )
}

export default Home