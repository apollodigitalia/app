

import React from 'react';
import { Icons } from '../../constants/constants';

interface LeadDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadData: any | null;
  onPromote: (lead: any) => Promise<void>;
  onReject: (lead: any) => Promise<void>;
  onWhatsApp: (lead: any) => void;
  loading: boolean;
  isRejectedTab?: boolean; // New prop to indicate if it's from the rejected leads tab
}

const LeadDetailsModal: React.FC<LeadDetailsModalProps> = ({
  isOpen, onClose, leadData, onPromote, onReject, onWhatsApp, loading, isRejectedTab
}) => {
  if (!isOpen || !leadData) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-xl shadow-2xl animate-in zoom-in-95 duration-200 border border-white/10 overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start">
          <div>
            <span className={`px-3 py-1 ${isRejectedTab ? 'bg-rose-600' : 'bg-indigo-600'} text-white text-[10px] font-black uppercase tracking-widest rounded-full inline-block mb-3`}>
              {isRejectedTab ? 'Lead Rejeitado' : 'Nova Solicitação'}
            </span>
            <p className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-1">{leadData.full_name}</p>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{leadData.company_name}</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <Icons.Close className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nicho do Negócio</label>
              <p className="font-bold text-slate-800 dark:text-slate-200">{leadData.business_type}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">WhatsApp</label>
              <p className="font-bold text-slate-800 dark:text-slate-200">{leadData.phone}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Instagram</label>
              <p className="font-bold text-indigo-600">{leadData.instagram}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">E-mail</label>
              <p className="font-bold text-slate-800 dark:text-slate-200">{leadData.email}</p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3">
            <button 
              type="button"
              onClick={() => onWhatsApp(leadData)}
              disabled={loading}
              className="flex flex-col items-center justify-center p-4 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl hover:bg-emerald-100 transition-all group"
            >
              <svg className="w-5 h-5 mb-2 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72 0 3.412.433 4.903.433 6.563 0 11.897-5.335 11.9-11.894a11.856 11.856 0 00-3.414-8.414"/></svg>
              <span className="text-[10px] font-black uppercase tracking-widest">Falar</span>
            </button>
            
            <button 
              type="button"
              onClick={() => onReject(leadData)}
              disabled={loading || isRejectedTab} // Disable if from rejected tab
              className={`flex flex-col items-center justify-center p-4 rounded-2xl hover:bg-rose-100 transition-all group 
                ${isRejectedTab 
                  ? 'bg-slate-50 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700'
                  : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 border border-rose-100 dark:border-rose-900/50'}`}
            >
              <Icons.Close className="w-5 h-5 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest">Negar</span>
            </button>

            <button 
              type="button"
              onClick={() => onPromote(leadData)}
              disabled={loading || isRejectedTab} // Disable if from rejected tab
              className={`flex flex-col items-center justify-center p-4 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 dark:shadow-none group disabled:opacity-50
                ${isRejectedTab 
                  ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed' 
                  : 'bg-indigo-600'}`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                   <svg className="w-5 h-5 mb-2 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 12 2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>
                   <span className="text-[10px] font-black uppercase tracking-widest">Aceitar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailsModal;
