

import React from 'react';
import { Icons } from '../../constants/constants';

interface CreateClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  loading: boolean;
  error: string | null;
  success: string | null;
  newClientName: string;
  setNewClientName: (name: string) => void;
  newClientEmail: string;
  setNewClientEmail: (email: string) => void;
  newClientNiche: string;
  setNewClientNiche: (niche: string) => void;
  newCustomNiche: string;
  setNewCustomNiche: (niche: string) => void;
  newClientIsOtherNiche: boolean;
  newClientInstagram: string;
  setNewClientInstagram: (instagram: string) => void;
  newClientPhone: string;
  setNewClientPhone: (phone: string) => void;
  newClientDescription: string;
  setNewClientDescription: (desc: string) => void;
  standardNiches: string[];
}

const CreateClientModal: React.FC<CreateClientModalProps> = ({
  isOpen, onClose, onSubmit, loading, error, success,
  newClientName, setNewClientName,
  newClientEmail, setNewClientEmail,
  newClientNiche, setNewClientNiche,
  newCustomNiche, setNewCustomNiche,
  newClientIsOtherNiche,
  newClientInstagram, setNewClientInstagram,
  newClientPhone, setNewClientPhone,
  newClientDescription, setNewClientDescription,
  standardNiches,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-xl max-h-[90vh] shadow-2xl border border-white/10 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start flex-shrink-0">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase"> {/* Removed italic */}
              Novo Cliente Ativo
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Crie um novo cliente e vincule um administrador.</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <Icons.Close className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-8 space-y-6">
            {error && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-sm rounded-xl font-medium">
                {error}
              </div>
            )}
            {success && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-sm rounded-xl font-medium">
                {success}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="clientName" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nome da Empresa <span className="text-rose-500">*</span></label>
              <input 
                id="clientName"
                required
                type="text" 
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                placeholder="Nome Fantasia do Negócio"
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all font-bold placeholder:font-normal"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="clientEmail" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">E-mail Corporativo do Responsável <span className="text-rose-500">*</span></label>
              <input 
                id="clientEmail"
                required
                type="email" 
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                placeholder="E-mail do Admin da conta (deve ser um usuário existente)"
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
              />
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 ml-1">
                Certifique-se de que este e-mail já está cadastrado como usuário na plataforma (mesmo que como 'guest').
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="clientNiche" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nicho Estratégico <span className="text-rose-500">*</span></label>
              <select 
                id="clientNiche"
                required
                value={newClientNiche}
                onChange={(e) => setNewClientNiche(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all appearance-none"
              >
                {standardNiches.map(niche => (
                  <option key={niche} value={niche}>{niche}</option>
                ))}
              </select>
              {newClientIsOtherNiche && (
                <input 
                  required
                  type="text" 
                  placeholder="Especifique o nicho" 
                  value={newCustomNiche}
                  onChange={e => setNewCustomNCustomNiche(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-indigo-200 rounded-2xl outline-none text-sm dark:text-white transition-all mt-2"
                />
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="clientInstagram" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Instagram (@perfil)</label>
                <input 
                  id="clientInstagram"
                  type="text" 
                  value={newClientInstagram}
                  onChange={(e) => setNewClientInstagram(e.target.value)}
                  placeholder="@seuperfil"
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="clientPhone" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Telefone / WhatsApp</label>
                <input 
                  id="clientPhone"
                  type="tel" 
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="clientDescription" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Descrição / Observações</label>
              <textarea 
                id="clientDescription"
                value={newClientDescription}
                onChange={(e) => setNewClientDescription(e.target.value)}
                placeholder="Informações adicionais sobre o cliente..."
                rows={3}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all resize-y"
              />
            </div>
          </div>

          <div className="px-8 pb-8 pt-4 flex flex-col sm:flex-row gap-3 flex-shrink-0">
             <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
             >
               Cancelar
             </button>
             <button 
              type="submit"
              disabled={loading}
              className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2"
             >
               {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'Criar Cliente'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateClientModal;
