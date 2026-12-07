import { useCallback, useEffect, useState } from 'react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import CatalogSection from '@/components/CatalogSection';
import AboutSection from '@/components/AboutSection';
import ContactSection from '@/components/ContactSection';
import CarPassAnimation from '@/components/CarPassAnimation';
import Footer from '@/components/Footer';

export default function Home() {
  const [showCarAnimation, setShowCarAnimation] = useState(false);

  const handleCarSelect = useCallback(() => {
    setShowCarAnimation(true);
  }, []);

  const handleCarBuy = useCallback(() => {
    setShowCarAnimation(true);
  }, []);

  // Ao vir de outra página com /#catalogo, /#contacto, etc., faz scroll até à secção
  useEffect(() => {
    if (!window.location.hash) return;
    const timer = setTimeout(() => {
      document.querySelector(window.location.hash)?.scrollIntoView({ behavior: 'smooth' });
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const handleAnimationComplete = useCallback(() => {
    setShowCarAnimation(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#060d1f] text-[#e0e8f5] overflow-x-hidden">
      <CarPassAnimation
        isActive={showCarAnimation}
        onComplete={handleAnimationComplete}
      />
      <Header />
      <HeroSection onHeroClick={handleCarSelect} />
      <CatalogSection onCarBuy={handleCarBuy} />
      <AboutSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
