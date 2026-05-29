import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface HeroSectionProps {
  onHeroClick?: () => void;
}

export default function HeroSection({ onHeroClick }: HeroSectionProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Slight delay so the entry animation feels intentional
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Restart the video from the beginning every time the page loads
    video.currentTime = 0;
    video.play().catch(() => {
      // Autoplay blocked by browser — video will still show first frame
    });
  }, []);

  return (
    <section className="relative w-full h-screen flex items-center justify-center overflow-hidden pt-16">

      {/* ── Fallback gradient shown while video loads ── */}
      <div
        className={`absolute inset-0 bg-gradient-to-br from-[#060d1f] via-[#0f1a35] to-[#060d1f] transition-opacity duration-1000 ${videoReady ? 'opacity-0' : 'opacity-100'}`}
      />

      {/* ── Background video ── */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        onCanPlay={() => setVideoReady(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${videoReady ? 'opacity-100' : 'opacity-0'}`}
        src="/hero-video.mp4"
      />

      {/* ── Dark overlays for readability ── */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#060d1f] via-[#060d1f]/40 to-[#060d1f]/70" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060d1f]/50 via-transparent to-[#060d1f]" />

      {/* ── Grid pattern overlay ── */}
      <div className="absolute inset-0 grid-pattern opacity-20" />

      {/* ── Animated scan lines ── */}
      <div className="absolute inset-0 pointer-events-none opacity-5 scan-line">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0066ff] to-transparent h-1" />
      </div>

      {/* ── Blue neon glow edges ── */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#0066ff] to-transparent opacity-60" />
        <div className="absolute top-16 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00c8ff]/30 to-transparent" />
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 container mx-auto px-4 flex flex-col items-center justify-center h-full text-center">
        <div
          className={`transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
        >
          {/* Pre-title */}
          <p
            className="text-[#00c8ff] text-sm md:text-base font-mono uppercase tracking-[0.3em] mb-4 opacity-80"
            style={{ animation: 'fade-in-up 0.8s ease-out 0.2s both' }}
          >
            Moçambique · Qualidade · Adrenalina
          </p>

          {/* Main heading */}
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight"
            style={{ animation: 'fade-in-up 0.8s ease-out 0.4s both' }}
          >
            <span className="text-[#0066ff] neon-text">THAUSE</span>
            <br />
            <span className="text-[#00c8ff] neon-text">AUTO</span>
            <span className="text-[#0066ff] neon-text">MOTION</span>
          </h1>

          {/* Subtitle */}
          <p
            className="text-xl md:text-2xl text-[#e0e8f5] mb-10 font-light tracking-wider"
            style={{ animation: 'fade-in-up 0.8s ease-out 0.6s both' }}
          >
            Velocidade. <span className="text-[#00c8ff]">Confiança.</span> Qualidade.
          </p>

          {/* CTA buttons */}
          <div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            style={{ animation: 'fade-in-up 0.8s ease-out 0.8s both' }}
          >
            <button
              className="neon-button px-10 py-4 rounded-sm text-lg font-bold hover:scale-105 transition-transform"
              onClick={onHeroClick}
            >
              Explorar Catálogo
            </button>
            <button
              className="px-10 py-4 rounded-sm text-lg font-bold border-2 border-[#00c8ff] text-[#00c8ff] hover:bg-[#00c8ff]/10 transition-all"
              onClick={onHeroClick}
            >
              Saber Mais
            </button>
          </div>

          {/* Stats strip */}
          <div
            className="flex gap-8 md:gap-16 justify-center mt-12 pt-8 border-t border-[#0066ff]/20"
            style={{ animation: 'fade-in-up 0.8s ease-out 1s both' }}
          >
            {[
              { value: '500+', label: 'Carros' },
              { value: '2500+', label: 'Clientes' },
              { value: '10+', label: 'Anos' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl md:text-3xl font-black text-[#0066ff]">{stat.value}</p>
                <p className="text-xs text-[#a0aec0] uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Scroll indicator ── */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
        <ChevronDown className="text-[#0066ff] w-8 h-8" />
      </div>
    </section>
  );
}
