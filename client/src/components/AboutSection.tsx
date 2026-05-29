import { Zap, Shield, Award } from 'lucide-react';

export default function AboutSection() {
  const features = [
    {
      icon: Zap,
      title: 'Velocidade',
      description: 'Processamento rápido de compras e financiamento em menos de 24 horas.',
      color: '#0066ff',
    },
    {
      icon: Shield,
      title: 'Confiança',
      description: 'Todos os veículos são inspecionados e certificados com garantia de qualidade.',
      color: '#00c8ff',
    },
    {
      icon: Award,
      title: 'Qualidade',
      description: 'Seleção rigorosa de carros novos e usados de marcas confiáveis.',
      color: '#3d5afe',
    },
  ];

  return (
    <section id="sobre" className="relative py-20 md:py-32 bg-[#0f1a35] overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-10" />
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[#060d1f] to-transparent diagonal-cut-inverse" />

      <div className="relative z-10 container mx-auto px-4">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="text-[#0066ff] neon-text">POR QUE ESCOLHER</span>
            <br />
            <span className="text-[#e0e8f5]">THAUSE AUTOMOTION?</span>
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-[#0066ff] to-[#00c8ff] mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group p-8 bg-[#060d1f] rounded-sm neon-border hover:shadow-2xl transition-all duration-300"
                style={{ animation: `fade-in-up 0.6s ease-out ${index * 0.1}s both` }}
              >
                <div
                  className="w-16 h-16 rounded-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"
                  style={{
                    backgroundColor: `${feature.color}20`,
                    border: `2px solid ${feature.color}`,
                  }}
                >
                  <Icon size={32} style={{ color: feature.color }} />
                </div>
                <h3 className="text-xl font-bold text-[#e0e8f5] mb-3">{feature.title}</h3>
                <p className="text-[#a0aec0]">{feature.description}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-y border-[#0066ff]/20">
          <div className="text-center">
            <p className="text-4xl md:text-5xl font-black text-[#0066ff] mb-2">500+</p>
            <p className="text-[#a0aec0]">Carros em Catálogo</p>
          </div>
          <div className="text-center">
            <p className="text-4xl md:text-5xl font-black text-[#00c8ff] mb-2">2.500+</p>
            <p className="text-[#a0aec0]">Clientes Satisfeitos</p>
          </div>
          <div className="text-center">
            <p className="text-4xl md:text-5xl font-black text-[#3d5afe] mb-2">10+</p>
            <p className="text-[#a0aec0]">Anos de Experiência</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#060d1f] to-transparent diagonal-cut" />
    </section>
  );
}
