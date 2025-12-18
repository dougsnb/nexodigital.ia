import { Lead, LeadStatus } from '../types';

// Detecta se o site é "fraco" (subdomínios gratuitos, sem SSL, etc)
export const analyzeSiteStatus = (url?: string): LeadStatus => {
  if (!url) return 'NO_SITE';

  const lowerUrl = url.toLowerCase();
  
  // Lista de domínios gratuitos comuns
  const weakDomains = [
    'wixsite.com',
    'wordpress.com',
    'blogspot.com',
    'business.site', // Google Business Profile padrão
    'canva.site',
    'weebly.com',
    'yolasite.com'
  ];

  // Verifica protocolo inseguro
  if (lowerUrl.startsWith('http://')) return 'WEAK_SITE';

  // Verifica domínios fracos
  if (weakDomains.some(domain => lowerUrl.includes(domain))) {
    return 'WEAK_SITE';
  }

  return 'OK';
};

// Calcula o Lead Score (0 a 100)
export const calculateLeadScore = (lead: Lead, userLat?: number, userLng?: number): number => {
  let score = 0;

  // 1. Status do Site (Peso Alto)
  const status = analyzeSiteStatus(lead.website);
  if (status === 'NO_SITE') score += 40;
  if (status === 'WEAK_SITE') score += 25;

  // 2. Reputação (Peso Médio)
  // Empresas bem avaliadas se importam com a imagem
  if ((lead.rating || 0) >= 4.5) score += 15;
  if ((lead.userReviewCount || 0) > 20) score += 5;

  // 3. Contatabilidade (Peso Médio)
  if (lead.phoneNumber) score += 15;

  // 4. Distância (Peso Baixo - Proximidade facilita venda)
  if (userLat && userLng && lead.latitude && lead.longitude) {
    const dist = calculateDistance(userLat, userLng, lead.latitude, lead.longitude);
    if (dist <= 5) score += 15;
    else if (dist <= 15) score += 5;
  }

  // 5. Nicho de Alto Valor (Bônus)
  const highValueNiches = ['clínica', 'dentista', 'advogado', 'estética', 'restaurante', 'imobiliária'];
  if (lead.category && highValueNiches.some(n => lead.category!.toLowerCase().includes(n))) {
    score += 10;
  }

  return Math.min(score, 100);
};

// Utilitário de distância (duplicado para isolamento ou importado se preferir)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};