
export type AppMode = 'HOME' | 'SITE' | 'SAAS' | 'RESULT' | 'LEADS' | 'PROJECTS';

export interface StepDefinition {
  id: string;
  label: string;
  type: 'input' | 'textarea' | 'select' | 'checkbox';
  options?: string[];
  placeholder?: string;
}

export interface FormData {
  [key: string]: string | string[];
}

export interface SerperResult {
  organic: Array<{
    title: string;
    link: string;
    snippet: string;
  }>;
}

export interface PitchDeck {
  whatsapp: string;
  email: string;
  phone: string;
}

export type LeadStatus = 'NO_SITE' | 'WEAK_SITE' | 'OK';

export interface Lead {
  title: string;
  address: string;
  phoneNumber?: string;
  website?: string;
  rating?: number;
  userReviewCount?: number;
  category?: string;
  cid?: string;
  latitude?: number;
  longitude?: number;
  // Campos calculados
  score?: number;
  status?: LeadStatus;
}

// --- PLANOS & AUTH ---
export type PlanTier = 'FREE' | 'PRO' | 'VITALICIO'; 
export type UserRole = 'USER' | 'OWNER';

export interface User {
  id: string;
  email: string;
  name?: string;
  passwordHash: string;
  plan: PlanTier;
  role: UserRole;
  createdAt: string;
}

// --- DATABASE (SAAS) ---
export interface Project {
  id: string;
  userId: string;
  type: 'SITE' | 'SAAS';
  name: string;
  data: FormData;
  finalPrompt: string;
  createdAt: string;
}

export interface PlanFeatures {
  leadsLimit: number;
  pitchChannels: ('whatsapp' | 'email' | 'phone')[];
  canExportMD: boolean;
  canImproveText: boolean;
  canLoadMoreLeads: boolean;
  supportLevel: string;
}
