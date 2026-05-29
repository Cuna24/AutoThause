import { ShoppingCart, Zap } from 'lucide-react';

interface CarCardProps {
  id: string;
  name: string;
  model: string;
  price: number;
  image: string;
  description: string;
  specs?: {
    year?: string;
    mileage?: string;
    transmission?: string;
  };
  onSelect?: () => void;
  onBuy?: () => void;
}

export default function CarCard({
  name,
  model,
  price,
  image,
  description,
  specs,
  onSelect,
  onBuy,
}: CarCardProps) {
  return (
    <div
      className="group relative bg-[#0f1a35] rounded-sm overflow-hidden neon-border hover:shadow-2xl transition-all duration-300 cursor-pointer h-full flex flex-col"
      onClick={onSelect}
    >
      {/* Image */}
      <div className="relative h-48 md:h-56 overflow-hidden bg-[#060d1f]">
        <img
          src={image}
          alt={`${name} ${model}`}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute top-3 right-3 bg-[#0066ff] text-white px-3 py-1 rounded-sm font-bold text-sm flex items-center gap-1">
          <Zap size={14} />
          Popular
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 md:p-5 flex flex-col">
        <div className="mb-3">
          <h3 className="text-lg md:text-xl font-bold text-[#0066ff] mb-1">{name}</h3>
          <p className="text-sm text-[#00c8ff] font-semibold uppercase tracking-wider">{model}</p>
        </div>

        <p className="text-[#a0aec0] text-sm mb-4 flex-1 line-clamp-2">{description}</p>

        {specs && (
          <div className="grid grid-cols-2 gap-2 mb-4 text-xs text-[#a0aec0]">
            {specs.year && (
              <div className="border-l-2 border-[#0066ff] pl-2">
                <span className="text-[#e0e8f5] font-semibold">{specs.year}</span>
              </div>
            )}
            {specs.transmission && (
              <div className="border-l-2 border-[#00c8ff] pl-2">
                <span className="text-[#e0e8f5] font-semibold">{specs.transmission}</span>
              </div>
            )}
            {specs.mileage && (
              <div className="border-l-2 border-[#3d5afe] pl-2 col-span-2">
                <span className="text-[#e0e8f5] font-semibold">{specs.mileage}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-[#0066ff]/20">
          <div>
            <p className="text-xs text-[#a0aec0] mb-1">Preço</p>
            <p className="text-xl md:text-2xl font-black text-[#0066ff]">
              {price.toLocaleString('pt-MZ')} MT
            </p>
          </div>
          <button
            className="neon-button p-3 rounded-sm hover:scale-110 transition-transform flex items-center justify-center"
            onClick={(e) => {
              e.stopPropagation();
              onBuy?.();
            }}
          >
            <ShoppingCart size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
