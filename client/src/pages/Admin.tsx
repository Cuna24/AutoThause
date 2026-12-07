import { useCallback, useEffect, useState } from 'react';
import { Car as CarIcon, ExternalLink, LogOut, Mail, MessageCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import CarFormModal from '@/components/admin/CarFormModal';
import { CAR_STATUS_LABEL, LEAD_STATUS, LEAD_STATUS_LABEL } from '@shared/validation';
import { api, ApiError, type Car, formatPrice, type Lead, type LeadStatus, type Stats } from '@/lib/api';

/* ================================================================ Login */

function Login({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.login(password);
      onLogin();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro no login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060d1f] text-[#e0e8f5] flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm p-8 bg-[#0f1a35] rounded-sm neon-border space-y-5">
        <div className="text-center">
          <p className="text-xl font-bold neon-text">
            <span className="text-[#0066ff]">THAUSE</span> <span className="text-[#00c8ff]">ADMIN</span>
          </p>
          <p className="text-sm text-[#a0aec0] mt-1">Área reservada</p>
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoFocus
          required
          className="w-full px-4 py-3 bg-[#060d1f] border border-[#0066ff]/30 rounded-sm focus:border-[#0066ff] focus:outline-none"
        />
        <button disabled={loading} className="w-full neon-button py-3 rounded-sm font-bold disabled:opacity-60">
          {loading ? 'A entrar...' : 'Entrar'}
        </button>
        <a href="/" className="block text-center text-sm text-[#a0aec0] hover:text-[#00c8ff]">← Voltar ao site</a>
      </form>
    </div>
  );
}

/* ================================================================ Painel */

function StatCard({ label, value, accent }: { label: string; value: number | string; accent: string }) {
  return (
    <div className="p-5 bg-[#0f1a35] rounded-sm border-l-4" style={{ borderColor: accent }}>
      <p className="text-sm text-[#a0aec0]">{label}</p>
      <p className="text-3xl font-black mt-1">{value}</p>
    </div>
  );
}

const statusColor: Record<LeadStatus, string> = {
  new: 'bg-[#0066ff] text-white',
  contacting: 'bg-amber-500 text-[#060d1f]',
  closed: 'bg-[#2a3a5c] text-[#a0aec0]',
};

function formatDate(value: string | null) {
  if (!value) return '';
  // O SQLite guarda em UTC ("2026-12-07 10:30:00")
  const d = new Date(value.replace(' ', 'T') + 'Z');
  return isNaN(d.getTime()) ? value : d.toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' });
}

function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 9 ? `258${digits}` : digits;
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<'cars' | 'leads'>('cars');
  const [cars, setCars] = useState<Car[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [editing, setEditing] = useState<Car | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [leadFilter, setLeadFilter] = useState<LeadStatus | 'all'>('all');

  const handleError = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) {
        toast.error('A sessão expirou. Faz login novamente.');
        onLogout();
      } else {
        toast.error(e instanceof Error ? e.message : 'Ocorreu um erro');
      }
    },
    [onLogout],
  );

  const load = useCallback(async () => {
    try {
      const [c, l, s] = await Promise.all([api.getCars(), api.getLeads(), api.stats()]);
      setCars(c);
      setLeads(l);
      setStats(s);
    } catch (e) {
      handleError(e);
    }
  }, [handleError]);

  useEffect(() => {
    load();
  }, [load]);

  const logout = async () => {
    await api.logout().catch(() => {});
    onLogout();
  };

  const deleteCar = async (car: Car) => {
    if (!confirm(`Apagar o ${car.name} ${car.model}? Esta ação não pode ser desfeita.`)) return;
    try {
      await api.deleteCar(car.id);
      toast.success('Carro apagado');
      load();
    } catch (e) {
      handleError(e);
    }
  };

  const changeLeadStatus = async (lead: Lead, status: LeadStatus) => {
    try {
      await api.setLeadStatus(lead.id, status);
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, status } : l)));
      api.stats().then(setStats).catch(() => {});
    } catch (e) {
      handleError(e);
    }
  };

  const deleteLead = async (lead: Lead) => {
    if (!confirm(`Apagar a mensagem de ${lead.name}?`)) return;
    try {
      await api.deleteLead(lead.id);
      load();
    } catch (e) {
      handleError(e);
    }
  };

  const visibleLeads = leadFilter === 'all' ? leads : leads.filter((l) => l.status === leadFilter);

  return (
    <div className="min-h-screen bg-[#060d1f] text-[#e0e8f5]">
      <header className="border-b border-[#0066ff]/30 bg-[#0a1428]">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <p className="text-xl font-bold neon-text">
            <span className="text-[#0066ff]">THAUSE</span> <span className="text-[#00c8ff]">ADMIN</span>
          </p>
          <div className="flex items-center gap-4 text-sm">
            <a href="/" target="_blank" className="flex items-center gap-1 text-[#a0aec0] hover:text-[#00c8ff]">
              <ExternalLink size={16} /> Ver site
            </a>
            <button onClick={logout} className="flex items-center gap-1 text-[#a0aec0] hover:text-red-400">
              <LogOut size={16} /> Sair
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Carros no catálogo" value={stats.cars.total} accent="#0066ff" />
            <StatCard label="Disponíveis" value={stats.cars.available} accent="#00c8ff" />
            <StatCard label="Vendidos" value={stats.cars.sold} accent="#3d5afe" />
            <StatCard label="Mensagens novas" value={stats.leads.new} accent="#25D366" />
          </div>
        )}

        {/* Separadores */}
        <div className="flex gap-2 mb-6 border-b border-[#0066ff]/20">
          {[
            { key: 'cars' as const, label: 'Carros', icon: CarIcon, count: cars.length },
            { key: 'leads' as const, label: 'Mensagens', icon: Mail, count: stats?.leads.new || 0 },
          ].map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-3 -mb-px border-b-2 font-semibold transition-colors ${
                tab === key ? 'border-[#0066ff] text-white' : 'border-transparent text-[#a0aec0] hover:text-white'
              }`}
            >
              <Icon size={18} /> {label}
              {count > 0 && <span className="text-xs bg-[#0066ff] text-white rounded-full px-2 py-0.5">{count}</span>}
            </button>
          ))}
        </div>

        {/* ---------------- Carros ---------------- */}
        {tab === 'cars' && (
          <>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
                className="neon-button px-5 py-2.5 rounded-sm font-bold flex items-center gap-2"
              >
                <Plus size={18} /> Adicionar carro
              </button>
            </div>

            {cars.length === 0 ? (
              <p className="text-center text-[#a0aec0] py-16">Ainda não há carros. Adiciona o primeiro!</p>
            ) : (
              <div className="overflow-x-auto bg-[#0f1a35] rounded-sm">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-[#a0aec0] border-b border-[#0066ff]/20">
                    <tr>
                      <th className="p-3">Carro</th>
                      <th className="p-3">Ano</th>
                      <th className="p-3">Preço</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cars.map((car) => (
                      <tr key={car.id} className="border-b border-[#0066ff]/10 last:border-0 hover:bg-[#0066ff]/5">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <img src={car.image} alt="" className="w-16 h-12 object-cover rounded-sm bg-[#060d1f]" />
                            <div>
                              <p className="font-semibold">
                                {car.name} {car.model}
                              </p>
                              {car.isPopular && <p className="text-xs text-[#00c8ff]">★ Popular</p>}
                            </div>
                          </div>
                        </td>
                        <td className="p-3 text-[#a0aec0]">{car.year || '—'}</td>
                        <td className="p-3 font-semibold">{formatPrice(car.price)}</td>
                        <td className="p-3">
                          <span
                            className={`text-xs px-2 py-1 rounded-sm font-semibold ${
                              car.status === 'disponivel'
                                ? 'bg-[#00c8ff]/15 text-[#00c8ff]'
                                : car.status === 'reservado'
                                  ? 'bg-amber-500/15 text-amber-400'
                                  : 'bg-red-600/15 text-red-400'
                            }`}
                          >
                            {CAR_STATUS_LABEL[car.status]}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex justify-end gap-1">
                            <a href={`/carros/${car.id}`} target="_blank" title="Ver no site" className="p-2 text-[#a0aec0] hover:text-[#00c8ff]">
                              <ExternalLink size={17} />
                            </a>
                            <button
                              title="Editar"
                              onClick={() => {
                                setEditing(car);
                                setModalOpen(true);
                              }}
                              className="p-2 text-[#a0aec0] hover:text-[#0066ff]"
                            >
                              <Pencil size={17} />
                            </button>
                            <button title="Apagar" onClick={() => deleteCar(car)} className="p-2 text-[#a0aec0] hover:text-red-400">
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* ---------------- Mensagens ---------------- */}
        {tab === 'leads' && (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              {(['all', ...LEAD_STATUS] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setLeadFilter(s)}
                  className={`px-3 py-1.5 rounded-sm text-sm border ${
                    leadFilter === s ? 'border-[#0066ff] bg-[#0066ff]/20 text-white' : 'border-[#0066ff]/20 text-[#a0aec0]'
                  }`}
                >
                  {s === 'all' ? 'Todas' : LEAD_STATUS_LABEL[s]} ({s === 'all' ? leads.length : leads.filter((l) => l.status === s).length})
                </button>
              ))}
            </div>

            {visibleLeads.length === 0 ? (
              <p className="text-center text-[#a0aec0] py-16">Sem mensagens.</p>
            ) : (
              <div className="space-y-3">
                {visibleLeads.map((lead) => (
                  <div key={lead.id} className={`p-5 bg-[#0f1a35] rounded-sm ${lead.status === 'new' ? 'neon-border' : 'border border-[#0066ff]/10'}`}>
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="font-bold text-lg">{lead.name}</p>
                        <p className="text-sm text-[#a0aec0]">
                          <a href={`mailto:${lead.email}`} className="hover:text-[#00c8ff]">{lead.email}</a>
                          {lead.phone && <> · {lead.phone}</>} · {formatDate(lead.createdAt)}
                        </p>
                        {lead.carName && lead.carId && (
                          <a href={`/carros/${lead.carId}`} target="_blank" className="inline-block mt-1 text-sm text-[#00c8ff] hover:underline">
                            🚗 {lead.carName}
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={lead.status}
                          onChange={(e) => changeLeadStatus(lead, e.target.value as LeadStatus)}
                          className={`text-sm font-semibold px-2 py-1.5 rounded-sm border-0 focus:outline-none ${statusColor[lead.status]}`}
                        >
                          {LEAD_STATUS.map((s) => (
                            <option key={s} value={s} className="bg-[#0f1a35] text-white">{LEAD_STATUS_LABEL[s]}</option>
                          ))}
                        </select>
                        {lead.phone && (
                          <a
                            href={`https://wa.me/${waNumber(lead.phone)}?text=${encodeURIComponent(`Olá ${lead.name}, aqui é da Thause AutoMotion.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Responder no WhatsApp"
                            className="p-2 text-[#25D366] hover:brightness-125"
                          >
                            <MessageCircle size={18} />
                          </a>
                        )}
                        <button title="Apagar" onClick={() => deleteLead(lead)} className="p-2 text-[#a0aec0] hover:text-red-400">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    <p className="text-[#e0e8f5]/90 whitespace-pre-line">{lead.message}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <CarFormModal car={editing} open={modalOpen} onClose={() => setModalOpen(false)} onSaved={load} />
    </div>
  );
}

/* ================================================================ Página */

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    document.title = 'Admin · Thause AutoMotion';
    api
      .me()
      .then((r) => setLoggedIn(r.loggedIn))
      .catch(() => setLoggedIn(false));
  }, []);

  if (loggedIn === null) {
    return <div className="min-h-screen bg-[#060d1f]" />;
  }
  return loggedIn ? <Dashboard onLogout={() => setLoggedIn(false)} /> : <Login onLogin={() => setLoggedIn(true)} />;
}
