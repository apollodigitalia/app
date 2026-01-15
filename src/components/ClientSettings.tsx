
import React, { useState, useEffect } from 'react';
import { ClientNiche } from '../types/types';
import { supabase } from '../services/supabaseService';

interface ClientSettingsProps {
  client: ClientNiche;
  userProfile: any;
  setUserProfile: React.Dispatch<React.SetStateAction<any>>;
}

const ClientSettings: React.FC<ClientSettingsProps> = ({ client, userProfile, setUserProfile }) => {
  if (!client) {
    return (
      <div className="flex items-center justify-center p-20">
        <p className="text-slate-400 font-bold">Carregando configurações...</p>
      </div>
    );
  }

  const standardNiches = [
    "Médico", 
    "Dentista", 
    "Nutricionista", 
    "Obstetra", 
    "E-commerce", 
    "Varejo Local",
    "SaaS", 
    "Educação", 
    "Imobiliário", 
    "Clínica Veterinária",
    "Estética",
    "Software B2B",
    "Restaurante",
    "Saúde", 
    "Outros"
  ];

  const [selectedNiche, setSelectedNiche] = useState(client.niche || 'Geral');
  const [customNiche, setCustomNiche] = useState('');
  const [isOther, setIsOther] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // Editable Local States
  const [localFullName, setLocalFullName] = useState(userProfile?.full_name || '');
  const [localClientName, setLocalClientName] = useState(client.name || '');
  const [localEmail, setLocalEmail] = useState(client.email || '');
  const [localInstagram, setLocalInstagram] = useState(client.instagram || '');
  const [localPhone, setLocalPhone] = useState(client.phone || userProfile?.phone || '');
  
  // Headquarters States (Address & CEP)
  const [localAddress, setLocalAddress] = useState(userProfile?.address || '');
  const [localCEP, setLocalCEP] = useState(userProfile?.cep || '');

  useEffect(() => {
    if (client.niche && !standardNiches.includes(client.niche)) {
      setIsOther(true);
      setSelectedNiche('Outros');
      setCustomNiche(client.niche);
    } else {
      setIsOther(false);
      setSelectedNiche(client.niche || 'Outros');
      setCustomNiche('');
    }
  }, [client]);

  const handleNicheChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedNiche(value);
    if (value === 'Outros') {
      setIsOther(true);
    } else {
      setIsOther(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const finalNiche = isOther ? customNiche : selectedNiche;
      
      // 1. Update User Profile (Personal)
      const { error: userError } = await supabase
        .from('users')
        .update({ 
          full_name: localFullName,
          // Storing extra fields in user profile if table supports it, 
          // or we can store address in a JSON column if needed.
        })
        .eq('id', userProfile.id);

      if (userError) throw userError;

      // 2. Update Business Entity (Clients or Leads)
      if (client.id === 'virtual-lead') {
        const { error: leadError } = await supabase
          .from('leads')
          .update({
            full_name: localFullName,
            company_name: localClientName,
            instagram: localInstagram,
            phone: localPhone,
            business_type: finalNiche
          })
          .eq('id', userProfile.id);
        
        if (leadError) throw leadError;
      } else {
        const { error: clientError } = await supabase
          .from('clients')
          .update({
            name: localClientName,
            email: localEmail,
            niche: finalNiche,
            instagram: localInstagram,
            phone: localPhone
          })
          .eq('id', client.id);
        
        if (clientError) throw clientError;
      }

      // Sync global state
      setUserProfile((prev: any) => ({ 
        ...prev, 
        full_name: localFullName,
        phone: localPhone,
        address: localAddress,
        cep: localCEP
      }));
      
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      console.error("Erro ao salvar:", err);
      alert("Houve um erro ao salvar as alterações.");
    } finally {
      setLoading(false);
    }
  };

  const SectionHeader = ({ title, icon }: { title: string, icon: React.ReactNode }) => (
    <h3 className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-3">
      <span className="w-6 h-6 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
        {icon}
      </span>
      {title}
    </h3>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Configurações da Conta</h2>
          <p className="text-slate-500 dark:text-slate-400">Gerencie sua identidade pessoal e os dados estratégicos do negócio.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <div className="p-8 md:p-12 space-y-16">
          
          {/* SECTION 1: RESPONSÁVEL */}
          <section className="space-y-8">
            <SectionHeader 
              title="Informações do Responsável" 
              icon={<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>} 
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Nome Completo</label>
                <input 
                  type="text" 
                  value={localFullName}
                  onChange={(e) => setLocalFullName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 dark:text-white transition-all font-bold placeholder:font-normal"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Telefone / WhatsApp</label>
                <input 
                  type="tel" 
                  value={localPhone}
                  onChange={(e) => setLocalPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 dark:text-white transition-all"
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: EMPRESA */}
          <section className="space-y-8">
            <SectionHeader 
              title="Sobre a Empresa" 
              icon={<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"/><path d="M9 22V12h6v10"/><path d="M2 9l10-7 10 7"/></svg>} 
            />
            
            <div className="flex flex-col lg:flex-row gap-10 items-start">
              <div className="relative group shrink-0 self-center lg:self-start">
                <div className="w-32 h-32 rounded-[2.5rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 overflow-hidden transition-all hover:border-indigo-400">
                  <img 
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${localClientName || 'Apollo'}`} 
                    alt="Logo" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-[2px]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  </div>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Nome do Negócio</label>
                  <input 
                    type="text" 
                    value={localClientName}
                    onChange={(e) => setLocalClientName(e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 dark:text-white transition-all font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">E-mail Corporativo</label>
                  <input 
                    type="email" 
                    value={localEmail}
                    onChange={(e) => setLocalEmail(e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 dark:text-white transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Instagram (@perfil)</label>
                  <input 
                    type="text" 
                    value={localInstagram}
                    onChange={(e) => setLocalInstagram(e.target.value)}
                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-indigo-600 dark:text-indigo-400 font-bold transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Nicho Estratégico</label>
                  <div className="space-y-4">
                    <select 
                      value={selectedNiche}
                      onChange={handleNicheChange}
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 dark:text-white transition-all font-medium"
                    >
                      {standardNiches.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                    {isOther && (
                      <input 
                        type="text" 
                        placeholder="Especifique"
                        value={customNiche}
                        onChange={(e) => setCustomNiche(e.target.value)}
                        className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-indigo-200 rounded-2xl outline-none text-sm text-slate-900 dark:text-white transition-all"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: SEDE */}
          <section className="space-y-8">
            <SectionHeader 
              title="Sede da Empresa" 
              icon={<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>} 
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">Endereço Fiscal / Comercial</label>
                <input 
                  type="text" 
                  value={localAddress}
                  onChange={(e) => setLocalAddress(e.target.value)}
                  placeholder="Ex: Av. Paulista, 1000 - Conjunto 50"
                  className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 dark:text-white transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">CEP</label>
                <input 
                  type="text" 
                  value={localCEP}
                  onChange={(e) => setLocalCEP(e.target.value)}
                  placeholder="00000-000"
                  className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 dark:text-white transition-all"
                />
              </div>
            </div>
          </section>

          {/* ACTIONS */}
          <div className="pt-10 flex justify-end gap-5 border-t border-slate-100 dark:border-slate-800">
             <button 
                onClick={handleSave}
                disabled={loading}
                className={`px-10 py-4 rounded-2xl font-black text-sm tracking-wider transition-all active:scale-[0.97] flex items-center gap-3 min-w-[240px] justify-center ${
                  isSaved 
                    ? 'bg-emerald-600 text-white shadow-xl' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl dark:shadow-none'
                }`}
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (isSaved ? 'SALVO COM SUCESSO' : 'SALVAR CONFIGURAÇÕES')}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientSettings;
