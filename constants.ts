
import { StepDefinition, PlanTier, PlanFeatures } from './types';

// OBRIGATÓRIO: Uso de process.env.
export const SERPER_API_KEY = process.env.VITE_SERPER_API_KEY || '2cbd4dbe83fe6070dfeca65d834db132743b40a6';
export const CAKTO_CHECKOUT_URL = 'https://checkout.cakto.com.br/pay';
export const OWNER_ID = 'superuser_admin';

export const APP_MODES = {
  HOME: 'HOME',
  SITE: 'SITE',
  SAAS: 'SAAS',
  RESULT: 'RESULT',
  LEADS: 'LEADS',
  PROJECTS: 'PROJECTS',
} as const;

// --- CONFIGURAÇÃO DE PLANOS ---
export const PLANS: Record<PlanTier, PlanFeatures> = {
  FREE: {
    leadsLimit: 3,
    pitchChannels: ['whatsapp'],
    canExportMD: false,
    canImproveText: false,
    canLoadMoreLeads: false,
    supportLevel: 'Comunitário'
  },
  PRO: {
    leadsLimit: 50,
    pitchChannels: ['whatsapp', 'email', 'phone'],
    canExportMD: true,
    canImproveText: true,
    canLoadMoreLeads: true,
    supportLevel: 'Prioritário'
  },
  VITALICIO: {
    leadsLimit: 9999,
    pitchChannels: ['whatsapp', 'email', 'phone'],
    canExportMD: true,
    canImproveText: true,
    canLoadMoreLeads: true,
    supportLevel: 'VITALÍCIO + Dedicado'
  }
};

export const SITE_STEPS: StepDefinition[] = [
  { id: 'name', label: 'Nome do Site/Empresa', type: 'input', placeholder: 'Ex: TechSolutions, Dra. Ana Silva...' },
  { id: 'segment', label: 'Nicho de Mercado', type: 'input', placeholder: 'Ex: Odontologia Estética, E-commerce de Moda Fitness, Consultoria...' },
  { id: 'language', label: 'Idioma Principal do Site', type: 'select', options: ['Português (Brasil)', 'Inglês (Internacional)', 'Espanhol', 'Francês', 'Alemão'] },
  { id: 'objective', label: 'Objetivo Principal', type: 'select', options: [
    'Institucional (Apresentar minha empresa)',
    'Loja Virtual (Vender produtos online)',
    'Página de Vendas (Vender um produto ou serviço único)',
    'Captura de Contatos (Gerar leads e orçamentos)',
    'Blog ou Notícias (Publicar conteúdo)',
    'Portfólio (Exibir meus trabalhos)'
  ] },
  { id: 'audience', label: 'Público-alvo', type: 'textarea', placeholder: 'Quem é o cliente ideal? (Idade, interesses, dores...)' },
  { id: 'tone', label: 'Tom de Voz', type: 'select', options: ['Profissional e Autoritário', 'Amigável e Próximo', 'Luxuoso e Minimalista', 'Energético e Jovem', 'Técnico e Educativo'] },
  { id: 'structure', label: 'Páginas Necessárias', type: 'checkbox', options: ['Home', 'Sobre Nós', 'Serviços/Produtos', 'Depoimentos', 'Galeria/Portfólio', 'Blog', 'Contato', 'FAQ', 'Página de Vendas'] },
  { id: 'features', label: 'Funcionalidades', type: 'checkbox', options: ['Formulário de Contato', 'Botão WhatsApp Flutuante', 'Agendamento Online', 'Área do Cliente (Login)', 'Integração de Pagamento', 'Newsletter', 'Chatbot', 'Integração Google Maps'] },
  { id: 'visual', label: 'Diretrizes Visuais', type: 'textarea', placeholder: 'Preferências de cores, estilo de fonte, referências visuais...' },
  { id: 'seo', label: 'Foco em SEO', type: 'textarea', placeholder: 'Palavras-chave principais e região de atuação (Local SEO ou Global?)' },
  { id: 'tech', label: 'Preferência Tecnológica', type: 'input', placeholder: 'Ex: WordPress, Next.js, HTML/CSS Puro, Wix...' },
];

export const SAAS_STEPS: StepDefinition[] = [
  { id: 'name', label: 'Nome do SaaS', type: 'input', placeholder: 'Ex: FinControl, HealthTrack...' },
  { id: 'niche', label: 'Nicho de Atuação', type: 'input', placeholder: 'Ex: Gestão Financeira para Pequenas Empresas, Telemedicina...' },
  { id: 'language', label: 'Idioma da Interface', type: 'select', options: ['Português (Brasil)', 'Inglês (US)', 'Multi-idioma (i18n)', 'Espanhol'] },
  { id: 'problem', label: 'Problema a Resolver (A Dor)', type: 'textarea', placeholder: 'Qual o problema crítico que seu software resolve?' },
  { id: 'solution', label: 'A Solução (O Produto)', type: 'textarea', placeholder: 'Como o software resolve esse problema? (Resumo da funcionalidade)' },
  { id: 'audience', label: 'Modelo de Cliente', type: 'select', options: ['B2B (Empresas)', 'B2C (Consumidor Final)', 'B2B2C (Marketplace)', 'B2G (Governo)', 'Enterprise'] },
  { id: 'monetization', label: 'Modelo de Receita', type: 'select', options: ['Assinatura Recorrente (MRR)', 'Freemium', 'Pay-per-use (Créditos)', 'Comissão por Transação', 'Enterprise Licensing'] },
  { id: 'features', label: 'Funcionalidades Core (MVP)', type: 'textarea', placeholder: 'Liste as 3-5 funcionalidades essenciais para o lançamento...' },
  { id: 'users', label: 'Perfis de Acesso (Roles)', type: 'checkbox', options: ['Super Admin', 'Admin do Cliente', 'Gerente', 'Usuário Final', 'Viewer/Auditor', 'API Consumer'] },
  { id: 'integrations', label: 'Integrações Externas', type: 'input', placeholder: 'Ex: Stripe, WhatsApp API, Slack, Salesforce, RD Station...' },
  { id: 'stack', label: 'Stack Tecnológica', type: 'textarea', placeholder: 'Frontend, Backend, Database, Cloud (AWS/Azure)...' },
  { id: 'complexity', label: 'Escala e Complexidade', type: 'select', options: ['MVP (Rápido lançamento)', 'Growth (Preparado para escala)', 'Enterprise (Alta segurança e compliance)'] },
];
