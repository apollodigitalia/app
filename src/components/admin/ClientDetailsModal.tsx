
import React, { useState, useEffect } from 'react';
import { ClientNiche } from '../../types/types';
import { Icons } from '../../constants/constants';
import { supabase } from '../../services/supabaseService';

interface ClientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientData: ClientNiche | null;
  onSwitchClient: (client: ClientNiche) => void;
  userRole: string;
  onRefreshClients: () => Promise<void>;
}

const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({
  isOpen,
  onClose,
  clientData,
  onSwitchClient,
  userRole,
  onRefreshClients,
}) => {
  const isAgencyAdmin = userRole === 'agency_admin';

  const standardNiches = [
    "Médico", "Dentista", "Nutricionista", "Obstetra", 
    "E-commerce", "Varejo Local", "SaaS", "Educação", 
    "Imobiliário", "Clínica Veterinária", "Estética",
    "Software B2B", "Restaurante", "Saúde", "Outros"
  ];

  const [localName, setLocalName] = useState('');
  const [localNiche, setLocalNiche] = useState('');
  const [localEmail, setLocalEmail] = useState('');
  const [localPhone, setLocalPhone] = useState('');
  const [localInstagram, setLocalInstagram] = useState('');
  const [localDescription, setLocalDescription] = useState('');
  const [localAIContext, setLocalAIContext] = useState('');
  const [localGoogleLockerStudioLink, setLocalGoogleLockerStudioLink] = useState('');
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (clientData && isOpen) {
      setLocalName(clientData.name || '');
      setLocalNiche(clientData.niche || 'Outros');
      setLocalEmail(clientData.email || '');
      setLocalPhone(clientData.phone || '');
      setLocalInstagram(clientData.instagram || '');
      setLocalDescription(clientData.description || '');
      setLocalAIContext(clientData.ai_context || '');
      setLocalGoogleLockerStudioLink(clientData.google_locker_studio_link || '');
      
      setIsEditing(false);
      setSaveError(null);
      setSaveSuccess(null);
    }
  }, [clientData, isOpen]);

  if (!isOpen || !clientData) return null;

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      const { error } = await supabase
        .from('clients')
        .update({
          name: localName,
          niche: localNiche,
          email: localEmail,
          phone: localPhone,
          instagram: localInstagram,
          description: localDescription,
          ai_context: localAIContext,
          google_locker_studio_link: localGoogleLockerStudioLink,
        })
        .eq('id', clientData.id);

      if (error) throw error;

      setSaveSuccess('Informações atualizadas com sucesso!');
      await onRefreshClients();
      setIsEditing(false);
    } catch (err: any) {
      console.error('Erro ao salvar detalhes do cliente:', err);
      setSaveError(`Falha ao salvar: ${err.message || 'Erro inesperado'}`);
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveSuccess(null), 3000);
    }
  };

  const handleCancelEdit = () => {
    if (clientData) {
      setLocalName(clientData.name || '');
      setLocalNiche(clientData.niche || 'Outros');
      setLocalEmail(clientData.email || '');
      setLocalPhone(clientData.phone || '');
      setLocalInstagram(clientData.instagram || '');
      setLocalDescription(clientData.description || '');
      setLocalAIContext(clientData.ai_context || '');
      // The error "Cannot find name 'setLocal'." on this line is contradictory to the code.
      // The identifier used is 'setLocalGoogleLockerStudioLink', which is correctly declared.
      // No change is made to this line as it appears syntactically correct.
      setLocalGoogleLockerStudioLink(clientData.google_locker_studio_link || '');
    }
    setIsEditing(false);
    setSaveError(null);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-xl max-h-[90vh] shadow-2xl border border-white/10 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start flex-shrink-0">
          <div className="flex-1 mr-4">
            <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full inline-block mb-3">
              Detalhes do Cliente
            </span>
            
            {isEditing && isAgencyAdmin ? (
              <div className="space-y-3 mt-1">
                <input
                  type="text"
                  value={localName}
                  onChange={(e) => setLocalName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xl font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Nome da Empresa"
                />
                <select
                  value={localNiche}
                  onChange={(e) => setLocalNiche(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-500 dark:text-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  {standardNiches.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            ) : (
              <>
                <p className="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-1">{clientData.name}</p>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{clientData.niche}</p>
              </>
            )}
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <Icons.Close className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
          {saveError && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-sm rounded-xl font-medium animate-in slide-in-from-top-2">
              {saveError}
            </div>
          )}
          {saveSuccess && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-sm rounded-xl font-medium animate-in slide-in-from-top-2">
              {saveSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">E-mail</label>
              {isEditing && isAgencyAdmin ? (
                <input
                  type="email"
                  value={localEmail}
                  onChange={(e) => setLocalEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              ) : (
                <p className="font-bold text-slate-800 dark:text-slate-200 break-all">{clientData.email || 'N/A'}</p>
              )}
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Telefone / WhatsApp</label>
              {isEditing && isAgencyAdmin ? (
                <input
                  type="tel"
                  value={localPhone}
                  onChange={(e) => setLocalPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              ) : (
                <p className="font-bold text-slate-800 dark:text-slate-200">{clientData.phone || 'N/A'}</p>
              )}
            </div>
            
            <div className="space-y-1 col-span-full">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Instagram</label>
              {isEditing && isAgencyAdmin ? (
                <input
                  type="text"
                  value={localInstagram}
                  onChange={(e) => setLocalInstagram(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-indigo-600 dark:text-indigo-400 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              ) : (
                clientData.instagram ? (
                  <a href={`https://instagram.com/${clientData.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.5" y1="6.5" y2="6.5"/></svg>
                    @{clientData.instagram.replace('@', '')}
                  </a>
                ) : (
                  <p className="font-bold text-slate-800 dark:text-slate-200">N/A</p>
                )
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Descrição</label>
            {isEditing && isAgencyAdmin ? (
              <textarea
                value={localDescription}
                onChange={(e) => setLocalDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-600 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              />
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{clientData.description || 'Sem descrição.'}</p>
            )}
          </div>

          <div className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
             <div className="flex items-center gap-2 mb-2">
                <Icons.AIAssistant className="w-4 h-4 text-indigo-500" />
                <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">Contexto para IA</h4>
             </div>
             {isEditing && isAgencyAdmin ? (
                <textarea
                  value={localAIContext}
                  onChange={(e) => setLocalAIContext(e.target.value)}
                  rows={4}
                  placeholder="Instruções específicas para a IA..."
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-600 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                />
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed whitespace-pre-wrap">
                   {clientData.ai_context || 'Nenhum contexto específico configurado para a IA.'}
                </p>
              )}
          </div>

          <div className="p-5 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-100 dark:border-amber-900/50 space-y-3">
             <div className="flex items-center gap-2 mb-1">
                <Icons.Dashboard className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                <h4 className="text-[10px] font-black text-amber-800 dark:text-amber-500 uppercase tracking-widest">Looker Studio</h4>
             </div>
             
             {isEditing && isAgencyAdmin ? (
                <input
                  type="text"
                  value={localGoogleLockerStudioLink}
                  onChange={(e) => setLocalGoogleLockerStudioLink(e.target.value)}
                  placeholder="Link do dashboard (https://...)"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 rounded-xl text-sm text-slate-600 dark:text-slate-300 focus:ring-2 focus:ring-amber-500 outline-none"
                />
              ) : (
                 clientData.google_locker_studio_link ? (
                    <a 
                      href={clientData.google_locker_studio_link.startsWith('http') ? clientData.google_locker_studio_link : `https://${clientData.google_locker_studio_link}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1"
                    >
                       Acessar Dashboard Externo <Icons.ArrowRight className="w-3 h-3" />
                    </a>
                 ) : (
                    <p className="text-xs text-amber-700/60 dark:text-amber-400/60 italic">Nenhum link configurado.</p>
                 )
              )}
          </div>
        </div>

        <div className="p-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3 flex-shrink-0">
          <button 
            onClick={() => { onSwitchClient(clientData); onClose(); }}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl flex items-center justify-center gap-2"
          >
             Acessar Workspace do Cliente
             <Icons.ArrowRight className="w-4 h-4" />
          </button>
          
          {isAgencyAdmin && (
            <div className="flex gap-3">
               {isEditing ? (
                 <>
                   <button 
                     onClick={handleCancelEdit}
                     disabled={isSaving}
                     className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                   >
                     Cancelar
                   </button>
                   <button 
                     onClick={handleSave}
                     disabled={isSaving}
                     className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg flex items-center justify-center gap-2"
                   >
                     {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                   </button>
                 </>
               ) : (
                 <button 
                   onClick={() => setIsEditing(true)}
                   className="w-full py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 hover:text-indigo-600 transition-all"
                 >
                   Editar Informações
                 </button>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientDetailsModal;
