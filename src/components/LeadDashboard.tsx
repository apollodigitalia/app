
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseService';
import { Icons } from '../constants/constants';

interface LeadDashboardProps {
  userId: string;
  fullName: string;
}

const LeadDashboard: React.FC<LeadDashboardProps> = ({ userId, fullName }) => {
  const [leadData, setLeadData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeadInfo = async () => {
      try {
        const { data, error } = await supabase
          .from('leads')
          .select('*')
          .eq('id', userId)
          .single();
        
        if (data) setLeadData(data);
      } catch (err: any) {
        const msg = err?.message || JSON.stringify(err);
        console.error("Erro ao buscar dados do lead:", msg);
      } finally {
        setLoading(false);
      }
    };
    fetchLeadInfo();
  }, [userId]);

  const firstName = fullName?.split(' ')[0] || 'Empreendedor';

  const steps = [
    { title: 'Cadastro Realizado', desc: 'Sua solicitação entrou em nosso sistema.', status: 'complete', icon: '✅' },
    { title: 'Análise de Perfil', desc: 'Nossa equipe está validando seu nicho e Instagram.', status: 'current', icon: '🔍' },
    { title: 'Configuração de Workspace', desc: 'Criando seu dashboard de performance exclusivo.', status: 'pending', icon: '⚙️' },
    { title: 'Acesso Liberado', desc: 'Tudo pronto para escala de anúncios.', status: 'pending', icon: '🚀' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10 py-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Hero Welcome */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[3rem] p-10 text-white shadow-2xl">
        <div className="relative z-10">
          <h2 className="text-4xl font-black tracking-tight mb-4">Olá, {firstName}!</h2>
          <p className="text-indigo-100 text-lg max-w-2xl font-medium leading-relaxed">
            Estamos muito felizes com seu interesse no Apollo Hub. Sua conta está sendo processada por nossos estrategistas para garantir que seu ambiente de performance seja configurado perfeitamente.
          </p>
        </div>
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Progress Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-8 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
              <Icons.Status className="w-6 h-6 text-indigo-500" />
              Status da sua Aprovação
            </h3>
            
            <div className="space-y-10 relative">
              <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-800"></div>
              
              {steps.map((step, idx) => (
                <div key={idx} className="flex gap-6 relative z-10">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg transition-all ${
                    step.status === 'complete' ? 'bg-emerald-500 text-white' :
                    step.status === 'current' ? 'bg-indigo-600 text-white animate-pulse' :
                    'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}>
                    {step.status === 'complete' ? '✓' : idx + 1}
                  </div>
                  <div>
                    <h4 className={`font-black text-sm mb-1 ${step.status === 'pending' ? 'text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {step.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 rounded-3xl p-6 flex gap-4">
             <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
                <Icons.Clock className="w-6 h-6" />
             </div>
             <div>
                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200 mb-1">Tempo Médio de Espera</h4>
                <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                  Análises de perfil costumam levar entre 12h a 24h úteis. Você receberá um e-mail assim que seu acesso total for liberado.
                </p>
             </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
           <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-8 shadow-sm">
              <h3 className="font-black text-slate-900 dark:text-white mb-6 uppercase text-xs tracking-widest">Resumo do Cadastro</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Empresa</label>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{leadData?.company_name || '...'}</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Instagram</label>
                  <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{leadData?.instagram || '...'}</p>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Nicho</label>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{leadData?.business_type || '...'}</p>
                </div>
              </div>
              <hr className="my-6 border-slate-100 dark:border-slate-800" />
              <button 
                onClick={() => window.location.href = 'mailto:suporte@apollodigital.com'}
                className="w-full py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black text-slate-600 dark:text-slate-300 hover:bg-slate-100 transition-all"
              >
                Falar com Suporte
              </button>
           </div>

           <div className="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800 rounded-[2rem] p-6">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white mb-4">
                <Icons.AIAssistant className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-black text-indigo-900 dark:text-indigo-200 mb-2">Dica de Performance</h4>
              <p className="text-[11px] text-indigo-700 dark:text-indigo-400 leading-relaxed font-medium">
                Enquanto aguarda, certifique-se de que sua conta de anúncios (Meta/Google) possui uma forma de pagamento válida configurada. Isso agilizará nossa primeira campanha.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDashboard;
