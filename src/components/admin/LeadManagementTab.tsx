

import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseService';
import { Icons } from '../../constants/constants';
import LeadDetailsModal from './LeadDetailsModal';

interface LeadManagementTabProps {
  userRole: string;
  leadStatusFilter: 'Pendente' | 'Rejeitado'; // New prop to filter leads
  leadsData: any[]; // New prop to receive filtered leads
  onLeadsUpdated: () => void; // Callback to notify parent of changes
}

const LeadManagementTab: React.FC<LeadManagementTabProps> = ({ userRole, leadStatusFilter, leadsData, onLeadsUpdated }) => {
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [loadingAction, setLoadingAction] = useState(false); // For promote/reject actions

  const isAgencyAdmin = userRole === 'agency_admin';

  // Use leadsData directly, no internal fetch needed
  const leads = leadsData;

  const handlePromoteLead = async (lead: any) => {
    if (loadingAction) return;
    setLoadingAction(true);
    try {
      // 1. Criar o cliente oficial na tabela 'clients'
      const { data: newClient, error: clientError } = await supabase
        .from('clients')
        .insert({
          name: lead.company_name || lead.full_name,
          email: lead.email,
          niche: lead.business_type,
          description: `Cliente vindo do Instagram: ${lead.instagram}`,
          phone: lead.phone,
          instagram: lead.instagram
        })
        .select()
        .single();

      if (clientError) throw clientError;

      // 2. Atualizar o registro do Usuário na tabela 'users' para torná-lo 'client_admin'
      const { error: userError } = await supabase
        .from('users')
        .update({
          role: 'client_admin',
          client_id: newClient.id,
        })
        .eq('id', lead.id);

      if (userError) throw userError;

      // 3. Marcar o registro na tabela 'leads' como 'Convertido'
      const { error: leadUpdateError } = await supabase
        .from('leads')
        .update({ status: 'Convertido' })
        .eq('id', lead.id);

      if (leadUpdateError) throw leadUpdateError;
      
      setSelectedLead(null); // Close modal after action
      onLeadsUpdated(); // Notify parent to refresh counts and data
      
      alert(`${lead.full_name} foi promovido e agora possui um Workspace ativo!`);
    } catch (err: any) {
      console.error("Erro detalhado na promoção:", err);
      alert(`Falha na promoção: ${err.message || 'Erro inesperado'}`);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleRejectLead = async (lead: any) => {
    if (!confirm(`Tem certeza que deseja recusar o lead de ${lead.full_name}?`)) return;
    if (loadingAction) return;
    setLoadingAction(true);
    try {
      const { error } = await supabase
        .from('leads')
        .update({ status: 'Rejeitado' })
        .eq('id', lead.id);
      
      if (error) throw error;
      
      setSelectedLead(null); // Close modal after action
      onLeadsUpdated(); // Notify parent to refresh counts and data
    } catch (err: any) {
      alert(`Erro ao rejeitar: ${err.message}`);
    } finally {
      setLoadingAction(false);
    }
  };

  const openWhatsApp = (lead: any, event?: React.MouseEvent) => {
    event?.stopPropagation(); // Prevent opening lead details modal if clicked from card button
    const phone = lead.phone?.replace(/\D/g, '');
    const message = encodeURIComponent(`Olá ${lead.full_name}, aqui é da Apollo Digital! Recebemos sua solicitação de análise e gostaríamos de conversar sobre a escala do seu negócio.`);
    window.open(`https://wa.me/55${phone}?text=${message}`, '_blank');
  };

  const isRejectedTab = leadStatusFilter === 'Rejeitado';

  return (
    <div className="space-y-4">
      {leads.length === 0 ? (
        <div className="p-8 text-center text-slate-400 italic">
          {isRejectedTab ? 'Nenhum lead rejeitado.' : 'Nenhum lead pendente.'}
        </div>
      ) : (
        <>
          {/* Tabela para desktop e tablet */}
          <div className="overflow-x-auto hidden lg:block">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-400 font-bold uppercase text-[10px] tracking-widest border-b border-slate-50 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3">Contato</th>
                  <th className="px-6 py-3">Empresa</th>
                  <th className="px-6 py-3">Nicho</th>
                  <th className="px-6 py-3">Instagram</th>
                  {!isRejectedTab && <th className="px-6 py-3 text-right">Ações</th>} {/* Hide actions for rejected leads */}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leads.map(lead => (
                  <tr 
                    key={lead.id} 
                    onClick={() => setSelectedLead(lead)} // Open modal on row click
                    className="group hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-5">
                      <p className="font-bold text-slate-900 dark:text-white">{lead.full_name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{lead.email}</p>
                    </td>
                    <td className="px-6 py-5 dark:text-slate-300">{lead.company_name}</td>
                    <td className="px-6 py-5 dark:text-slate-300">{lead.business_type}</td>
                    <td className="px-6 py-5">
                      <a 
                        href={`https://instagram.com/${lead.instagram.replace('@', '')}`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        onClick={(e) => e.stopPropagation()} // Prevent modal from opening
                        className="text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        @{lead.instagram.replace('@', '')}
                      </a>
                    </td>
                    {!isRejectedTab && ( // Conditionally render actions
                      <td className="px-6 py-5 text-right space-x-2 flex justify-end">
                        <button onClick={(e) => openWhatsApp(lead, e)} className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors" title="WhatsApp">
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18.4 4.1C16.9 2.4 14.7 1.2 12 1.2s-4.9 1.2-6.4 2.9C4.1 5.6 3.1 7.4 3.1 9.3c0 1.9.9 3.7 2.4 5.4l5.9 5.9c.4.4.9.6 1.4.6s1-.2 1.4-.6l5.9-5.9c1.5-1.7 2.4-3.5 2.4-5.4 0-1.9-.9-3.7-2.4-5.4zM12 18l-5.9-5.9c-1.5-1.7-2.4-3.5-2.4-5.4C3.7 5.6 4.7 3.8 6.4 2.1c1.5-1.7 3.7-2.9 6.4-2.9s4.9 1.2 6.4 2.9c1.7 1.7 2.6 3.5 2.6 5.4 0 1.9-.9 3.7-2.4 5.4L12 18z"/><path d="M12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handlePromoteLead(lead); }} className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors" title="Promover">
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l-8 4v8c0 4.8 3.2 8.5 8 10 4.8-1.5 8-5.2 8-10V6l-8-4z"/><path d="m9 12 2 2 4-4"/></svg>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleRejectLead(lead); }} className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 transition-colors" title="Rejeitar">
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards para mobile (REFINADOS) */}
          <div className="lg:hidden space-y-4">
            {leads.map(lead => (
              <div 
                key={lead.id} 
                onClick={() => setSelectedLead(lead)} // Open modal on card click
                className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
              >
                <div className="flex justify-between items-start mb-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <h4 className="font-black text-slate-900 dark:text-white text-lg leading-tight">{lead.full_name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Solicitado em: {new Date(lead.created_at).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <span className={`px-2 py-1 ${isRejectedTab ? 'bg-rose-100 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'} rounded-lg text-[10px] font-bold uppercase tracking-wider flex-shrink-0`}>
                    {lead.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm text-slate-700 dark:text-slate-300 mb-6">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Empresa</label>
                    <p className="font-medium">{lead.company_name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Nicho</label>
                    <p className="font-medium">{lead.business_type || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">E-mail</label>
                    <p className="font-medium">{lead.email || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Telefone</label>
                    <p className="font-medium">{lead.phone || 'N/A'}</p>
                  </div>
                  <div className="space-y-1 col-span-full">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Instagram</label>
                    {lead.instagram ? (
                      <a href={`https://instagram.com/${lead.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.5" y1="6.5" y2="6.5"/></svg>
                        @{lead.instagram.replace('@', '')}
                      </a>
                    ) : (
                      <p className="font-medium">N/A</p>
                    )}
                  </div>
                </div>
                {!isRejectedTab && ( // Conditionally render actions
                  <div className="flex flex-col gap-2 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <button onClick={(e) => openWhatsApp(lead, e)} className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors flex items-center justify-center gap-2 font-bold text-xs uppercase" title="WhatsApp">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18.4 4.1C16.9 2.4 14.7 1.2 12 1.2s-4.9 1.2-6.4 2.9C4.1 5.6 3.1 7.4 3.1 9.3c0 1.9.9 3.7 2.4 5.4l5.9 5.9c.4.4.9.6 1.4.6s1-.2 1.4-.6l5.9-5.9c1.5-1.7 2.4-3.5 2.4-5.4 0-1.9-.9-3.7-2.4-5.4zM12 18l-5.9-5.9c-1.5-1.7-2.4-3.5-2.4-5.4C3.7 5.6 4.7 3.8 6.4 2.1c1.5-1.7 3.7-2.9 6.4-2.9s4.9 1.2 6.4 2.9c1.7 1.7 2.6 3.5 2.6 5.4 0 1.9-.9 3.7-2.4 5.4L12 18z"/><path d="M12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>
                        <span>Falar no WhatsApp</span>
                    </button>
                    <div className="flex gap-2">
                      <button onClick={(e) => { e.stopPropagation(); handleRejectLead(lead); }} className="flex-1 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 transition-colors font-bold text-xs uppercase">Rejeitar</button>
                      <button onClick={(e) => { e.stopPropagation(); handlePromoteLead(lead); }} className="flex-1 px-4 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-bold text-xs uppercase">Promover</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* LEAD DETAILS MODAL */}
      <LeadDetailsModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        leadData={selectedLead}
        onPromote={handlePromoteLead}
        onReject={handleRejectLead}
        onWhatsApp={openWhatsApp}
        loading={loadingAction}
        isRejectedTab={isRejectedTab} // Pass the tab status to modal for conditional rendering
      />
    </div>
  );
};

export default LeadManagementTab;
