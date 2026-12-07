import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { whatsappLink } from '@/lib/api';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-[#060d1f] to-[#060d1f]/80 backdrop-blur-md border-b border-[#0066ff]/30">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2">
          <div className="text-2xl font-bold neon-text">
            <span className="text-[#0066ff]">THAUSE</span>
            <span className="text-[#00c8ff] ml-2">AUTO</span>
            <span className="text-[#0066ff]">MOTION</span>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-8">
          <a href="/#catalogo" className="text-[#e0e8f5] hover:text-[#0066ff] transition-colors duration-300 font-medium">Catálogo</a>
          <a href="/#sobre" className="text-[#e0e8f5] hover:text-[#0066ff] transition-colors duration-300 font-medium">Sobre</a>
          <a href="/#contacto" className="text-[#e0e8f5] hover:text-[#0066ff] transition-colors duration-300 font-medium">Contacto</a>
          <a href={whatsappLink("Olá! Gostaria de saber mais sobre os carros disponíveis.")} target="_blank" rel="noopener noreferrer" className="neon-button px-6 py-2 rounded-sm">Comprar</a>
        </nav>

        <button
          className="md:hidden text-[#0066ff] hover:text-[#00c8ff] transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isMenuOpen && (
        <nav className="md:hidden bg-[#0f1a35] border-t border-[#0066ff]/30 py-4 px-4 space-y-4">
          <a href="/#catalogo" className="block text-[#e0e8f5] hover:text-[#0066ff] transition-colors duration-300 font-medium" onClick={() => setIsMenuOpen(false)}>Catálogo</a>
          <a href="/#sobre" className="block text-[#e0e8f5] hover:text-[#0066ff] transition-colors duration-300 font-medium" onClick={() => setIsMenuOpen(false)}>Sobre</a>
          <a href="/#contacto" className="block text-[#e0e8f5] hover:text-[#0066ff] transition-colors duration-300 font-medium" onClick={() => setIsMenuOpen(false)}>Contacto</a>
          <a href={whatsappLink("Olá! Gostaria de saber mais sobre os carros disponíveis.")} target="_blank" rel="noopener noreferrer" className="neon-button px-6 py-2 rounded-sm block w-full text-center">Comprar</a>
        </nav>
      )}
    </header>
  );
}
