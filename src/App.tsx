import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BandSection } from './components/BandSection';
import { ScrollCraftStage } from './components/ScrollCraftStage';
import { TourSection } from './components/TourSection';
import { GallerySection } from './components/GallerySection';
import { MerchSection } from './components/MerchSection';
import { ContactFooter } from './components/ContactFooter';
import { AdminPage } from './components/AdminPage';

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (import.meta.env.DEV && path === '/admin') return <AdminPage />;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#040406] text-[#ECECF0] relative">
        <Navbar />
        <main>
          <HeroSection />
          <BandSection />
          <ScrollCraftStage />
          <TourSection />
          <GallerySection />
          <MerchSection />
        </main>
        <ContactFooter />
      </div>
    </MotionConfig>
  );
}
