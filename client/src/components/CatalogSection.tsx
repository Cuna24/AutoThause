import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import CarCard from './CarCard';
import { api, type Car } from '@/lib/api';

interface CatalogSectionProps {
  onCarBuy?: () => void;
}

type Sort = 'recentes' | 'preco-asc' | 'preco-desc' | 'ano-desc';

const selectClass =
  'px-3 py-2.5 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm text-[#e0e8f5] focus:border-[#0066ff] focus:outline-none';

export default function CatalogSection({ onCarBuy }: CatalogSectionProps) {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Filtros
  const [search, setSearch] = useState('');
  const [transmission, setTransmission] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<Sort>('recentes');

  useEffect(() => {
    api
      .getCars()
      .then(setCars)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  // Faixas de preço calculadas a partir dos carros existentes
  const priceSteps = useMemo(() => {
    const steps = [500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000];
    const max = Math.max(0, ...cars.map((c) => c.price));
    return steps.filter((s, i) => i === 0 || steps[i - 1] < max);
  }, [cars]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = cars.filter((car) => {
      if (q && !`${car.name} ${car.model} ${car.year ?? ''}`.toLowerCase().includes(q)) return false;
      if (transmission && car.transmission !== transmission) return false;
      if (maxPrice && car.price > Number(maxPrice)) return false;
      if (onlyAvailable && car.status !== 'disponivel') return false;
      return true;
    });

    const sorted = [...list];
    if (sort === 'preco-asc') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'preco-desc') sorted.sort((a, b) => b.price - a.price);
    if (sort === 'ano-desc') sorted.sort((a, b) => Number(b.year ?? 0) - Number(a.year ?? 0));
    // Vendidos vão sempre para o fim
    return sorted.sort((a, b) => Number(a.status === 'vendido') - Number(b.status === 'vendido'));
  }, [cars, search, transmission, maxPrice, onlyAvailable, sort]);

  const hasFilters = search || transmission || maxPrice || onlyAvailable;
  const clearFilters = () => {
    setSearch('');
    setTransmission('');
    setMaxPrice('');
    setOnlyAvailable(false);
  };

  return (
    <section id="catalogo" className="relative py-20 md:py-32 bg-[#060d1f] overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-10" />
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[#0f1a35] to-transparent diagonal-cut-inverse" />

      <div className="relative z-10 container mx-auto px-4">
        <div className="mb-12 text-center">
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

        {/* Filtros */}
        <div className="mb-10 p-4 bg-[#0f1a35] rounded-sm border border-[#0066ff]/20 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0aec0]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar marca, modelo ou ano..."
              className={`${selectClass} w-full pl-10`}
            />
          </div>
          <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className={selectClass}>
            <option value="">Transmissão</option>
            <option value="Automático">Automático</option>
            <option value="Manual">Manual</option>
          </select>
          <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={selectClass}>
            <option value="">Preço máximo</option>
            {priceSteps.map((p) => (
              <option key={p} value={p}>
                Até {p.toLocaleString('pt-MZ')} MT
              </option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectClass}>
            <option value="recentes">Mais recentes</option>
            <option value="preco-asc">Preço: mais baixo</option>
            <option value="preco-desc">Preço: mais alto</option>
            <option value="ano-desc">Ano: mais novo</option>
          </select>
          <label className="flex items-center gap-2 px-2 text-sm text-[#e0e8f5] whitespace-nowrap cursor-pointer">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="accent-[#0066ff] w-4 h-4"
            />
            Só disponíveis
          </label>
        </div>

        {loading && <p className="text-center text-[#00c8ff] animate-pulse py-10">A carregar catálogo...</p>}

        {error && (
          <p className="text-center text-red-400 py-10">
            Não foi possível carregar o catálogo. Verifique se o servidor está a correr.
          </p>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-10 text-[#a0aec0]">
            <p className="mb-4">Nenhum carro corresponde à pesquisa.</p>
            {hasFilters && (
              <button onClick={clearFilters} className="inline-flex items-center gap-2 text-[#00c8ff] hover:underline">
                <X size={16} /> Limpar filtros
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((car, index) => (
            <div key={car.id} style={{ animation: `fade-in-up 0.6s ease-out ${Math.min(index, 8) * 0.08}s both` }}>
              <CarCard car={car} onBuy={onCarBuy} />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#0f1a35] to-transparent diagonal-cut" />
    </section>
  );
}
