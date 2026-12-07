import { Mail, Phone, MessageCircle } from 'lucide-react';
import LeadForm from './LeadForm';
import { CONTACT, whatsappLink } from '@/lib/api';

export default function ContactSection() {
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
                  <p className="text-[#a0aec0]">{CONTACT.phoneDisplay}</p>
                  <p className="text-[#a0aec0] text-sm">Seg-Sex: 08:00 - 18:00</p>
                  <a
                    href={whatsappLink('Olá! Gostaria de mais informações.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-sm bg-[#25D366] text-[#060d1f] font-bold text-sm hover:brightness-110 transition"
                  >
                    <MessageCircle size={16} /> Falar no WhatsApp
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 bg-[#0f1a35] rounded-sm neon-border-cyan hover:shadow-lg transition-all">
                <div className="w-12 h-12 rounded-sm bg-[#00c8ff]/20 border border-[#00c8ff] flex items-center justify-center flex-shrink-0">
                  <Mail size={24} className="text-[#00c8ff]" />
                </div>
                <div>
                  <h4 className="text-[#e0e8f5] font-bold mb-1">Email</h4>
                  <a href={`mailto:${CONTACT.email}`} className="text-[#a0aec0] hover:text-[#00c8ff] break-all">{CONTACT.email}</a>
                  <p className="text-[#a0aec0] text-sm">Resposta em até 2 horas</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-8 bg-[#0f1a35] rounded-sm neon-border">
            <LeadForm />
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#0f1a35] to-transparent diagonal-cut" />
    </section>
  );
}
