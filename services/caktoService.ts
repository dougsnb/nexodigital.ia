import { PlanTier } from "../types";
import { CAKTO_CHECKOUT_URL } from "../constants";

// Simula uma resposta da API da Cakto
interface CaktoSubscription {
  status: 'active' | 'inactive' | 'past_due';
  planId: string;
  planName: PlanTier;
}

export const CaktoService = {
  /**
   * Obtém o plano atual do usuário.
   * Em produção, isso bateria num endpoint backend que valida o token Cakto.
   */
  getUserPlan: async (userId: string): Promise<PlanTier> => {
    // Simulação: Verifica localStorage para fins de demonstração
    const simulatedPlan = localStorage.getItem(`cakto_plan_${userId}`);
    return (simulatedPlan as PlanTier) || 'FREE';
  },

  /**
   * Gera o link de checkout para upgrade.
   * Passa o userId como parametro para o webhook da Cakto saber quem atualizar.
   */
  getCheckoutUrl: (userId: string, targetPlan: PlanTier): string => {
    // Em produção: https://cakto.com.br/checkout/{PLAN_ID}?client_id={ID}&reference={USER_ID}
    return `${CAKTO_CHECKOUT_URL}?plan=${targetPlan}&ref=${userId}`;
  },

  /**
   * [DEV ONLY] Simula uma compra bem sucedida (Webhook fake)
   */
  simulatePurchase: (userId: string, plan: PlanTier) => {
    localStorage.setItem(`cakto_plan_${userId}`, plan);
    window.dispatchEvent(new Event('plan-updated')); // Notifica a app
    return true;
  }
};