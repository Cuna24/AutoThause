import { useEffect, useState } from 'react';
import { Link, useRoute } from 'wouter';
import { ArrowLeft, Calendar, Fuel, Gauge, MessageCircle, Settings2, Zap } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LeadForm from '@/components/LeadForm';
import { CAR_STATUS_LABEL } from '@shared/validation';
import { api, ApiError, type Car, carWhatsappMessage, formatPrice, whatsappLink } from '@/lib/api';

export default function CarDetail() {
  const [, params] = useRoute('/carros/:id');
  const id = Number(params?.id);

  const [car, setCar] = useState<Car | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setCar(null);
    setError(null);
    if (!Number.isInteger(id) || id <= 0) {
      setError('Carro não encontrado.');
      return;
    }
    api
      .getCar(id)
      .then((c) => {
        setCar(c);
        document.title = `${c.name} ${c.model} · Thause AutoMotion`;
      })
      .catch((e) =>
        setError(e instanceof ApiError && e.status === 404 ? 'Carro não encontrado.' : 'Não foi possível carregar o carro.'),
      );
  }, [id]);

  const specs = car
    ? [
        { icon: Calendar, label: 'Ano', value: car.year },
        { icon: Settings2, label: 'Transmissão', value: car.transmission },
        { icon: Fuel, label: 'Combustível', value: car.fuel },
        { icon: Gauge, label: 'Quilometragem', value: car.mileage },
      ].filter((s) => s.value)
    : [];

  return (
    <div className="min-h-screen bg-[#060d1f] text-[#e0e8f5] overflow-x-hidden">
      <Header />

      <main className="container mx-auto px-4 pt-28 pb-20">
        <a href="/#catalogo" className="inline-flex items-center gap-2 text-[#00c8ff] hover:text-[#0066ff] mb-8">
          <ArrowLeft size={18} /> Voltar ao catálogo
        </a>

        {error && (
          <div className="text-center py-20">
            <p className="text-xl text-[#a0aec0] mb-6">{error}</p>
            <Link href="/" className="neon-button px-6 py-3 rounded-sm inline-block">Ir para o início</Link>
          </div>
        )}

        {!car && !error && <p className="text-center text-[#00c8ff] animate-pulse py-20">A carregar...</p>}

        {car && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
              {/* Foto */}
              <div className="relative rounded-sm overflow-hidden neon-border bg-[#0f1a35] aspect-[4/3]">
                <img src={car.image} alt={`${car.name} ${car.model}`} className="w-full h-full object-cover" />
                {car.status !== 'disponivel' && (
                  <div
                    className={`absolute top-4 left-4 px-4 py-1.5 rounded-sm font-bold uppercase ${
                      car.status === 'vendido' ? 'bg-red-600 text-white' : 'bg-amber-500 text-[#060d1f]'
                    }`}
                  >
                    {CAR_STATUS_LABEL[car.status]}
                  </div>
                )}
                {car.isPopular && car.status !== 'vendido' && (
                  <div className="absolute top-4 right-4 bg-[#0066ff] text-white px-3 py-1 rounded-sm font-bold text-sm flex items-center gap-1">
                    <Zap size={14} /> Popular
                  </div>
                )}
              </div>

              {/* Informação */}
              <div className="flex flex-col">
                <p className="text-[#00c8ff] font-semibold uppercase tracking-wider mb-2">{car.name}</p>
                <h1 className="text-4xl md:text-5xl font-black mb-4 neon-text text-[#e0e8f5]">{car.model}</h1>
                <p className="text-3xl md:text-4xl font-black text-[#0066ff] mb-6">{formatPrice(car.price)}</p>

                {specs.length > 0 && (
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {specs.map(({ icon: Icon, label, value }) => (
                      <div key={label} className="flex items-center gap-3 p-4 bg-[#0f1a35] rounded-sm border border-[#0066ff]/20">
                        <Icon size={22} className="text-[#00c8ff] shrink-0" />
                        <div>
                          <p className="text-xs text-[#a0aec0]">{label}</p>
                          <p className="font-bold">{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[#a0aec0] leading-relaxed whitespace-pre-line mb-8">{car.description}</p>

                {car.status !== 'vendido' ? (
                  <div className="mt-auto flex flex-col sm:flex-row gap-3">
                    <a
                      href={whatsappLink(carWhatsappMessage(car))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-sm bg-[#25D366] text-[#060d1f] font-bold hover:brightness-110 transition"
                    >
                      <MessageCircle size={20} /> Tenho interesse (WhatsApp)
                    </a>
                    <a href="#interesse" className="flex-1 neon-button py-3 px-6 rounded-sm font-bold text-center">
                      Enviar mensagem
                    </a>
                  </div>
                ) : (
                  <p className="mt-auto p-4 rounded-sm bg-red-600/10 border border-red-600/40 text-red-300">
                    Este carro já foi vendido. Veja outros carros no catálogo ou fale connosco para encontrarmos um semelhante.
                  </p>
                )}
              </div>
            </div>

            {/* Formulário de interesse */}
            <section id="interesse" className="max-w-2xl mx-auto p-8 bg-[#0f1a35] rounded-sm neon-border scroll-mt-28">
              <h2 className="text-2xl font-bold mb-2">Pedir informações</h2>
              <p className="text-[#a0aec0] mb-6">
                Deixe os seus dados e entraremos em contacto sobre o {car.name} {car.model}.
              </p>
              <LeadForm
                key={car.id}
                carId={car.id}
                defaultMessage={`Olá, tenho interesse no ${car.name} ${car.model}${car.year ? ` (${car.year})` : ''}. Podem dar-me mais informações?`}
              />
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
