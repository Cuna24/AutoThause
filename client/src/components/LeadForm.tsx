import { useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

interface LeadFormProps {
  /** Se o formulário for sobre um carro específico */
  carId?: number;
  defaultMessage?: string;
}

const inputClass =
  'w-full px-4 py-3 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm text-[#e0e8f5] focus:border-[#0066ff] focus:outline-none transition-colors';

export default function LeadForm({ carId, defaultMessage = '' }: LeadFormProps) {
  const empty = { name: '', email: '', phone: '', message: defaultMessage };
  const [formData, setFormData] = useState(empty);
  const [sending, setSending] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.sendLead({ ...formData, carId: carId ?? null });
      toast.success('Mensagem enviada com sucesso! Entraremos em contacto em breve.');
      setFormData(empty);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="lead-name" className="block text-[#e0e8f5] font-semibold mb-2">Nome</label>
        <input id="lead-name" type="text" name="name" value={formData.name} onChange={handleChange} required minLength={2} className={inputClass} placeholder="Seu nome" />
      </div>
      <div>
        <label htmlFor="lead-email" className="block text-[#e0e8f5] font-semibold mb-2">Email</label>
        <input id="lead-email" type="email" name="email" value={formData.email} onChange={handleChange} required className={inputClass} placeholder="seu@email.com" />
      </div>
      <div>
        <label htmlFor="lead-phone" className="block text-[#e0e8f5] font-semibold mb-2">Telefone</label>
        <input id="lead-phone" type="tel" name="phone" value={formData.phone} onChange={handleChange} className={inputClass} placeholder="+258 84 000 0000" />
      </div>
      <div>
        <label htmlFor="lead-message" className="block text-[#e0e8f5] font-semibold mb-2">Mensagem</label>
        <textarea id="lead-message" name="message" value={formData.message} onChange={handleChange} required minLength={5} rows={5} className={`${inputClass} resize-none`} placeholder="Sua mensagem..." />
      </div>
      <button
        type="submit"
        disabled={sending}
        className="w-full neon-button py-3 rounded-sm font-bold flex items-center justify-center gap-2 hover:scale-105 transition-transform disabled:opacity-60 disabled:hover:scale-100"
      >
        <Send size={20} />
        {sending ? 'A enviar...' : 'Enviar Mensagem'}
      </button>
    </form>
  );
}
