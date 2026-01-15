
import React, { useState, useEffect } from 'react';
import { ClientNiche, AIAgent } from '../../types/types';
import { Icons } from '../../constants/constants';
import { supabase } from '../../services/supabaseService';

interface AiAgentsTabProps {
  clients: ClientNiche[];
  onRefreshClients: () => Promise<void>;
}

const AiAgentsTab: React.FC<AiAgentsTabProps> = ({ clients }) => {
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoadingId, setDeleteLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [activeClientId, setActiveClientId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState<AIAgent | null>(null);
  const [editingAgent, setEditingAgent] = useState<AIAgent | null>(null);
  
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formContext, setFormContext] = useState('');

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('ai_agents')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (fetchError) throw fetchError;
      setAgents(data || []);
    } catch (err: any) {
      console.error("Erro ao carregar agentes:", err);
      setError(err?.message || "Falha na conexão com o banco de dados.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (clientId: string, agent?: AIAgent) => {
    setActiveClientId(clientId);
    if (agent) {
      setEditingAgent(agent);
      setFormName(agent.name);
      setFormRole(agent.role);
      setFormContext(agent.context);
    } else {
      setEditingAgent(null);
      setFormName('');
      setFormRole('');
      setFormContext('');
    }
    setShowModal(true);
  };

  const handleSaveAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClientId || loading) return;
    setLoading(true);

    try {
      if (editingAgent) {
        const { error: updateError } = await supabase
          .from('ai_agents')
          .update({
            name: formName,
            role: formRole,
            context: formContext
          })
          .eq('id', editingAgent.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('ai_agents')
          .insert([{
            client_id: activeClientId,
            name: formName,
            role: formRole,
            context: formContext
          }]);
        if (insertError) throw insertError;
      }
      
      await fetchAgents();
      setShowModal(false);
    } catch (err: any) {
      alert(`Falha ao salvar agente: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!agentToDelete || deleteLoadingId) return;
    setDeleteLoadingId(agentToDelete.id);
    
    try {
      const { error: deleteError } = await supabase
        .from('ai_agents')
        .delete()
        .eq('id', agentToDelete.id);
      
      if (deleteError) throw deleteError;
      
      setAgents(prev => prev.filter(a => a.id !== agentToDelete.id));
      setAgentToDelete(null);
    } catch (err: any) {
      console.error("Erro fatal ao deletar agente:", err);
      alert(`Erro ao deletar: ${err.message || "Verifique se você tem permissão de DELETE no Supabase."}`);
    } finally {
      setDeleteLoadingId(null);
    }
  };

  if (error) {
    return (
      <div className="p-10 text-center bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 rounded-[2.5rem]">
        <Icons.Status className="w-12 h-12 text-rose-600 mx-auto mb-6" />
        <h3 className="text-xl font-black text-rose-900 dark:text-rose-200 uppercase mb-2">Erro de Sincronia</h3>
        <p className="text-sm text-rose-700 dark:text-rose-400 mb-6">{error}</p>
        <button onClick={fetchAgents} className="px-8 py-3 bg-rose-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest">Recarregar</button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200 dark:shadow-none">
           <Icons.AIAssistant className="w-7 h-7" />
        </div>
        <div>
           <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Fábrica de Agentes IA</h3>
           <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Configure personas estratégicas exclusivas para cada workspace.</p>
        </div>
      </div>

      <div className="space-y-12">
        {clients.map(client => (
          <div key={client.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="px-8 py-6 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-800 flex items-center justify-center text-white font-black text-xs uppercase tracking-tighter">
                  {client.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white uppercase text-sm tracking-tighter">{client.name}</h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none">{client.niche}</p>
                </div>
              </div>
              <button 
                onClick={() => handleOpenModal(client.id)}
                className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                <Icons.Logo className="w-4 h-4 text-white" />
                Novo Agente
              </button>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {agents.filter(a => a.client_id === client.id).map(agent => (
                  <div key={agent.id} className="group relative bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 p-6 rounded-[2rem] hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col shadow-sm">
                    <div className="flex justify-between items-start mb-5">
                      <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden p-1 shadow-sm transition-transform group-hover:scale-105">
                        <img 
                          src={`https://api.dicebear.com/7.x/bottts/svg?seed=${agent.name}&backgroundColor=6366f1`} 
                          alt="AI Avatar" 
                          className="w-full h-full object-cover rounded-xl"
                        />
                      </div>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => handleOpenModal(client.id, agent)}
                          className="p-2.5 bg-white dark:bg-slate-900 text-slate-400 hover:text-indigo-600 rounded-xl transition-all shadow-sm border border-slate-100 dark:border-slate-800"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                        </button>
                        <button 
                          onClick={() => setAgentToDelete(agent)}
                          className="p-2.5 bg-white dark:bg-slate-900 text-slate-400 hover:text-rose-600 rounded-xl transition-all shadow-sm border border-slate-100 dark:border-slate-800"
                        >
                          <Icons.Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <h5 className="font-bold text-slate-900 dark:text-white text-base mb-1">{agent.name}</h5>
                    <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-[0.1em] mb-4">{agent.role}</p>
                    
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4 flex-1 italic">
                      "{agent.context || 'Sem instruções específicas.'}"
                    </p>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                       <span className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest">Active Core</span>
                       <div className="flex gap-1">
                          <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>
                          <div className="w-1 h-1 bg-indigo-500/50 rounded-full"></div>
                       </div>
                    </div>
                  </div>
                ))}
                {agents.filter(a => a.client_id === client.id).length === 0 && (
                  <div className="col-span-full py-10 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Nenhum Agente Configurado</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL CRIAR/EDITAR AGENTE */}
      {showModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 border border-white/10 overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase italic">
                {editingAgent ? 'Ajustar Especialista' : 'Criar Nova Persona'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                <Icons.Close className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSaveAgent} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nome do Agente</label>
                <input 
                  required
                  type="text" 
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex: Consultor Apollo"
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Especialidade / Cargo</label>
                <input 
                  required
                  type="text" 
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  placeholder="Ex: Especialista em Copywriting de Vendas"
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Diretrizes e Contexto (Prompt)</label>
                <textarea 
                  required
                  value={formContext}
                  onChange={(e) => setFormContext(e.target.value)}
                  placeholder="Defina o comportamento, tom de voz e base de conhecimento deste agente..."
                  className="w-full h-40 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white resize-none leading-relaxed"
                />
              </div>

              <div className="pt-4 flex gap-3">
                 <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
                 >
                   Descartar
                 </button>
                 <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2"
                 >
                   {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (editingAgent ? 'Sincronizar' : 'Ativar Agente')}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO (DANGER ZONE) */}
      {agentToDelete && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-md shadow-2xl border border-rose-100 dark:border-rose-900/30 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-10 text-center">
              <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/30 rounded-[2rem] flex items-center justify-center text-rose-600 mx-auto mb-8 animate-bounce">
                <Icons.Trash className="w-10 h-10" />
              </div>
              
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase mb-4">Zona de Perigo</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                Você está prestes a deletar o agente <span className="font-bold text-slate-900 dark:text-white">"{agentToDelete.name}"</span>. 
                Esta ação é irreversível e removerá todo o cérebro estratégico configurado para este especialista.
              </p>

              <div className="space-y-3">
                 <button 
                  onClick={handleConfirmDelete}
                  disabled={!!deleteLoadingId}
                  className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-700 transition-all shadow-xl shadow-rose-200 dark:shadow-none flex items-center justify-center gap-2"
                 >
                   {deleteLoadingId ? (
                     <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                   ) : 'Sim, Deletar Agora'}
                 </button>
                 <button 
                  onClick={() => setAgentToDelete(null)}
                  disabled={!!deleteLoadingId}
                  className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                 >
                   Cancelar
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiAgentsTab;
