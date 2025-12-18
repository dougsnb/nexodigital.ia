
import React, { useState } from 'react';

interface NameOnboardingModalProps {
  onConfirm: (name: string) => void;
}

const NameOnboardingModal: React.FC<NameOnboardingModalProps> = ({ onConfirm }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length > 0) {
      onConfirm(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-[#0a0a0f] border border-white/10 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        
        {/* Decorative Gradient */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Olá! 👋</h2>
            <p className="text-gray-400">Como você gostaria de ser chamado?</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0f0f16] border border-white/10 rounded-xl px-4 py-4 text-white text-center text-lg placeholder-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
              placeholder="Digite seu nome ou apelido"
            />
          </div>

          <button
            type="submit"
            disabled={name.trim().length === 0}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed uppercase tracking-wider"
          >
            Começar Agora
          </button>
        </form>
      </div>
    </div>
  );
};

export default NameOnboardingModal;
