/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Key, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  FileText, 
  LogOut, 
  User as UserIcon,
  Search,
  Check,
  X,
  TrendingUp,
  Mail,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Contract, ContractStep } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        const err = await response.json();
        setError(err.error);
      }
    } catch (err) {
      setError('Erro ao conectar ao servidor');
    } finally {
      setLoading(false);
    }
  };

  const fetchContracts = async () => {
    if (!user) return;
    try {
      const url = user.role === 'ADMIN' ? '/api/contracts' : `/api/contracts/${user.id}`;
      const response = await fetch(url);
      const data = await response.json();
      setContracts(data);
    } catch (err) {
      console.error('Error fetching contracts:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchContracts();
    }
  }, [user]);

  const updateContractStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/contracts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        fetchContracts();
      }
    } catch (err) {
      console.error('Error updating contract:', err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setEmail('');
    setPassword('');
    setContracts([]);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-main px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-sidebar rounded-2xl flex items-center justify-center mb-6 shadow-xl">
              <Building2 className="text-accent-main w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-sidebar">BUILD<span className="text-accent-main">FLOW</span></h1>
            <p className="text-text-muted mt-2 font-medium">Sistema de Gestão de Contratos</p>
          </div>

          <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-lg border border-border-main">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">E-mail Corporativo</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5 opacity-40" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-border-main rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-main/10 transition-all text-text-main" 
                    placeholder="email@buildflow.com"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-muted mb-2">Senha de Acesso</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5 opacity-40" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-border-main rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-main/10 transition-all text-text-main" 
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="text-red-600 text-sm font-medium flex items-center gap-2 bg-red-50 p-3 rounded-lg border border-red-100 italic">
                  <X className="w-4 h-4" />
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-primary-main text-white py-4 rounded-xl font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-blue-200"
              >
                {loading ? 'Autenticando...' : 'Acessar Workspace'}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center text-[10px] text-text-muted uppercase tracking-widest font-bold opacity-60">
            Acesso Restrito a Colaboradores e Clientes
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-main">
      {/* Professional Sidebar */}
      <aside className="w-[260px] bg-sidebar text-white flex flex-col p-6 shrink-0">
        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 mb-10">
          <Building2 className="text-accent-main w-6 h-6" />
          BUILD<span className="text-accent-main">FLOW</span>
        </h1>
        
        <nav className="flex-1">
          <div className="space-y-1">
            <NavItem icon={<TrendingUp className="w-4 h-4" />} label="Dashboard" active />
            <NavItem icon={<FileText className="w-4 h-4" />} label="Contratos" />
            <NavItem icon={<UserIcon className="w-4 h-4" />} label="Clientes" />
          </div>
        </nav>

        <div className="mt-auto border-t border-white/10 pt-6">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-sm font-medium text-white/60 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-[70px] bg-white border-b border-border-main flex items-center justify-between px-8 shrink-0">
          <div className="font-bold text-text-main">
            {user.role === 'ADMIN' ? 'Visão Geral do Sistema' : 'Monitoramento do Imóvel'}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-bold text-text-main leading-tight">{user.name}</p>
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-0.5">
                {user.role === 'ADMIN' ? 'Admin Master' : 'Proprietário'}
              </p>
            </div>
            <div className="w-9 h-9 bg-neutral-200 rounded-full flex items-center justify-center border border-border-main overflow-hidden shadow-inner">
              <UserIcon className="text-text-muted w-5 h-5" />
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {user.role === 'ADMIN' ? (
            <AdminDashboard contracts={contracts} onUpdateStatus={updateContractStatus} />
          ) : (
            <ClientPortal contracts={contracts} />
          )}
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`nav-item ${active ? 'nav-item-active' : 'nav-item-inactive'}`}>
      {icon}
      {label}
    </div>
  );
}

