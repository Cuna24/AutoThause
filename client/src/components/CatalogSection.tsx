import { useEffect, useState } from 'react';
import CarCard from './CarCard';

interface CatalogSectionProps {
  onCarSelect?: () => void;
  onCarBuy?: () => void;
}

export default function CatalogSection({ onCarSelect, onCarBuy }: CatalogSectionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [cars, setCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    fetch("/api/cars")
      .then((res) => res.json())
      .then((data) => {
        setCars(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching cars:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <section id="catalogo" className="relative py-20 bg-[#060d1f] text-center">
        <div className="container mx-auto px-4">
          <p className="text-[#00c8ff] animate-pulse">Carregando catálogo...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="catalogo" className="relative py-20 md:py-32 bg-[#060d1f] overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-10" />
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[#0f1a35] to-transparent diagonal-cut-inverse" />

      <div className="relative z-10 container mx-auto px-4">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="text-[#0066ff] neon-text">CATÁLOGO</span>
            <br />
            <span className="text-[#e0e8f5]">DE VEÍCULOS</span>
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-[#0066ff] to-[#00c8ff] mx-auto mb-6" />
          <p className="text-[#a0aec0] text-lg max-w-2xl mx-auto">
            Explore nossa seleção de carros novos e usados de qualidade premium em Moçambique.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          {cars.map((car, index) => (
            <div
              key={car.id}
              style={{ animation: `fade-in-up 0.6s ease-out ${index * 0.1}s both` }}
            >
              <CarCard
                {...car}
                specs={car.year ? {
                  year: car.year,
                  transmission: car.transmission,
                  mileage: car.mileage
                } : undefined}
                onSelect={onCarSelect}
                onBuy={onCarBuy}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#0f1a35] to-transparent diagonal-cut" />
    </section>
  );
}
