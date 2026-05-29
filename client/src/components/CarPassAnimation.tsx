import { useEffect, useState } from 'react';

interface CarPassAnimationProps {
  isActive: boolean;
  onComplete?: () => void;
}

export default function CarPassAnimation({ isActive, onComplete }: CarPassAnimationProps) {
  const [showAnimation, setShowAnimation] = useState(isActive);

  useEffect(() => {
    if (isActive) {
      setShowAnimation(true);
      const timer = setTimeout(() => {
        setShowAnimation(false);
        onComplete?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  if (!showAnimation) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {/* Car passing animation */}
      <div className="absolute top-1/2 left-0 right-0 h-24 flex items-center car-pass-animation">
        {/* Car silhouette */}
        <div className="relative w-32 h-16 flex-shrink-0">
          <svg viewBox="0 0 120 60" className="w-full h-full text-[#0066ff]" fill="currentColor">
            <rect x="10" y="30" width="100" height="20" rx="2" />
            <rect x="30" y="15" width="60" height="15" rx="2" />
            <rect x="35" y="18" width="15" height="10" fill="#00c8ff" opacity="0.6" />
            <rect x="70" y="18" width="15" height="10" fill="#00c8ff" opacity="0.6" />
            <circle cx="25" cy="52" r="6" />
            <circle cx="95" cy="52" r="6" />
          </svg>
          {/* Neon trail */}
          <div className="absolute top-1/2 right-full w-24 h-0.5 bg-gradient-to-l from-[#0066ff] to-transparent opacity-80" />
          <div className="absolute top-1/2 right-full w-16 h-px bg-gradient-to-l from-[#00c8ff] to-transparent opacity-60 mt-1" />
        </div>

        {/* Dust trail */}
        <div className="absolute left-0 top-0 w-full h-full">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute dust-particle"
              style={{
                left: `${-50 + i * 15}px`,
                top: `${20 + Math.random() * 20}px`,
                animation: `dust-swirl 1.5s ease-out forwards`,
                animationDelay: `${i * 0.1}s`,
              }}
            >
              <div className="w-3 h-3 rounded-full bg-[#3d5afe] opacity-60" />
            </div>
          ))}
        </div>
      </div>

      {/* Scan lines effect */}
      <div className="absolute inset-0 pointer-events-none opacity-10 scan-line">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0066ff] to-transparent h-1" />
      </div>
    </div>
  );
}
