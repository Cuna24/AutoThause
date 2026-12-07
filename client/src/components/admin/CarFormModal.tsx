import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { CAR_STATUS, CAR_STATUS_LABEL, type CarInput } from '@shared/validation';
import { api, type Car } from '@/lib/api';

interface CarFormModalProps {
  car: Car | null; // null = carro novo
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

const field =
  'w-full px-3 py-2.5 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm text-[#e0e8f5] focus:border-[#0066ff] focus:outline-none';
const labelCls = 'block text-sm font-semibold text-[#e0e8f5] mb-1.5';

function emptyForm(car: Car | null) {
  return {
    name: car?.name ?? '',
    model: car?.model ?? '',
    price: car ? String(car.price) : '',
    image: car?.image ?? '',
    description: car?.description ?? '',
    year: car?.year ?? '',
    transmission: car?.transmission ?? '',
    mileage: car?.mileage ?? '',
    fuel: car?.fuel ?? '',
    status: car?.status ?? 'disponivel',
    isPopular: !!car?.isPopular,
  };
}

export default function CarFormModal({ car, open, onClose, onSaved }: CarFormModalProps) {
  const [form, setForm] = useState(emptyForm(car));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setForm(emptyForm(car));
  }, [open, car]);

  // Fechar com Esc
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const set = (key: keyof typeof form, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      set('image', url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Erro no upload');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, price: Number(form.price.replace(/\D/g, '')) } as CarInput;
    setSaving(true);
    try {
      if (car) await api.updateCar(car.id, payload);
      else await api.createCar(payload);
      toast.success(car ? 'Carro atualizado' : 'Carro adicionado');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4" onMouseDown={onClose}>
      <form
        onSubmit={handleSubmit}
        onMouseDown={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl my-8 bg-[#0f1a35] rounded-sm neon-border p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{car ? `Editar ${car.name} ${car.model}` : 'Adicionar carro'}</h2>
          <button type="button" onClick={onClose} className="text-[#a0aec0] hover:text-white" aria-label="Fechar">
            <X size={22} />
          </button>
        </div>

        {/* Foto */}
        <div>
          <span className={labelCls}>Foto</span>
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="relative w-full sm:w-48 aspect-[4/3] shrink-0 rounded-sm border-2 border-dashed border-[#0066ff]/40 hover:border-[#0066ff] bg-[#060d1f] overflow-hidden flex items-center justify-center text-[#a0aec0]"
            >
              {form.image ? (
                <img src={form.image} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-1 text-sm">
                  <ImagePlus size={28} /> Escolher foto
                </span>
              )}
              {uploading && (
                <span className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <Loader2 className="animate-spin" />
                </span>
              )}
            </button>
            <div className="flex-1 w-full text-sm text-[#a0aec0] space-y-2">
              <p>Clica no quadrado para enviar uma foto (JPG, PNG ou WEBP, até 5 MB).</p>
              <p>Ou cola o link de uma imagem:</p>
              <input
                className={field}
                value={form.image}
                onChange={(e) => set('image', e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls} htmlFor="car-name">Marca *</label>
            <input id="car-name" className={field} value={form.name} onChange={(e) => set('name', e.target.value)} required placeholder="Toyota" />
          </div>
          <div>
            <label className={labelCls} htmlFor="car-model">Modelo *</label>
            <input id="car-model" className={field} value={form.model} onChange={(e) => set('model', e.target.value)} required placeholder="Corolla" />
          </div>
          <div>
            <label className={labelCls} htmlFor="car-price">Preço (MT) *</label>
            <input id="car-price" className={field} value={form.price} onChange={(e) => set('price', e.target.value)} required inputMode="numeric" placeholder="1200000" />
          </div>
          <div>
            <label className={labelCls} htmlFor="car-year">Ano</label>
            <input id="car-year" className={field} value={form.year} onChange={(e) => set('year', e.target.value)} placeholder="2023" />
          </div>
          <div>
            <label className={labelCls} htmlFor="car-transmission">Transmissão</label>
            <select id="car-transmission" className={field} value={form.transmission} onChange={(e) => set('transmission', e.target.value)}>
              <option value="">—</option>
              <option>Automático</option>
              <option>Manual</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="car-fuel">Combustível</label>
            <select id="car-fuel" className={field} value={form.fuel} onChange={(e) => set('fuel', e.target.value)}>
              <option value="">—</option>
              <option>Gasolina</option>
              <option>Diesel</option>
              <option>Híbrido</option>
              <option>Elétrico</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="car-mileage">Quilometragem</label>
            <input id="car-mileage" className={field} value={form.mileage} onChange={(e) => set('mileage', e.target.value)} placeholder="45.000 km" />
          </div>
          <div>
            <label className={labelCls} htmlFor="car-status">Estado</label>
            <select id="car-status" className={field} value={form.status} onChange={(e) => set('status', e.target.value)}>
              {CAR_STATUS.map((s) => (
                <option key={s} value={s}>{CAR_STATUS_LABEL[s]}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls} htmlFor="car-description">Descrição *</label>
          <textarea
            id="car-description"
            className={`${field} resize-y`}
            rows={4}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            required
          />
        </div>

        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" className="accent-[#0066ff] w-4 h-4" checked={form.isPopular} onChange={(e) => set('isPopular', e.target.checked)} />
          Destacar como <strong>Popular</strong> (aparece primeiro no catálogo)
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-sm border border-[#0066ff]/40 hover:bg-[#0066ff]/10">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="neon-button px-6 py-2.5 rounded-sm font-bold disabled:opacity-60"
          >
            {saving ? 'A guardar...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
