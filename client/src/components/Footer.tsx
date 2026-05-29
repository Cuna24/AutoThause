import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#060d1f] border-t border-[#0066ff]/30 py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-black mb-4">
              <span className="text-[#0066ff]">THAUSE</span>
              <br />
              <span className="text-[#00c8ff]">AUTO</span>
              <span className="text-[#0066ff]">MOTION</span>
            </h3>
            <p className="text-[#a0aec0] text-sm">
              Sua melhor escolha para carros de qualidade em Moçambique.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-[#0066ff] font-bold mb-4 uppercase tracking-wider">Navegação</h4>
            <ul className="space-y-2 text-sm text-[#a0aec0]">
              <li><a href="#catalogo" className="hover:text-[#0066ff] transition-colors">Catálogo</a></li>
              <li><a href="#sobre" className="hover:text-[#0066ff] transition-colors">Sobre Nós</a></li>
              <li><a href="#contacto" className="hover:text-[#0066ff] transition-colors">Contacto</a></li>
              <li><a href="#" className="hover:text-[#0066ff] transition-colors">Política de Privacidade</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[#0066ff] font-bold mb-4 uppercase tracking-wider">Contacto</h4>
            <ul className="space-y-3 text-sm text-[#a0aec0]">
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-[#00c8ff]" />
                <span>+258 21 123 456</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-[#00c8ff]" />
                <span>info@thause.co.mz</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={16} className="text-[#00c8ff] mt-1" />
                <span>Av. Samora Machel, Maputo</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-[#0066ff] font-bold mb-4 uppercase tracking-wider">Redes Sociais</h4>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-sm bg-[#0f1a35] border border-[#0066ff] flex items-center justify-center text-[#0066ff] hover:bg-[#0066ff] hover:text-white transition-all">
                <Facebook size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-sm bg-[#0f1a35] border border-[#00c8ff] flex items-center justify-center text-[#00c8ff] hover:bg-[#00c8ff] hover:text-[#060d1f] transition-all">
                <Instagram size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-sm bg-[#0f1a35] border border-[#3d5afe] flex items-center justify-center text-[#3d5afe] hover:bg-[#3d5afe] hover:text-white transition-all">
                <Twitter size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#0066ff]/20 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-[#a0aec0]">
            <p>&copy; 2026 Thause AutoMotion. Todos os direitos reservados.</p>
            <p className="mt-4 md:mt-0">
              Desenvolvido com <span className="text-[#0066ff]">velocidade</span> e <span className="text-[#00c8ff]">precisão</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