function AdminDashboard({ contracts, onUpdateStatus }: { contracts: Contract[], onUpdateStatus: (id: string, status: string) => void }) {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Stats Grid */}
      <div className="flex gap-4">
        <StatBox label="Total de Contratos" value={contracts.length.toString()} color="text-text-main" />
        <StatBox label="Aguardando Aprovação" value={contracts.filter(c => c.status === 'Pendente').length.toString()} color="text-accent-main" />
        <StatBox label="Em Produção" value={contracts.filter(c => c.status === 'Aprovado').length.toString()} color="text-primary-main" />
      </div>

      <div className="card-polish">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-base font-bold text-text-main">Gerenciamento de Contratos (Admin)</h2>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-xs font-bold border border-border-main rounded-md hover:bg-neutral-50 transition-all cursor-pointer">Filtros</button>
            <button className="px-3 py-1.5 text-xs font-bold bg-primary-main text-white rounded-md hover:brightness-110 transition-all cursor-pointer">Exportar</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left">
                <th className="pb-3 text-xs font-medium text-text-muted uppercase tracking-wider">Cód.</th>
                <th className="pb-3 text-xs font-medium text-text-muted uppercase tracking-wider">Projeto / Unidade</th>
                <th className="pb-3 text-xs font-medium text-text-muted uppercase tracking-wider">Progresso</th>
                <th className="pb-3 text-xs font-medium text-text-muted uppercase tracking-wider">Status</th>
                <th className="pb-3 text-right text-xs font-medium text-text-muted uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-main">
              {contracts.map((contract) => (
                <tr key={contract.id} className="group hover:bg-neutral-50/50 transition-colors">
                  <td className="py-4 text-xs font-mono font-medium text-text-muted">#CT-{contract.id}</td>
                  <td className="py-4">
                    <p className="text-sm font-bold text-text-main">{contract.projectName}</p>
                    <p className="text-[11px] text-text-muted font-medium">{contract.unit}</p>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-main" style={{ width: `${contract.progress}%` }} />
                      </div>
                      <span className="text-[11px] font-bold text-text-main">{contract.progress}%</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className={`badge-polish ${
                      contract.status === 'Aprovado' ? 'badge-success' : 'badge-pending'
                    }`}>
                      {contract.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    {contract.status === 'Pendente' ? (
                      <button 
                        onClick={() => onUpdateStatus(contract.id, 'Aprovado')}
                        className="text-xs font-bold text-primary-main hover:underline cursor-pointer"
                      >
                        Aprovar
                      </button>
                    ) : (
                      <button className="text-xs font-bold text-primary-main hover:underline cursor-pointer">Ver Detalhes</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ClientPortal({ contracts }: { contracts: Contract[] }) {
  if (contracts.length === 0) return null;
  const contract = contracts[0]; // For demo, show first

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
      {/* Tracker Card */}
      <div className="card-polish">
        <div className="flex items-center justify-between mb-10 pb-6 border-b border-border-main">
          <div>
            <h2 className="text-base font-bold text-text-main">Status da Jornada</h2>
            <p className="text-xs text-text-muted mt-1 font-medium">{contract.projectName} • {contract.unit}</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-text-main leading-none">{contract.progress}%</span>
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">Obra Concluída</p>
          </div>
        </div>

        <div className="space-y-12 relative px-4">
          {contract.steps.map((step, idx) => (
            <div key={idx} className="flex gap-6 relative group">
              {idx < contract.steps.length - 1 && <div className="step-tracker-line" />}
              <div className={`step-dot ${
                step.completed ? 'step-dot-completed' : (idx === contract.steps.findIndex(s => !s.completed) ? 'step-dot-active' : 'step-dot-inactive')
              }`} />
              <div className="flex-1">
                <h4 className={`text-sm font-bold ${step.completed ? 'text-text-main' : 'text-text-muted'}`}>{step.label}</h4>
                <p className="text-[11px] text-text-muted mt-0.5 font-medium">
                  {step.date ? `Finalizado em ${step.date}` : (step.completed ? 'Aprovado pela engenharia' : 'Fase de planejamento')}
                </p>
              </div>
              {step.completed && <CheckCircle2 className="w-4 h-4 text-success-main opacity-40" />}
            </div>
          ))}
        </div>

        <div className="mt-12 bg-gray-50 p-6 rounded-xl border border-dashed border-border-main">
          <p className="text-[11px] text-text-muted text-center italic leading-relaxed">
            As datas e o progresso exibidos neste painel são atualizados semanalmente pela nossa equipe de engenharia.
            Para informações urgentes, utilize o canal de suporte lateral.
          </p>
        </div>
      </div>

      {/* Info Sidebar */}
      <div className="space-y-6">
        <div className="bg-white border border-border-main rounded-xl p-6 shadow-sm">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Seu Consultor</h3>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center border border-border-main">
              <UserIcon className="w-5 h-5 text-text-muted opacity-40" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-main">Lucas Andrade</p>
              <p className="text-[11px] text-text-muted font-medium">Relacionamento Cliente</p>
            </div>
          </div>
          <button className="w-full mt-6 py-2.5 bg-sidebar text-white text-xs font-bold rounded-lg hover:brightness-125 transition-all cursor-pointer">
            Iniciar Chat
          </button>
        </div>

        <div className="bg-white border border-border-main rounded-xl p-6 shadow-sm">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest mb-4">Links Úteis</h3>
          <div className="space-y-2">
            <LinkItem label="Baixar Contrato" icon={<FileText className="w-3.5 h-3.5" />} />
            <LinkItem label="Regulamento Interno" icon={<FileText className="w-3.5 h-3.5" />} />
            <LinkItem label="Cronograma Detalhado" icon={<Clock className="w-3.5 h-3.5" />} />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="flex-1 bg-white p-5 rounded-xl border border-border-main shadow-sm">
      <small className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{label}</small>
      <div className={`text-2xl font-bold mt-1 ${color}`}>{value}</div>
    </div>
  );
}

function LinkItem({ label, icon }: { label: string, icon: React.ReactNode }) {
  return (
    <button className="w-full flex items-center justify-between p-2 hover:bg-neutral-50 rounded-lg transition-all cursor-pointer">
      <div className="flex items-center gap-2">
        <span className="text-text-muted">{icon}</span>
        <span className="text-xs font-medium text-text-main">{label}</span>
      </div>
      <ChevronRight className="w-3 h-3 text-border-main" />
    </button>
  );
}
