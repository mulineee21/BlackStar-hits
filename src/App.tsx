import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BandSection } from './components/BandSection';
import { ScrollCraftStage } from './components/ScrollCraftStage';
import { TourSection } from './components/TourSection';
import { GallerySection } from './components/GallerySection';
import { ContactFooter } from './components/ContactFooter';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#070709] text-[#F4F1EA] relative">
        <Navbar />
        <main>
          <HeroSection />
          <BandSection />
          <ScrollCraftStage />
          <TourSection />
          <GallerySection />
        </main>
        <ContactFooter />
      </div>
    </MotionConfig>
  );
}
