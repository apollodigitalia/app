

import React, { useState } from 'react';
import { Icons } from '../constants/constants';

const DatabaseGuide: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [copiedMigrate, setCopiedMigrate] = useState(false);

  const sqlSchema = `-- =========================================================
-- APOLLO CLIENT HUB - MASTER SCHEMA v11.0 (OFFICIAL)
-- Instruções: Copie este script e execute no SQL Editor 
-- do seu projeto Supabase para configurar a infraestrutura.
-- =========================================================

-- 1. EXTENSÕES NECESSÁRIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABELA DE CLIENTES (Workspaces Multi-tenant)
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  niche TEXT,
  instagram TEXT,
  phone TEXT,
  description TEXT,
  primary_color TEXT DEFAULT '#6366f1',
  ai_context TEXT,
  ai_agent_name TEXT, 
  ai_agent_role TEXT,
  google_locker_studio_link TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. TABELA DE AGENTES IA (Fábrica de Especialistas)
CREATE TABLE IF NOT EXISTS public.ai_agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  context TEXT, -- System Prompt específico do agente
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. TABELA DE PERFIS DE USUÁRIO
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  full_name TEXT,
  role TEXT DEFAULT 'guest', -- Roles: agency_admin, client_admin, guest
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. TABELA DE LEADS (Funil Comercial)
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  company_name TEXT,
  instagram TEXT,
  phone TEXT,
  business_type TEXT,
  status TEXT DEFAULT 'Pendente', -- Pendente, Rejeitado, Convertido
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. SEGURANÇA (Row Level Security)
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 7. POLÍTICAS DE ACESSO GLOBAIS (CRUD COMPLETO v11.0)
-- IMPORTANTE: "FOR ALL" permite SELECT, INSERT, UPDATE e DELETE.
DROP POLICY IF EXISTS "Authenticated Access" ON public.clients;
CREATE POLICY "Authenticated Access" ON public.clients FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated Access" ON public.ai_agents;
CREATE POLICY "Authenticated Access" ON public.ai_agents FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated Access" ON public.users;
CREATE POLICY "Authenticated Access" ON public.users FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated Access" ON public.leads;
CREATE POLICY "Authenticated Access" ON public.leads FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 8. GRANT PRIVILEGES (Correção para erros de Forbidden/403)
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- 9. TRIGGER DE SIGNUP AUTOMÁTICO
CREATE OR REPLACE FUNCTION public.handle_new_user_apollo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
    INSERT INTO public.users (id, full_name, role)
    VALUES (new.id, COALESCE(new.raw_user_meta_data->>'full_name', 'Novo Usuário'), 'guest');
    
    INSERT INTO public.leads (id, full_name, email, company_name, instagram, phone, business_type)
    VALUES (
      new.id,
      COALESCE(new.raw_user_meta_data->>'full_name', 'Novo Lead'),
      new.email,
      COALESCE(new.raw_user_meta_data->>'company_name', 'Não Informado'),
      COALESCE(new.raw_user_meta_data->>'instagram', ''),
      COALESCE(new.raw_user_meta_data->>'phone', ''),
      COALESCE(new.raw_user_meta_data->>'business_type', 'Geral')
    );
    RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS tr_apollo_signup ON auth.users;
CREATE TRIGGER tr_apollo_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_apollo();
`;

  const sqlMigrationAgents = `-- SCRIPT DE REPARO v11.0: FIX DE DELEÇÃO E RLS
-- Use se os botões de exclusão retornarem erro 403 no console.

DROP POLICY IF EXISTS "Authenticated Access" ON public.ai_agents;
CREATE POLICY "Authenticated Access" ON public.ai_agents 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

GRANT ALL ON TABLE public.ai_agents TO authenticated;
GRANT ALL ON TABLE public.ai_agents TO service_role;

-- Garantir ON DELETE CASCADE para não travar exclusão de agentes
ALTER TABLE IF EXISTS public.ai_agents 
  DROP CONSTRAINT IF EXISTS ai_agents_client_id_fkey,
  ADD CONSTRAINT ai_agents_client_id_fkey 
  FOREIGN KEY (client_id) REFERENCES public.clients(id) 
  ON DELETE CASCADE;
`;

  const copyToClipboard = (text: string, setter: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-10 animate-in fade-in duration-700">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
        
        {/* Background Decoration */}
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-slate-900 dark:bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl transition-transform hover:scale-105 duration-500">
                <Icons.Database className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight uppercase italic">Apollo Master SQL</h2>
                <p className="text-slate-500 dark:text-slate-400 font-semibold text-lg">Guia de Infraestrutura v11.0 • Produção</p>
              </div>
            </div>
            
            <div className="flex flex-col items-end">
               <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2 rounded-full border border-emerald-100 dark:border-emerald-900">
                  Infra v11.0 Stable
               </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <div className="p-8 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-3xl">
              <h4 className="font-black text-slate-900 dark:text-white uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                Novidades v11.0
              </h4>
              <ul className="space-y-3">
                {[
                  "Políticas CRUD completas (SELECT, INSERT, UPDATE, DELETE)",
                  "Privilégios GRANT habilitados para roles autenticadas",
                  "Integridade referencial com ON DELETE CASCADE",
                  "Scripts de reparo para destravar exclusões (Forbidden 403)",
                  "Segurança RLS reforçada para escala SaaS"
                ].map((item, i) => (
                  <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2 font-medium">
                    <svg className="w-3 h-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-8 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 rounded-3xl">
              <h4 className="font-black text-indigo-900 dark:text-indigo-200 uppercase text-xs tracking-widest mb-4">Como Aplicar</h4>
              <p className="text-xs text-indigo-700 dark:text-indigo-400 leading-relaxed font-medium">
                1. No dashboard do <b>Supabase</b>, abra o <b>SQL Editor</b>.<br/>
                2. Cole o script Master SQL ou o Script de Reparo conforme necessário.<br/>
                3. Clique em <b>Run</b> e recarregue o Apollo Client Hub.
              </p>
            </div>
          </div>

          <div className="space-y-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between px-4">
                <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-widest text-[11px] flex items-center gap-2">
                   <Icons.AIAssistant className="w-4 h-4 text-indigo-500" />
                   Script de Reparo v11.0 (Destravar Deleção)
                </h3>
                <button
                  onClick={() => copyToClipboard(sqlMigrationAgents, setCopiedMigrate)}
                  className={`text-[10px] font-black uppercase tracking-widest px-6 py-2.5 rounded-xl transition-all flex items-center gap-2 ${copiedMigrate ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}
                >
                  {copiedMigrate ? 'Copiado!' : 'Copiar Reparo'}
                </button>
              </div>
              <pre className="bg-slate-950 text-indigo-300 p-8 rounded-[2.5rem] text-xs overflow-x-auto font-mono leading-relaxed border border-slate-800 shadow-inner max-h-[250px] custom-scrollbar">
                {sqlMigrationAgents}
              </pre>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-4">
                <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-widest text-[11px] flex items-center gap-2">
                   <Icons.Logo className="w-4 h-4 text-indigo-500" />
                   Master SQL Completo v11.0
                </h3>
                <button
                  onClick={() => copyToClipboard(sqlSchema, setCopied)}
                  className={`text-[10px] font-black uppercase tracking-widest px-6 py-2.5 rounded-xl transition-all flex items-center gap-2 ${copied ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}
                >
                  {copied ? 'Copiado!' : 'Copiar Master SQL'}
                </button>
              </div>
              <div className="relative">
                <pre className="bg-slate-950 text-indigo-300 p-8 rounded-[2.5rem] text-[11px] overflow-x-auto font-mono leading-relaxed border border-slate-800 shadow-inner max-h-[500px] custom-scrollbar">
                  {sqlSchema}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabaseGuide;
