
import React, { useState } from 'react';
import { PlanTier } from '../types';
import { PLANS } from '../constants';

interface ResultViewProps {
  promptText: string;
  projectName?: string;
  onRestart: () => void;
  currentPlan: PlanTier;
  onUpgrade: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ promptText, projectName = "NEXUS_PROJECT", onRestart, currentPlan, onUpgrade }) => {
  const [copyState, setCopyState] = useState<'idle' | 'copied_cursor' | 'copied_v0' | 'copied_raw'>('idle');
  
  const canExport = PLANS[currentPlan].canExportMD;

  // Sanitiza nome do arquivo
  const safeName = projectName.replace(/[^a-z0-9]/gi, '_').toUpperCase();

  const handleCopy = (type: 'cursor' | 'v0' | 'raw') => {
    let textToCopy = promptText;

    if (type === 'cursor') {
      textToCopy = `// INSTRUÇÃO PARA CURSOR / COPILOT\n// Crie um projeto Next.js 14 App Router com a seguinte especificação:\n\n${promptText}`;
    } else if (type === 'v0') {
        textToCopy = `Crie a UI para este projeto usando Shadcn/UI, Tailwind e React:\n\n${promptText}`;
    }

    navigator.clipboard.writeText(textToCopy);
    setCopyState(`copied_${type}` as any);
    setTimeout(() => setCopyState('idle'), 2000);
  };

  const handleDownload = (format: 'md' | 'csv') => {
    if (!canExport) {
        onUpgrade();
        return;
    }

    let content = promptText;
    let mimeType = 'text/markdown';
    let ext = 'md';

    if (format === 'csv') {
        // Conversão simples de texto para CSV (apenas encapsulando em uma célula para compatibilidade)
        content = `Project Name,Blueprint Content\n"${projectName}","${promptText.replace(/"/g, '""')}"`;
        mimeType = 'text/csv';
        ext = 'csv';
    }

    const element = document.createElement("a");
    const file = new Blob([content], {type: mimeType});
    element.href = URL.createObjectURL(file);
    element.download = `${safeName}_V3.${ext}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handlePrintPDF = () => {
      if (!canExport) {
          onUpgrade();
          return;
      }
      window.print();
  };

  return (
    <div className="max-w-[95%] w-full mx-auto animate-fadeIn flex flex-col h-[90vh] md:h-[85vh]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-4 gap-4 flex-shrink-0 no-print">
          <div>
            <div className="flex items-center gap-2 mb-2">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </div>
                <span className="text-green-400 text-[10px] font-mono font-bold tracking-[0.2em] uppercase">Status: Arquitetura Finalizada</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400">
                Blueprint: {projectName}
            </h2>
          </div>
          
          <div className="flex gap-2">
            <button
                onClick={handlePrintPDF}
                className="group flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-widest px-4 py-2 rounded-lg border border-transparent hover:border-white/10 hover:bg-white/5"
            >
                🖨️ PDF
            </button>
            <button
                onClick={onRestart}
                className="group flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-widest px-4 py-2 rounded-lg border border-transparent hover:border-white/10 hover:bg-white/5"
                >
                <svg className="w-4 h-4 group-hover:-rotate-180 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                Novo Projeto
            </button>
          </div>
      </div>

      <div className="flex-1 relative group flex flex-col min-h-0 print-content">
        <div className="absolute -inset-[1px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl opacity-20 group-hover:opacity-40 blur-sm transition duration-700 no-print"></div>
        
        <div className="relative flex-1 bg-[#0a0a0f] rounded-xl border border-white/10 shadow-2xl overflow-hidden flex flex-col print-content">
            
            <div className="flex items-center justify-between px-4 py-3 bg-[#0f0f16] border-b border-white/5 flex-shrink-0 no-print">
                <div className="flex items-center gap-4">
                    <div className="flex space-x-1.5">
                        <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e]"></div>
                        <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]"></div>
                        <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]"></div>
                    </div>
                    <div className="h-4 w-[1px] bg-white/10 mx-2"></div>
                    <span className="flex items-center gap-2 text-xs text-indigo-300 font-mono tracking-wide bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        README.md
                    </span>
                </div>
                <div className="text-[10px] text-gray-600 font-mono uppercase">Somente Leitura • Markdown</div>
            </div>

            <div className="flex-1 relative h-full">
                <textarea
                readOnly
                value={promptText}
                className="w-full h-full bg-[#0a0a0f] text-gray-300 font-code text-sm p-6 resize-none focus:outline-none custom-scrollbar leading-relaxed selection:bg-indigo-500/30 selection:text-white"
                spellCheck="false"
                />
            </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 flex-shrink-0 no-print">
        
        {/* DOWNLOAD BUTTONS */}
        <div className="flex flex-col gap-2">
            <button
            onClick={() => handleDownload('md')}
            className={`flex items-center justify-center gap-2 px-6 py-2 border rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:-translate-y-1 ${canExport ? 'bg-[#0f0f16] border-white/10 hover:border-white/30 text-gray-300 hover:text-white' : 'bg-gray-900 border-gray-800 text-gray-600 hover:text-gray-400'}`}
            >
            {canExport ? (
                <>⬇ Baixar .MD</>
            ) : (
                <>🔒 Baixar (Pro)</>
            )}
            </button>
            <button
            onClick={() => handleDownload('csv')}
            className={`flex items-center justify-center gap-2 px-6 py-2 border rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:-translate-y-1 ${canExport ? 'bg-[#0f0f16] border-white/10 hover:border-white/30 text-gray-300 hover:text-white' : 'bg-gray-900 border-gray-800 text-gray-600 hover:text-gray-400'}`}
            >
            {canExport ? (
                <>📊 Baixar .CSV</>
            ) : (
                <>🔒 CSV (Pro)</>
            )}
            </button>
        </div>

        <button
          onClick={() => handleCopy('raw')}
          className={`flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:-translate-y-1 border ${
            copyState === 'copied_raw' 
            ? 'bg-green-500/20 border-green-500 text-green-400' 
            : 'bg-[#0f0f16] border-white/10 text-gray-300 hover:border-white/30 hover:text-white'
          }`}
        >
           {copyState === 'copied_raw' ? (
               <>✓ Copiado</>
           ) : (
               <>
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
               Copiar Texto
               </>
           )}
        </button>

        <button
          onClick={() => handleCopy('v0')}
          className={`relative overflow-hidden flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:-translate-y-1 hover:shadow-lg border ${
            copyState === 'copied_v0'
            ? 'bg-green-500 text-white border-green-500 shadow-green-500/20'
            : 'bg-black border-white/20 text-white hover:border-white hover:shadow-white/10'
          }`}
        >
           {copyState === 'copied_v0' ? 'Pronto para v0!' : 'Copiar para v0.dev'}
        </button>

        <button
          onClick={() => handleCopy('cursor')}
          className={`relative overflow-hidden group flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all hover:-translate-y-1 hover:shadow-lg border ${
            copyState === 'copied_cursor'
            ? 'bg-indigo-500 text-white border-indigo-500 shadow-indigo-500/50'
            : 'bg-white text-black border-white hover:bg-gray-200'
          }`}
        >
           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]"></div>
           {copyState === 'copied_cursor' ? (
               <>✓ Copiado para Cursor</>
           ) : (
               <>
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
               Copiar para Cursor AI
               </>
           )}
        </button>

      </div>
    </div>
  );
};

export default ResultView;
