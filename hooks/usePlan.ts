import { useState, useEffect } from 'react';
import { PlanTier, PlanFeatures } from '../types';
import { PLANS, OWNER_ID } from '../constants';
import { CaktoService } from '../services/caktoService';

export const usePlan = (userId?: string) => {
  const [currentPlan, setCurrentPlan] = useState<PlanTier>('FREE');
  const [loading, setLoading] = useState(true);

  // Verifica se é o dono (Acesso Vitalício)
  const isOwner = userId === OWNER_ID;

  const refreshPlan = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const plan = await CaktoService.getUserPlan(userId);
      setCurrentPlan(plan);
    } catch (error) {
      console.error("Falha ao buscar plano Cakto", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshPlan();

    // Escuta evento de simulação de compra
    window.addEventListener('plan-updated', refreshPlan);
    return () => window.removeEventListener('plan-updated', refreshPlan);
  }, [userId]);

  /**
   * Verifica se o usuário tem acesso a uma feature.
   * Se for OWNER, retorna true sempre.
   * Se não, verifica as regras do plano atual.
   */
  const canAccess = (feature: keyof PlanFeatures): boolean => {
    if (isOwner) return true;
    
    // Tratamento especial para arrays (ex: pitchChannels)
    // Para arrays, a verificação deve ser feita manualmente onde o canAccess é chamado
    // ou criamos helpers específicos abaixo.
    
    const value = PLANS[currentPlan][feature];
    if (typeof value === 'boolean') return value;
    return true; // Se existe configuração, assume true (validar lógica específica depois)
  };

  const getLimit = (feature: keyof PlanFeatures): any => {
    if (isOwner) {
       // Retorna o limite do plano AGENCY para o dono
       return PLANS['AGENCY'][feature];
    }
    return PLANS[currentPlan][feature];
  };

  const upgradePlan = (plan: PlanTier) => {
    if (!userId) return;
    // Em produção, redirecionaria para CaktoService.getCheckoutUrl
    // Para demo, simulamos a compra
    const confirmed = window.confirm(`[DEMO] Simular pagamento aprovado na Cakto para plano ${plan}?`);
    if (confirmed) {
        CaktoService.simulatePurchase(userId, plan);
        alert("Pagamento confirmado via Webhook simulado! Recursos liberados.");
    }
  };

  return {
    currentPlan: isOwner ? 'AGENCY' : currentPlan, // Dono vê interface Agency
    isOwner,
    loading,
    canAccess,
    getLimit,
    upgradePlan,
    features: isOwner ? PLANS['AGENCY'] : PLANS[currentPlan]
  };
};