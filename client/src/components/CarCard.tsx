import { MessageCircle, Zap } from 'lucide-react';
import { useLocation } from 'wouter';
import { CAR_STATUS_LABEL } from '@shared/validation';
import { type Car, carWhatsappMessage, formatPrice, whatsappLink } from '@/lib/api';

interface CarCardProps {
  car: Car;
  onBuy?: () => void;
}

export default function CarCard({ car, onBuy }: CarCardProps) {
  const [, navigate] = useLocation();
  const { name, model, price, image, description, year, transmission, mileage, fuel, status, isPopular } = car;
  const sold = status === 'vendido';

  const specs = [year, transmission, fuel, mileage].filter(Boolean) as string[];

  return (
    <div
      className={`group relative bg-[#0f1a35] rounded-sm overflow-hidden neon-border hover:shadow-2xl transition-all duration-300 cursor-pointer h-full flex flex-col ${
        sold ? 'opacity-70' : ''
      }`}
      onClick={() => navigate(`/carros/${car.id}`)}
    >
      {/* Imagem */}
      <div className="relative h-48 md:h-56 overflow-hidden bg-[#060d1f]">
        <img
          src={image}
          alt={`${name} ${model}`}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {isPopular && !sold && (
          <div className="absolute top-3 right-3 bg-[#0066ff] text-white px-3 py-1 rounded-sm font-bold text-sm flex items-center gap-1">
            <Zap size={14} />
            Popular
          </div>
        )}
        {status !== 'disponivel' && (
          <div
            className={`absolute top-3 left-3 px-3 py-1 rounded-sm font-bold text-sm uppercase ${
              sold ? 'bg-red-600 text-white' : 'bg-amber-500 text-[#060d1f]'
            }`}
          >
            {CAR_STATUS_LABEL[status]}
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="flex-1 p-4 md:p-5 flex flex-col">
        <div className="mb-3">
          <h3 className="text-lg md:text-xl font-bold text-[#0066ff] mb-1">{name}</h3>
          <p className="text-sm text-[#00c8ff] font-semibold uppercase tracking-wider">{model}</p>
        </div>

        <p className="text-[#a0aec0] text-sm mb-4 flex-1 line-clamp-2">{description}</p>

        {specs.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mb-4 text-xs text-[#a0aec0]">
            {specs.map((spec, i) => (
              <div
                key={spec}
                className={`border-l-2 pl-2 ${['border-[#0066ff]', 'border-[#00c8ff]', 'border-[#3d5afe]', 'border-[#0066ff]'][i]}`}
              >
                <span className="text-[#e0e8f5] font-semibold">{spec}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-[#0066ff]/20">
          <div>
            <p className="text-xs text-[#a0aec0] mb-1">Preço</p>
            <p className="text-xl md:text-2xl font-black text-[#0066ff]">{formatPrice(price)}</p>
          </div>
          {!sold && (
            <a
              href={whatsappLink(carWhatsappMessage(car))}
              target="_blank"
              rel="noopener noreferrer"
              title="Tenho interesse (WhatsApp)"
              aria-label={`Tenho interesse no ${name} ${model}`}
              className="neon-button p-3 rounded-sm hover:scale-110 transition-transform flex items-center justify-center"
              onClick={(e) => {
                e.stopPropagation();
                onBuy?.();
              }}
            >
              <MessageCircle size={20} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
