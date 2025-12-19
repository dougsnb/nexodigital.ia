
import React from 'react';
import { PlanTier } from '../types';

interface PricingModalProps {
  currentPlan: PlanTier;
  onSelectPlan: (plan: PlanTier) => void;
  onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ currentPlan, onSelectPlan, onClose }) => {
  
  const handleSelect = (plan: PlanTier) => {
    onSelectPlan(plan);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose}></div>

      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-5xl bg-[#0a0a0f] border border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto custom-scrollbar">
        
        {/* Header */}
        <div className="text-center pt-10 pb-6 px-4">
            <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-white to-purple-300 mb-2">
                Escolha seu Nível de Acesso
            </h2>
            <p className="text-gray-400 text-sm md:text-base">Desbloqueie o poder total da Inteligência Artificial do Nexus Lab.</p>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 md:p-8">
            
            {/* FREE PLAN */}
            <div className={`relative p-6 rounded-2xl border transition-all ${currentPlan === 'FREE' ? 'border-gray-500 bg-white/5' : 'border-white/5 bg-[#0f0f16] hover:border-gray-600'}`}>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Iniciante</div>
                <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-bold text-white">R$0</span>
                    <span className="text-gray-500">/mês</span>
                </div>
                <ul className="space-y-4 mb-8 text-sm text-gray-300">
                    <li className="flex items-center gap-2"><span className="text-green-400">✓</span> 3 Leads por busca</li>
                    <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Pitch apenas WhatsApp</li>
                    <li className="flex items-center gap-2 opacity-50"><span className="text-red-400">✕</span> Exportar Markdown</li>
                    <li className="flex items-center gap-2 opacity-50"><span className="text-red-400">✕</span> IA "Aprimorar Texto"</li>
                    <li className="flex items-center gap-2 opacity-50"><span className="text-red-400">✕</span> Suporte Prioritário</li>
                </ul>
                <button 
                    onClick={() => handleSelect('FREE')}
                    className={`w-full py-3 rounded-xl font-bold border ${currentPlan === 'FREE' ? 'bg-gray-700 text-white border-transparent cursor-default' : 'border-white/20 text-white hover:bg-white/5'}`}
                >
                    {currentPlan === 'FREE' ? 'Plano Atual' : 'Selecionar Grátis'}
                </button>
            </div>

            {/* PRO PLAN */}
            <div className={`relative p-6 rounded-2xl border transition-all transform hover:-translate-y-2 ${currentPlan === 'PRO' ? 'border-indigo-500 bg-indigo-900/10 shadow-[0_0_30px_-10px_rgba(99,102,241,0.3)]' : 'border-indigo-500/30 bg-[#131120] hover:border-indigo-400'}`}>
                <div className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">Profissional</div>
                <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-bold text-white">R$49</span>
                    <span className="text-gray-500">/mês</span>
                </div>
                <ul className="space-y-4 mb-8 text-sm text-gray-200">
                    <li className="flex items-center gap-2"><span className="text-indigo-400">✓</span> 50 Leads por busca</li>
                    <li className="flex items-center gap-2"><span className="text-indigo-400">✓</span> Pitch Multi-canal (Email/Tel)</li>
                    <li className="flex items-center gap-2"><span className="text-indigo-400">✓</span> Exportar Markdown Completo</li>
                    <li className="flex items-center gap-2"><span className="text-indigo-400">✓</span> IA de Redação Ilimitada</li>
                    <li className="flex items-center gap-2 opacity-50"><span className="text-red-400">✕</span> Whitelabel</li>
                </ul>
                <button 
                    onClick={() => handleSelect('PRO')}
                    className={`w-full py-3 rounded-xl font-bold shadow-lg ${currentPlan === 'PRO' ? 'bg-indigo-600 text-white cursor-default' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white'}`}
                >
                    {currentPlan === 'PRO' ? 'Plano Ativo' : 'Ir para Pagamento'}
                </button>
            </div>

            {/* LIFETIME PLAN */}
            <div className={`relative p-6 rounded-2xl border transition-all overflow-hidden ${currentPlan === 'VITALICIO' ? 'border-yellow-500 bg-yellow-900/10' : 'border-yellow-500/30 bg-[#16120f] hover:border-yellow-400'}`}>
                {/* Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/10 via-transparent to-transparent opacity-50 pointer-events-none"></div>
                
                <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-600 to-yellow-500 text-black text-[10px] font-black px-3 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-wider shadow-lg shadow-yellow-500/20">
                    Oferta Única
                </div>

                <div className="text-sm font-bold text-yellow-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="animate-pulse">👑</span> Acesso Vitalício
                </div>
                
                <div className="flex flex-col mb-6">
                    <div className="flex items-baseline gap-1">
                        <span className="text-lg text-gray-400 font-bold">12x</span>
                        <span className="text-5xl font-black text-white tracking-tighter">R$19,90</span>
                    </div>
                    <span className="text-xs text-yellow-500/80 font-mono mt-1 font-bold">ou R$197,00 à vista</span>
                </div>

                <ul className="space-y-4 mb-8 text-sm text-gray-200 relative z-10">
                    <li className="flex items-center gap-2"><span className="text-yellow-500">✓</span> <strong className="text-white">Pagamento Único</strong> (Sem mensalidade)</li>
                    <li className="flex items-center gap-2"><span className="text-yellow-500">✓</span> Leads <strong className="text-white">ILIMITADOS</strong></li>
                    <li className="flex items-center gap-2"><span className="text-yellow-500">✓</span> Todos os canais de Pitch</li>
                    <li className="flex items-center gap-2"><span className="text-yellow-500">✓</span> Acesso a futuras atualizações</li>
                    <li className="flex items-center gap-2"><span className="text-yellow-500">✓</span> Suporte VIP Dedicado</li>
                </ul>
                
                <button 
                    onClick={() => handleSelect('VITALICIO')}
                    className={`relative w-full py-4 rounded-xl font-bold border transition-all transform hover:scale-105 shadow-xl ${currentPlan === 'VITALICIO' ? 'bg-yellow-600 text-black cursor-default' : 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white border-yellow-500/50 hover:shadow-yellow-500/20'}`}
                >
                    {currentPlan === 'VITALICIO' ? 'Você é Vitalício!' : 'Ir para Checkout'}
                </button>
                <p className="text-[10px] text-center text-gray-500 mt-3">Garantia de 7 dias ou seu dinheiro de volta.</p>
            </div>

        </div>

        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white p-2 z-20">✕</button>
      </div>
    </div>
  );
};

export default PricingModal;
