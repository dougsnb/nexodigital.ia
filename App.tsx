
import React, { useState, useEffect, Suspense } from 'react';
import { APP_MODES, SITE_STEPS, SAAS_STEPS, CAKTO_CHECKOUT_URL } from './constants';
import { AppMode, FormData, StepDefinition, PlanTier, User, Project } from './types';
import MagicInput from './components/MagicInput';
import PricingModal from './components/PricingModal';
import DashboardLayout from './components/DashboardLayout';
import AuthScreen from './components/AuthScreen';
import NameOnboardingModal from './components/NameOnboardingModal';
import { generateFinalPrompt } from './services/geminiService';
import { AuthService } from './services/authService';
import { dbService } from './services/dbService';

// --- LAZY LOADING PARA PERFORMANCE ---
const ResultView = React.lazy(() => import('./components/ResultView'));
const LeadFinder = React.lazy(() => import('./components/LeadFinder'));
const ProjectHistory = React.lazy(() => import('./components/ProjectHistory'));

// --- COMPONENTS AUXILIARES ---
const PageLoader = () => (
  <div className="w-full h-full flex flex-col items-center justify-center min-h-[50vh]">
    <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
    <p className="text-indigo-400 text-sm font-mono animate-pulse">Carregando Módulo...</p>
  </div>
);

