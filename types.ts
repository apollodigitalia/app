
export enum ContentStatus {
  PENDING = 'Pendente',
  IN_REVIEW = 'Em Revisão',
  APPROVED = 'Aprovado',
  REJECTED = 'Rejeitado',
  CHANGES_REQUESTED = 'Com Alterações',
  PUBLISHED = 'Publicado'
}

export enum ProductionStage {
  IDEAS = 'Ideias',
  CREATION = 'Criação',
  REVIEW = 'Revisão',
  REVISION = 'Alteração',
  APPROVAL = 'Aprovação'
}

export type ContentType = 'reels' | 'carrossel' | 'fixo' | 'stories' | 'live' | 'image' | 'video' | 'text' | 'document';

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  status: ContentStatus;
  stage?: ProductionStage;
  url: string;
  dueDate: string;
  creationDate?: string;
  clientId?: string;
  version: number;
  comments: Comment[];
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface AIAgent {
  id: string;
  client_id: string;
  name: string;
  role: string;
  context: string;
  created_at?: string;
}

export interface ClientNiche {
  id: string;
  name: string;
  email?: string;
  niche: string;
  description: string;
  primaryColor: string;
  instagram?: string;
  phone?: string;
  ai_context?: string; 
  ai_agent_name?: string; 
  ai_agent_role?: string; 
  google_locker_studio_link?: string; 
}

export interface AdMetric {
  date: string;
  investment: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
}

export interface PerformanceSummary {
  totalInvestment: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalRevenue: number;
  avgCTR: number;
  avgCPA: number;
  avgROAS: number;
}
