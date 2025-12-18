
import React, { useState } from 'react';
import { AuthService } from '../services/authService';
import { User } from '../types';

interface AuthScreenProps {
  onLogin: (user: User) => void;
  onCancel: () => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onCancel }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Estado para mostrar/ocultar senha
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validação de confirmação de senha
    if (!isLogin && password !== confirmPassword) {
        setError("As senhas não coincidem.");
        return;
    }

    setLoading(true);

    // Simula delay de rede para UX
    setTimeout(() => {
      const result = isLogin 
        ? AuthService.login(email, password)
        : AuthService.register(email, password);

      if (result.success && result.user) {
        onLogin(result.user);
      } else {
        setError(result.message || "Ocorreu um erro.");
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030014]/95 backdrop-blur-sm animate-fadeIn font-sans">
      
      {/* Botão Cancelar */}
      <button 
        onClick={onCancel}
        className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
      >
        ✕ Cancelar
      </button>

      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 mb-6">
                <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h1 className="text-4xl font-bold text-white tracking-tight mb-2">NEXUS LAB</h1>
            <p className="text-gray-400">Acesso ao Sistema de Arquitetura IA</p>
        </div>

        <div className="bg-[#0a0a0f]/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            {isLogin ? 'Bem-vindo de volta' : 'Criar Nova Conta'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-[#0f0f16] border rounded-xl px-4 py-3 text-white focus:ring-1 outline-none transition-all ${error && error.toLowerCase().includes('email') ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500'}`}
                placeholder="seu@email.com"
              />
            </div>
            
            <div className="relative">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Senha</label>
              <div className="relative">
                <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#0f0f16] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all pr-12"
                    placeholder="••••••••"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white focus:outline-none"
                >
                    {showPassword ? (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                </button>
              </div>
            </div>

            {!isLogin && (
                <div className="relative animate-fadeIn">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Confirmar Senha</label>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className={`w-full bg-[#0f0f16] border rounded-xl px-4 py-3 text-white focus:ring-1 outline-none transition-all pr-12 ${confirmPassword && password !== confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' : 'border-white/10 focus:border-indigo-500 focus:ring-indigo-500'}`}
                            placeholder="••••••••"
                        />
                         {/* Indicador visual de match */}
                         {confirmPassword && (
                             <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                 {password === confirmPassword ? (
                                     <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                 ) : (
                                     <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                 )}
                             </div>
                         )}
                    </div>
                </div>
            )}

            {error && (
              <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-xl flex items-start gap-3 animate-fadeIn">
                <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-red-300 text-sm leading-tight">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 mt-4"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                   <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                   Processando...
                </span>
              ) : (
                isLogin ? 'Acessar Painel' : 'Registrar Gratuitamente'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setConfirmPassword(''); // Resetar ao trocar de modo
              }}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              {isLogin ? 'Não tem uma conta? ' : 'Já tem conta? '}
              <span className="text-indigo-400 font-bold hover:underline">
                {isLogin ? 'Criar agora' : 'Fazer Login'}
              </span>
            </button>
          </div>
        </div>
        
        <p className="text-center text-gray-600 text-xs mt-8">
            &copy; 2024 Nexus Lab Inc. v2.6
        </p>
      </div>
    </div>
  );
};

export default AuthScreen;
