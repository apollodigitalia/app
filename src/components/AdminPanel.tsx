
import React, { useState, useEffect } from 'react';
import { ClientNiche } from '../types/types';
import { Icons } from '../constants/constants';
import ClientManagementTab from './admin/ClientManagementTab';
import LeadManagementTab from './admin/LeadManagementTab';
import AiAgentsTab from './admin/AiAgentsTab';
import UserManagementTab from './admin/UserManagementTab';
import { supabase } from '../services/supabaseService';

interface AdminPanelProps {
  clients: ClientNiche[];
  activeClient: ClientNiche;
  onSwitchClient: (client: ClientNiche) => void;
  onRefreshClients: () => Promise<void>;
  userRole: string;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ clients, activeClient, onSwitchClient, onRefreshClients, userRole }) => {
  const [activeCategory, setActiveCategory] = useState<'comercial' | 'administration'>('comercial');
  const [activeTab, setActiveTab] = useState<string>('clients');
  const [pendingLeadsCount, setPendingLeadsCount] = useState(0);
  const [rejectedLeadsCount, setRejectedLeadsCount] = useState(0);
  const [allLeads, setAllLeads] = useState<any[]>([]);

  const isAgencyAdmin = userRole === 'agency_admin';

  useEffect(() => {
    if (isAgencyAdmin) {
      fetchLeadCounts();
    }
  }, [isAgencyAdmin]);

  // Sincroniza a aba ativa ao trocar de categoria
  useEffect(() => {
    if (activeCategory === 'comercial') {
      setActiveTab('clients');
    } else {
      setActiveTab('aiAgents');
    }
  }, [activeCategory]);

  const fetchLeadCounts = async () => {
    try {
      const { data: leads, error } = await supabase
        .from('leads')
        .select('*');
      
      if (error) throw error;
      
      const pending = leads?.filter(lead => lead.status === 'Pendente') || [];
      const rejected = leads?.filter(lead => lead.status === 'Rejeitado') || [];
      
      setAllLeads(leads || []);
      setPendingLeadsCount(pending.length);
      setRejectedLeadsCount(rejected.length);
    } catch (err: any) {
      const msg = err?.message || JSON.stringify(err);
      console.error("Erro ao carregar contagem de leads:", msg);
    }
  };

  const TabButton = ({ id, label, count, icon: Icon }: { id: string, label: string, count?: number, icon?: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`relative px-4 py-3 sm:px-6 sm:py-4 text-[10px] font-black tracking-widest transition-all border-b-4 focus:outline-none flex items-center gap-2
        ${
          activeTab === id
            ? 'text-indigo-600 border-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
            : 'text-slate-400 border-transparent hover:text-slate-600 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
        }
      `}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {label} 
      {count !== undefined && count > 0 && (
        <span className="ml-1 px-1.5 py-0.5 text-[9px] bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-lg">
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tighter italic">Gestão Interna</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Controle de operações, inteligência e usuários da agência.</p>
        </div>

        {/* Seletor de Categoria Principal */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-full md:w-auto shadow-inner">
          <button
            onClick={() => setActiveCategory('comercial')}
            className={`flex-1 md:flex-none px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 ${activeCategory === 'comercial' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            Comercial
          </button>
          <button
            onClick={() => setActiveCategory('administration')}
            className={`flex-1 md:flex-none px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 ${activeCategory === 'administration' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            Administração
          </button>
        </div>
      </div>

      {/* Sub-abas baseadas na Categoria */}
      <div className="flex justify-start border-b border-slate-100 dark:border-slate-800 pb-0 overflow-x-auto custom-scrollbar scrollbar-hide">
        <div className="flex flex-nowrap gap-1">
          {activeCategory === 'comercial' ? (
            <>
              <TabButton id="clients" label="CLIENTES" count={clients.length} />
              <TabButton id="pendingLeads" label="SOLICITAÇÕES" count={pendingLeadsCount} />
              <TabButton id="rejectedLeads" label="NEGADOS" count={rejectedLeadsCount} />
            </>
          ) : (
            <>
              <TabButton id="aiAgents" label="AGENTES IA" icon={Icons.AIAssistant} />
              <TabButton id="users" label="USUÁRIOS" icon={Icons.Settings} />
            </>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[500px]">
        <div className="p-8">
          {activeCategory === 'comercial' && (
            <div className="animate-in fade-in slide-in-from-left-4 duration-300">
              {activeTab === 'clients' && (
                <ClientManagementTab 
                  clients={clients} 
                  onSwitchClient={onSwitchClient} 
                  onRefreshClients={onRefreshClients} 
                  userRole={userRole} 
                />
              )}
              {activeTab === 'pendingLeads' && (
                <LeadManagementTab 
                  userRole={userRole} 
                  leadStatusFilter="Pendente"
                  leadsData={allLeads.filter(lead => lead.status === 'Pendente')}
                  onLeadsUpdated={fetchLeadCounts}
                />
              )}
              {activeTab === 'rejectedLeads' && (
                <LeadManagementTab 
                  userRole={userRole} 
                  leadStatusFilter="Rejeitado"
                  leadsData={allLeads.filter(lead => lead.status === 'Rejeitado')}
                  onLeadsUpdated={fetchLeadCounts}
                />
              )}
            </div>
          )}

          {activeCategory === 'administration' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              {activeTab === 'aiAgents' && (
                <AiAgentsTab 
                  clients={clients} 
                  onRefreshClients={onRefreshClients} 
                />
              )}
              {activeTab === 'users' && (
                <UserManagementTab clients={clients} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
