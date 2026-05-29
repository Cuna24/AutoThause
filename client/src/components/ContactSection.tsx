import { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Falha ao enviar mensagem");

      import("sonner").then(({ toast }) => {
        toast.success("Mensagem enviada com sucesso! Entraremos em contacto em breve.");
      });

      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      console.error('Error submitting lead:', error);
      import("sonner").then(({ toast }) => {
        toast.error("Erro ao enviar mensagem. Por favor, tente novamente.");
      });
    }
  };

  return (
    <section id="contacto" className="relative py-20 md:py-32 bg-[#060d1f] overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-10" />
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[#0f1a35] to-transparent diagonal-cut-inverse" />

      <div className="relative z-10 container mx-auto px-4">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="text-[#0066ff] neon-text">ENTRE EM</span>
            <br />
            <span className="text-[#e0e8f5]">CONTACTO</span>
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-[#0066ff] to-[#00c8ff] mx-auto" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-8">
            <div className="fade-in-up">
              <h3 className="text-2xl font-bold text-[#e0e8f5] mb-6">Informações de Contacto</h3>
              <p className="text-[#a0aec0] mb-8">
                Estamos aqui para ajudar. Entre em contacto connosco através de qualquer um dos canais abaixo.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-6 bg-[#0f1a35] rounded-sm neon-border hover:shadow-lg transition-all">
                <div className="w-12 h-12 rounded-sm bg-[#0066ff]/20 border border-[#0066ff] flex items-center justify-center flex-shrink-0">
                  <Phone size={24} className="text-[#0066ff]" />
                </div>
                <div>
                  <h4 className="text-[#e0e8f5] font-bold mb-1">Telefone</h4>
                  <p className="text-[#a0aec0]">+258 21 123 456</p>
                  <p className="text-[#a0aec0] text-sm">Seg-Sex: 08:00 - 18:00</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 bg-[#0f1a35] rounded-sm neon-border-cyan hover:shadow-lg transition-all">
                <div className="w-12 h-12 rounded-sm bg-[#00c8ff]/20 border border-[#00c8ff] flex items-center justify-center flex-shrink-0">
                  <Mail size={24} className="text-[#00c8ff]" />
                </div>
                <div>
                  <h4 className="text-[#e0e8f5] font-bold mb-1">Email</h4>
                  <p className="text-[#a0aec0]">info@thause.co.mz</p>
                  <p className="text-[#a0aec0] text-sm">Resposta em até 2 horas</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 bg-[#0f1a35] rounded-sm border-l-4 border-[#3d5afe] hover:shadow-lg transition-all">
                <div className="w-12 h-12 rounded-sm bg-[#3d5afe]/20 border border-[#3d5afe] flex items-center justify-center flex-shrink-0">
                  <MapPin size={24} className="text-[#3d5afe]" />
                </div>
                <div>
                  <h4 className="text-[#e0e8f5] font-bold mb-1">Localização</h4>
                  <p className="text-[#a0aec0]">Av. Samora Machel, 1234</p>
                  <p className="text-[#a0aec0] text-sm">Maputo, Moçambique</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-8 bg-[#0f1a35] rounded-sm neon-border">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[#e0e8f5] font-semibold mb-2">Nome</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm text-[#e0e8f5] focus:border-[#0066ff] focus:outline-none transition-colors"
                  placeholder="Seu nome"
                />
              </div>
              <div>
                <label className="block text-[#e0e8f5] font-semibold mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm text-[#e0e8f5] focus:border-[#0066ff] focus:outline-none transition-colors"
                  placeholder="seu@email.com"
                />
              </div>
              <div>
                <label className="block text-[#e0e8f5] font-semibold mb-2">Telefone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm text-[#e0e8f5] focus:border-[#0066ff] focus:outline-none transition-colors"
                  placeholder="+258 21 123 456"
                />
              </div>
              <div>
                <label className="block text-[#e0e8f5] font-semibold mb-2">Mensagem</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="w-full px-4 py-3 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm text-[#e0e8f5] focus:border-[#0066ff] focus:outline-none transition-colors resize-none"
                  placeholder="Sua mensagem..."
                />
              </div>
              <button
                type="submit"
                className="w-full neon-button py-3 rounded-sm font-bold flex items-center justify-center gap-2 hover:scale-105 transition-transform"
              >
                <Send size={20} />
                Enviar Mensagem
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#0f1a35] to-transparent diagonal-cut" />
    </section>
  );
}
