
import React, { useState } from 'react';
import { StepDefinition, PlanTier } from '../types';
import { generateAutofill, generateImprovement } from '../services/geminiService';
import { searchMarketData } from '../services/serperService';
import { PLANS } from '../constants';

interface MagicInputProps {
  step: StepDefinition;
  value: string | string[];
  onChange: (val: string | string[]) => void;
  contextData: Record<string, any>;
  projectType: 'SITE' | 'SAAS';
  currentPlan: PlanTier;
  onUpgrade: () => void;
}

const MagicInput: React.FC<MagicInputProps> = ({ step, value, onChange, contextData, projectType, currentPlan, onUpgrade }) => {
  const [loading, setLoading] = useState(false);
  const [improving, setImproving] = useState(false);
  const [useSerper, setUseSerper] = useState(false);
  
  const canImprove = PLANS[currentPlan].canImproveText;

  const isResearchStep = ['segment', 'audience', 'competitors', 'problem'].includes(step.id);
  const hasContent = typeof value === 'string' && value.length > 3;

  const handleAutofill = async () => {
    setLoading(true);
    try {
      let extraContext = "";
      
      if (useSerper && isResearchStep) {
        const baseQuery = contextData['segment'] || contextData['objective'] || contextData['problem'] || projectType;
        const query = `tendências mercado ${baseQuery} ${step.label}`;
        extraContext = await searchMarketData(query);
      }

      const suggestion = await generateAutofill(
        step.label, 
        contextData, 
        projectType, 
        extraContext,
        step.options 
      );

      if (step.type === 'checkbox') {
        const cleanSuggestion = suggestion.replace(/[\[\]"]/g, '');
        const items = cleanSuggestion.split(',').map(s => s.trim());
        
        let validItems = items;
        if (step.options) {
             validItems = items.filter(i => 
                step.options?.some(opt => opt.toLowerCase() === i.toLowerCase())
             );
             validItems = validItems.map(i => {
                return step.options?.find(opt => opt.toLowerCase() === i.toLowerCase()) || i;
             });
        }
        onChange(validItems); 
      } else if (step.type === 'select') {
          if (step.options) {
             const match = step.options.find(opt => suggestion.toLowerCase().includes(opt.toLowerCase()));
             onChange(match || step.options[0]);
          } else {
             onChange(suggestion);
          }
      } else {
        onChange(suggestion);
      }

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleImprove = async () => {
    if (!canImprove) {
        onUpgrade();
        return;
    }
    if (!hasContent || typeof value !== 'string') return;
    setImproving(true);
    try {
        const improvedText = await generateImprovement(value, step.label, projectType);
        onChange(improvedText);
    } catch (e) {
        console.error(e);
    } finally {
        setImproving(false);
    }
  };

  const renderInput = () => {
    const baseClasses = "w-full p-5 bg-[#0a0a0f] border border-indigo-500/20 rounded-xl text-white placeholder-gray-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-[#0f0f16] transition-all text-lg shadow-inner";
    
    switch (step.type) {
      case 'textarea':
        return (
          <textarea
            className={`${baseClasses} min-h-[200px] resize-none leading-relaxed font-light`}
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
            placeholder={step.placeholder}
            aria-label={step.label}
          />
        );
      case 'select':
        return (
          <div className="relative">
             <select
                className={`${baseClasses} appearance-none cursor-pointer`}
                value={value as string}
                onChange={(e) => onChange(e.target.value)}
                aria-label={step.label}
            >
                <option value="" disabled>Selecione uma opção...</option>
                {step.options?.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-indigo-400">
                ▼
            </div>
          </div>
        );
      case 'checkbox':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" role="group" aria-label={step.label}>
            {step.options?.map((opt) => {
              const isChecked = (value as string[]).includes(opt);
              return (
                <label key={opt} className={`group relative flex items-center space-x-4 p-4 rounded-xl border cursor-pointer transition-all select-none overflow-hidden ${isChecked ? 'bg-indigo-900/20 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'bg-[#0a0a0f] border-white/5 hover:border-indigo-500/30 hover:bg-[#0f0f16]'}`}>
                  <div className={`w-6 h-6 rounded border flex items-center justify-center transition-all ${isChecked ? 'bg-indigo-500 border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'border-gray-700 bg-black/50'}`}>
                      {isChecked && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={isChecked}
                    onChange={() => {
                      const currentList = value as string[];
                      if (isChecked) {
                        onChange(currentList.filter(i => i !== opt));
                      } else {
                        onChange([...currentList, opt]);
                      }
                    }}
                    aria-label={opt}
                  />
                  <span className={`text-base ${isChecked ? 'text-white font-medium shadow-black drop-shadow-md' : 'text-gray-400 group-hover:text-gray-200'}`}>{opt}</span>
                </label>
              );
            })}
          </div>
        );
      default:
        return (
          <input
            type="text"
            className={baseClasses}
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
            placeholder={step.placeholder}
            aria-label={step.label}
          />
        );
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 border-l-4 border-indigo-500 pl-4">
        <label className="text-3xl font-bold text-white tracking-tight">{step.label}</label>
        <p className="text-sm text-indigo-200/60 font-mono uppercase tracking-wide">Insira os dados para calibração do sistema</p>
      </div>
      
      {renderInput()}

      <div className="flex flex-col md:flex-row justify-end items-center gap-4 pt-4 border-t border-white/5">
            {isResearchStep && (
            <label className="flex items-center space-x-3 text-sm text-gray-400 hover:text-indigo-300 cursor-pointer transition-colors group mr-auto">
                <input 
                    type="checkbox" 
                    checked={useSerper} 
                    onChange={(e) => setUseSerper(e.target.checked)}
                    className="w-4 h-4 rounded bg-black border-gray-600 text-indigo-500 focus:ring-0 accent-indigo-500"
                />
                <span className="group-hover:underline decoration-indigo-500/50 underline-offset-4">Habilitar Pesquisa na Web (Serper)</span>
            </label>
            )}

            {hasContent && (step.type === 'textarea' || step.type === 'input') && (
                 <button
                 onClick={handleImprove}
                 disabled={improving || loading}
                 className={`flex items-center gap-2 px-5 py-3 text-sm font-bold uppercase tracking-wider rounded-lg border transition-all disabled:opacity-50 ${canImprove ? 'bg-purple-900/30 text-purple-300 border-purple-500/30 hover:border-purple-400 hover:text-white hover:bg-purple-500/20' : 'bg-gray-800 text-gray-500 border-gray-700 hover:bg-gray-700'}`}
                 aria-busy={improving}
                 >
                 {improving ? (
                     <>
                         <div className="w-4 h-4 border-2 border-purple-500 border-t-white rounded-full animate-spin"></div>
                         <span>Refinando...</span>
                     </>
                 ) : (
                     <>
                        {!canImprove && <span className="text-xs mr-1">🔒</span>}
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                        <span>{canImprove ? 'Melhorar Escrita' : 'Upgrade para Melhorar'}</span>
                     </>
                 )}
                 </button>
            )}

            <button
            onClick={handleAutofill}
            disabled={loading || improving}
            className="group relative flex items-center gap-3 px-6 py-3 bg-[#0a0a0f] text-indigo-300 text-sm font-bold uppercase tracking-wider rounded-lg border border-indigo-500/30 hover:border-indigo-400 hover:text-white hover:bg-indigo-900/20 transition-all disabled:opacity-50 overflow-hidden min-w-[200px] justify-center"
            aria-busy={loading}
            >
             <div className="absolute inset-0 bg-indigo-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            {loading ? (
                <>
                   <div className="w-4 h-4 border-2 border-indigo-500 border-t-white rounded-full animate-spin"></div>
                   <span className="relative z-10">Processando IA...</span>
                </>
            ) : (
                <>
                <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                <span className="relative z-10">{hasContent ? 'Regerar Sugestão' : 'Autopreencher com Gemini'}</span>
                </>
            )}
            </button>
      </div>
    </div>
  );
};

export default MagicInput;
