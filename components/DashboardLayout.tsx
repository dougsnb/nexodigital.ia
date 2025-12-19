
import React, { useState } from 'react';
import { AppMode, PlanTier } from '../types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentMode: AppMode;
  onNavigate: (mode: AppMode) => void;
  userId: string | null;
  currentPlan: PlanTier;
  onLogout: () => void;
  onOpenPricing: () => void;
  onLoginRequest: () => void;
}

// Helper rápido para determinar se é owner visualmente
const OWNER_ID = 'douglas.braga080@gmail.com';

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ 
  children, currentMode, onNavigate, userId, currentPlan, onLogout, onOpenPricing, onLoginRequest
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isOwner = userId === OWNER_ID;

  const handleNavClick = (mode: AppMode) => {
    if (!userId && mode !== 'HOME') {
      onLoginRequest();
    } else {
      onNavigate(mode);
      setIsMobileMenuOpen(false); // Fecha o menu ao navegar no mobile
    }
  };

  const NavItem = ({ mode, label, icon }: { mode: AppMode, label: string, icon: any }) => {
    const isActive = currentMode === mode;
    return (
      <button
        onClick={() => handleNavClick(mode)}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${isActive ? 'bg-indigo-600/20 text-white border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
      >
        <div className={`absolute inset-0 bg-gradient-to-r from-indigo-600/10 to-transparent opacity-0 transition-opacity ${isActive ? 'opacity-100' : 'group-hover:opacity-100'}`}></div>
        <span className={`relative z-10 ${isActive ? 'text-indigo-400' : 'text-gray-500 group-hover:text-gray-300'}`}>{icon}</span>
        <span className="relative z-10 text-sm font-bold tracking-wide">{label}</span>
        {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-l-full shadow-[0_0_10px_#6366f1]"></div>}
        
        {/* Lock Icon for guests accessing non-home */}
        {!userId && mode !== 'HOME' && (
           <span className="absolute right-4 text-xs opacity-50">🔒</span>
        )}
      </button>
    );
  };

  return (
    <div className="flex h-screen bg-[#030014] text-white overflow-hidden font-sans">
      
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-40 top-0 left-0 h-full w-64 flex-shrink-0 border-r border-white/5 bg-[#0a0a0f] flex flex-col transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 flex items-center gap-3">
           <div className="w-8 h-8 rounded bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
           </div>
           <div>
             <h1 className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-indigo-200">NEXUS LAB</h1>
             <p className="text-[10px] text-indigo-400/60 uppercase tracking-widest font-mono">SaaS Architect v2</p>
           </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto custom-scrollbar">
          <NavItem mode="HOME" label="Visão Geral" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>} />
          
          <div className="pt-4 pb-2 px-2">
            <p className="text-[10px] text-gray-600 uppercase font-bold tracking-widest">Produtos</p>
          </div>
          
          <NavItem mode="SITE" label="Construtor de Sites" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>} />
          <NavItem mode="SAAS" label="SaaS Architect" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>} />
          
           <div className="pt-4 pb-2 px-2">
            <p className="text-[10px] text-gray-600 uppercase font-bold tracking-widest">Arquivos</p>
          </div>

          {/* NOVO ITEM DE MENU */}
          <NavItem mode="PROJECTS" label="Meus Projetos" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>} />

          <div className="pt-4 pb-2 px-2">
            <p className="text-[10px] text-gray-600 uppercase font-bold tracking-widest">Growth</p>
          </div>
          
          <NavItem mode="LEADS" label="Caçador de Leads" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} />
        </nav>

        {/* User / Plan or Guest Login */}
        <div className="p-4 border-t border-white/5 bg-black/20">
           {userId ? (
               <>
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-gray-700 border border-gray-600 flex items-center justify-center text-xs font-bold text-gray-300 overflow-hidden">
                        {userId ? userId.substring(0,2).toUpperCase() : 'US'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate" title={userId}>{userId}</p>
                        <div className="flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${currentPlan === 'FREE' ? 'bg-gray-500' : 'bg-green-500 animate-pulse'}`}></span>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wide">{currentPlan} {isOwner ? '(OWNER)' : ''}</p>
                        </div>
                    </div>
                </div>
                
                {!isOwner && currentPlan !== 'VITALICIO' && (
                    <button 
                        onClick={onOpenPricing}
                        className="w-full py-2 rounded text-xs font-bold uppercase tracking-wider mb-2 transition-all bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg hover:shadow-indigo-500/30"
                    >
                        Fazer Upgrade
                    </button>
                )}
                
                <button 
                    onClick={onLogout}
                    className="w-full text-center text-[10px] text-gray-500 hover:text-white transition-colors hover:bg-white/5 rounded py-1"
                >
                    Sair do Sistema
                </button>
               </>
           ) : (
               <div className="flex flex-col gap-2">
                   <p className="text-[10px] text-center text-gray-500 mb-1">Para acessar as ferramentas:</p>
                   <button 
                       onClick={onLoginRequest}
                       className="w-full py-2 rounded text-xs font-bold uppercase tracking-wider transition-all bg-white text-black hover:bg-gray-200"
                   >
                       Entrar / Criar Conta
                   </button>
               </div>
           )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative flex flex-col w-full">
         {/* Background Effects */}
         <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] mix-blend-screen opacity-50"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] mix-blend-screen opacity-50"></div>
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]"></div>
        </div>

        {/* Mobile Header / Hamburger */}
        <div className="md:hidden flex items-center p-4 border-b border-white/5 bg-[#030014]/80 backdrop-blur sticky top-0 z-20">
           <button 
             onClick={() => setIsMobileMenuOpen(true)}
             className="p-2 text-gray-400 hover:text-white"
           >
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
           </button>
           <span className="ml-3 font-bold text-white tracking-tight">NEXUS LAB</span>
        </div>
        
        <div className="relative z-10 min-h-full p-4 md:p-8 w-full max-w-[100vw] overflow-x-hidden">
           {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