const ToastNotification = ({ message, type, onClose }: { message: string, type: 'success' | 'error' | 'info', onClose: () => void }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const colors = {
        success: 'bg-green-500/10 border-green-500 text-green-400',
        error: 'bg-red-500/10 border-red-500 text-red-400',
        info: 'bg-blue-500/10 border-blue-500 text-blue-400'
    };

    return (
        <div className={`fixed bottom-6 right-6 z-50 px-6 py-4 rounded-xl border backdrop-blur-md shadow-2xl animate-fadeIn flex items-center gap-3 ${colors[type]}`}>
            <span className="text-xl">{type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
            <p className="font-bold text-sm">{message}</p>
        </div>
    );
};

const App: React.FC = () => {
  // --- AUTH STATE ---
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  // --- APP STATE ---
  const [mode, setMode] = useState<AppMode>('HOME');
  const [stepIndex, setStepIndex] = useState(0);
  const [formData, setFormData] = useState<FormData>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [finalPrompt, setFinalPrompt] = useState("");
  const [showPricing, setShowPricing] = useState(false);
  const [projectName, setProjectName] = useState("Projeto");

  // --- TOAST STATE ---
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error' | 'info'} | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
      setToast({ msg, type });
  };

  // Verifica sessão ao carregar
  useEffect(() => {
    const currentUser = AuthService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setIsAuthChecking(false);
  }, []);

  // Sync User Plan -> App Logic
  const currentPlan: PlanTier = user?.plan || 'FREE';

  // --- ACTIONS ---
  const handleLogin = (loggedUser: User) => {
    setUser(loggedUser);
    setShowAuthScreen(false);
    showToast(`Bem-vindo, ${loggedUser.name || 'Usuário'}!`);
  };

  const handleLogout = () => {
    AuthService.logout();
    setUser(null);
    setMode('HOME');
    showToast("Logout realizado com sucesso.", 'info');
  };
  
  const handleNameUpdate = (name: string) => {
      if (user) {
          const updatedUser = AuthService.updateUserName(user.id, name);
          if (updatedUser) {
              setUser(updatedUser);
              showToast("Perfil atualizado!");
          }
      }
  };

  const requireAuth = (action: () => void) => {
    if (!user) {
      setShowAuthScreen(true);
      return;
    }
    action();
  };

  const handleUpgrade = (plan: PlanTier) => {
    if (plan === 'FREE') {
        setShowPricing(false);
        return;
    }
    if (user) {
        const checkoutLink = `${CAKTO_CHECKOUT_URL}?plan=${plan}&ref=${user.email}`;
        window.open(checkoutLink, '_blank');
        alert(`Você será redirecionado para o checkout seguro da Cakto.\n\nApós o pagamento, seu acesso ao plano ${plan} será liberado.`);
        setShowPricing(false);
    }
  };

  // --- WIZARD LOGIC ---
  const steps: StepDefinition[] = mode === 'SITE' ? SITE_STEPS : mode === 'SAAS' ? SAAS_STEPS : [];
  const currentStep = steps[stepIndex];

  const handleStart = (selectedMode: AppMode) => {
    requireAuth(() => {
      const targetSteps = selectedMode === 'SITE' ? SITE_STEPS : selectedMode === 'SAAS' ? SAAS_STEPS : [];
      const initialData: FormData = {};
      
      targetSteps.forEach(step => {
        if (step.type === 'checkbox') {
          initialData[step.id] = [];
        } else {
          initialData[step.id] = '';
        }
      });

      setMode(selectedMode);
      setStepIndex(0);
      setFormData(initialData);
    });
  };

  const handleLoadProject = (project: Project) => {
    setFinalPrompt(project.finalPrompt);
    setProjectName(project.name);
    setMode('RESULT');
    showToast("Projeto carregado do histórico.");
  };

  const handleNext = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    } else {
      setMode('HOME');
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
        const prompt = await generateFinalPrompt(formData, mode as 'SITE' | 'SAAS');
        setFinalPrompt(prompt);
        
        // Pega o nome para salvar
        const pName = (formData['name'] as string) || "Projeto Sem Nome";
        setProjectName(pName);

        if (user) {
            dbService.saveProject(
                user.id,
                mode as 'SITE' | 'SAAS',
                formData,
                prompt
            );
            showToast("Blueprint gerado e salvo com sucesso!");
        }

        setMode('RESULT');
    } catch (e) {
        console.error("Erro ao gerar/salvar:", e);
        showToast("Erro ao gerar blueprint. Tente novamente.", 'error');
    } finally {
        setIsGenerating(false);
    }
  };

  const updateField = (val: string | string[]) => {
    if (currentStep) {
      setFormData(prev => ({ ...prev, [currentStep.id]: val }));
    }
  };

  // --- RENDER ---
  
  if (isAuthChecking) {
      return <div className="min-h-screen bg-[#030014] flex items-center justify-center text-white">Carregando Nexus Lab...</div>;
  }

  return (
    <>
      {toast && <ToastNotification message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {showAuthScreen && (
        <AuthScreen 
            onLogin={handleLogin} 
            onCancel={() => setShowAuthScreen(false)}
        />
      )}

      {user && !user.name && (
          <NameOnboardingModal onConfirm={handleNameUpdate} />
      )}

      <DashboardLayout 
          currentMode={mode} 
          onNavigate={(m) => {
              if (m === 'HOME') setMode(m);
              else requireAuth(() => setMode(m));
          }} 
          userId={user ? (user.name || user.email) : null} 
          currentPlan={currentPlan}
          onLogout={handleLogout}
          onOpenPricing={() => setShowPricing(true)}
          onLoginRequest={() => setShowAuthScreen(true)}
      >
        <div className={`relative z-10 w-full max-w-5xl mx-auto px-0 md:px-4 flex-1 flex flex-col ${mode === 'HOME' ? 'justify-center py-0' : 'justify-start py-4 md:py-8'}`}>
          
          {mode === 'HOME' && (
              <header className="flex flex-col items-center justify-center text-center transition-all duration-500 mb-6 md:mb-10 scale-100 mt-6 md:mt-0">
                  <div className="mb-4 inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 backdrop-blur-md">
                      <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                      </span>
                      <span className="text-indigo-300 text-[10px] font-bold tracking-widest uppercase">Nexus Lab v3.1</span>
                  </div>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400 drop-shadow-2xl leading-tight">
                      {user ? `Bem-vindo, ${user.role === 'OWNER' ? 'Chefe' : (user.name || user.email.split('@')[0])}` : 'Construa o Futuro'}
                  </h1>
                  <p className="text-gray-400 mt-3 max-w-md text-sm md:text-base font-light leading-relaxed px-4">
                      {user ? 'Selecione uma ferramenta abaixo para começar.' : 'Faça login para acessar as ferramentas de Arquitetura e Leads.'}
                  </p>
              </header>
          )}

          {mode === 'HOME' && (
              <div className="w-full animate-fadeIn pb-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
                      {/* CARD SITE */}
                      <button onClick={() => handleStart('SITE')} className="group relative h-64 md:h-80 w-full bg-[#0a0a0f] rounded-3xl border border-white/10 hover:border-cyan-500/50 transition-all duration-300 overflow-hidden flex flex-col justify-end p-6 text-left hover:shadow-[0_0_40px_-10px_rgba(6,182,212,0.4)] hover:-translate-y-1">
                          {!user && <div className="absolute top-4 right-4 text-2xl z-20">🔒</div>}
                          <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <div className="absolute -top-16 -right-16 text-[#0f111a] group-hover:text-cyan-500/10 transition-colors duration-500">
                             <svg className="w-64 h-64 transform rotate-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                          </div>
                          <div className="relative z-10">
                              <div className="w-10 h-10 rounded-lg bg-cyan-900/30 border border-cyan-500/30 flex items-center justify-center mb-4 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white">
                                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                              </div>
                              <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-cyan-300">Criar Site</h3>
                              <p className="text-gray-500 text-xs leading-relaxed mb-4 group-hover:text-gray-300 line-clamp-2">Landing Pages e Institucionais.</p>
                          </div>
                      </button>

                      {/* CARD SAAS */}
                      <button onClick={() => handleStart('SAAS')} className="group relative h-64 md:h-80 w-full bg-[#0a0a0f] rounded-3xl border border-white/10 hover:border-purple-500/50 transition-all duration-300 overflow-hidden flex flex-col justify-end p-6 text-left hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.4)] hover:-translate-y-1">
                          {!user && <div className="absolute top-4 right-4 text-2xl z-20">🔒</div>}
                          <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <div className="absolute -top-16 -right-16 text-[#0f111a] group-hover:text-purple-500/10 transition-colors duration-500">
                             <svg className="w-64 h-64 transform rotate-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/></svg>
                          </div>
                          <div className="relative z-10">
                              <div className="w-10 h-10 rounded-lg bg-purple-900/30 border border-purple-500/30 flex items-center justify-center mb-4 text-purple-400 group-hover:bg-purple-500 group-hover:text-white">
                                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                              </div>
                              <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-purple-300">Criar SaaS</h3>
                              <p className="text-gray-500 text-xs leading-relaxed mb-4 group-hover:text-gray-300 line-clamp-2">Sistemas complexos e Dashboards.</p>
                          </div>
                      </button>

                      {/* CARD LEADS */}
                      <button onClick={() => handleStart('LEADS')} className="group relative h-64 md:h-80 w-full bg-[#0a0a0f] rounded-3xl border border-white/10 hover:border-pink-500/50 transition-all duration-300 overflow-hidden flex flex-col justify-end p-6 text-left hover:shadow-[0_0_40px_-10px_rgba(236,72,153,0.4)] hover:-translate-y-1">
                          {!user && <div className="absolute top-4 right-4 text-2xl z-20">🔒</div>}
                          <div className="absolute inset-0 bg-gradient-to-b from-pink-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <div className="absolute -top-16 -right-16 text-[#0f111a] group-hover:text-pink-500/10 transition-colors duration-500">
                             <svg className="w-64 h-64 transform rotate-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg>
                          </div>
                          <div className="relative z-10">
                              <div className="w-10 h-10 rounded-lg bg-pink-900/30 border border-pink-500/30 flex items-center justify-center mb-4 text-pink-400 group-hover:bg-pink-500 group-hover:text-white">
                                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                              </div>
                              <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-pink-300">Lead Hunter</h3>
                              <p className="text-gray-500 text-xs leading-relaxed mb-4 group-hover:text-gray-300 line-clamp-2">Scanner B2B e geração de pitch.</p>
                          </div>
                      </button>
                  </div>
              </div>
          )}

          {mode === 'LEADS' && user && (
            <Suspense fallback={<PageLoader />}>
              <div className="w-full h-full flex flex-col items-center">
                <div className="w-full max-w-5xl">
                    <LeadFinder 
                        onBack={() => setMode('HOME')} 
                        currentPlan={currentPlan}
                        onUpgrade={() => setShowPricing(true)}
                    />
                </div>
              </div>
            </Suspense>
          )}

          {mode === 'PROJECTS' && user && (
             <Suspense fallback={<PageLoader />}>
                <ProjectHistory 
                    userId={user.id}
                    onLoadProject={handleLoadProject}
                    onBack={() => setMode('HOME')}
                />
             </Suspense>
          )}

          {mode === 'RESULT' && user && (
              <Suspense fallback={<PageLoader />}>
                  <ResultView 
                      promptText={finalPrompt} 
                      projectName={projectName}
                      onRestart={() => setMode('HOME')} 
                      currentPlan={currentPlan}
                      onUpgrade={() => setShowPricing(true)}
                  />
              </Suspense>
          )}

          {(mode === 'SITE' || mode === 'SAAS') && user && (
              <div className="flex-1 flex flex-col w-full max-w-3xl mx-auto">
                  <div className="mb-8 md:mb-12">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">
                          <span>Configuração {mode}</span>
                          <span>Passo {stepIndex + 1} de {steps.length}</span>
                      </div>
                      <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                          <div 
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out"
                              style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
                          ></div>
                      </div>
                  </div>

                  <div className="flex-1 flex flex-col min-h-[400px]">
                      {isGenerating ? (
                          <div className="flex-1 flex flex-col items-center justify-center space-y-8 animate-pulse">
                              <div className="relative w-24 h-24">
                                  <div className="absolute inset-0 border-4 border-transparent border-t-indigo-500 rounded-full animate-spin"></div>
                                  <div className="absolute inset-2 border-4 border-transparent border-r-purple-500 rounded-full animate-spin animation-delay-200"></div>
                                  <div className="absolute inset-4 border-4 border-transparent border-b-pink-500 rounded-full animate-spin animation-delay-500"></div>
                              </div>
                              <div className="text-center">
                                  <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300 mb-2">Compilando Arquitetura</h2>
                                  <p className="text-indigo-200/50 font-mono text-sm uppercase tracking-widest">Processando dados com IA...</p>
                              </div>
                          </div>
                      ) : (
                          <div className="animate-fadeIn">
                              <MagicInput
                                  key={currentStep.id}
                                  step={currentStep}
                                  value={formData[currentStep.id] || (currentStep.type === 'checkbox' ? [] : '')}
                                  onChange={updateField}
                                  contextData={formData}
                                  projectType={mode as 'SITE' | 'SAAS'}
                                  currentPlan={currentPlan}
                                  onUpgrade={() => setShowPricing(true)}
                              />
                          </div>
                      )}
                  </div>

                  {!isGenerating && (
                      <div className="mt-8 md:mt-12 flex justify-between items-center border-t border-white/5 pt-8">
                          <button
                              onClick={handleBack}
                              className={`px-4 md:px-6 py-3 text-sm font-bold text-gray-500 hover:text-white transition-colors flex items-center gap-2 ${stepIndex === 0 ? 'opacity-0 pointer-events-none' : ''}`}
                          >
                              ← Anterior
                          </button>

                          {stepIndex < steps.length - 1 ? (
                              <button
                                  onClick={handleNext}
                                  className="group px-6 md:px-8 py-3 bg-white text-black hover:bg-indigo-50 transition-colors rounded-xl font-bold shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center gap-2"
                              >
                                  Próximo
                                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                              </button>
                          ) : (
                              <button
                                  onClick={handleGenerate}
                                  className="group px-6 md:px-8 py-3 bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all transform hover:scale-105 flex items-center gap-2"
                              >
                                  <span>🚀 Gerar Blueprint</span>
                              </button>
                          )}
                      </div>
                  )}
              </div>
          )}
        </div>

        {showPricing && (
            <PricingModal 
              currentPlan={currentPlan} 
              onSelectPlan={(plan) => handleUpgrade(plan)} 
              onClose={() => setShowPricing(false)} 
            />
        )}
      </DashboardLayout>
    </>
  );
};

export default App;
