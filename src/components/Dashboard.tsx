
import React, { useState, useEffect, useRef } from 'react';
import { AdMetric, PerformanceSummary } from '../types/types';
import { Icons } from '../constants/constants';

interface DashboardProps {
  data: AdMetric[];
  summary: PerformanceSummary;
  isDark?: boolean;
  lockerStudioLink?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ lockerStudioLink }) => {
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [userInitiatedLoad, setUserInitiatedLoad] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Reinicia o estado se o link mudar
  useEffect(() => {
    setIsIframeLoading(true);
    if (!isMobile) {
      setUserInitiatedLoad(true);
    }
  }, [lockerStudioLink, isMobile]);

  // Função para limpar o iframe da memória ao sair
  useEffect(() => {
    return () => {
      if (iframeRef.current) {
        iframeRef.current.src = "about:blank";
      }
    };
  }, []);

  const handleStartLoad = () => {
    setUserInitiatedLoad(true);
  };

  const finalLink = lockerStudioLink 
    ? (lockerStudioLink.includes('?') ? `${lockerStudioLink}&embed=true` : `${lockerStudioLink}?embed=true`)
    : null;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 flex-shrink-0">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase italic">Performance Hub</h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium">Análise estratégica avançada via Google Looker Studio.</p>
        </div>
        
        {isMobile && userInitiatedLoad && (
           <button 
            onClick={() => setUserInitiatedLoad(false)}
            className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1.5 rounded-full"
           >
             Minimizar Relatório
           </button>
        )}
      </div>

      <div className="w-full bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex-1 min-h-[60vh] md:min-h-[75vh] flex flex-col relative transition-all duration-500">
        {!lockerStudioLink ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 md:p-20 text-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-amber-50 dark:bg-amber-900/20 rounded-[2rem] flex items-center justify-center text-amber-600 mb-6">
              <Icons.Dashboard className="w-8 h-8 md:w-10 md:h-10" />
            </div>
            <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mb-2">Relatório em Configuração</h3>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-xs md:max-w-md mx-auto leading-relaxed">
              O link do dashboard ainda não foi vinculado. Entre em contato com seu gestor Apollo para ativar.
            </p>
          </div>
        ) : !userInitiatedLoad && isMobile ? (
          /* Placeholder Mobile Otimizado */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
             <div className="relative mb-8">
                <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-10 animate-pulse"></div>
                <div className="relative w-24 h-24 bg-white dark:bg-slate-800 rounded-3xl shadow-xl flex items-center justify-center border border-slate-100 dark:border-slate-700">
                   <Icons.Logo className="w-12 h-12 text-indigo-600" />
                </div>
                <div className="absolute -right-2 -bottom-2 w-8 h-8 bg-emerald-500 rounded-full border-4 border-white dark:border-slate-900 flex items-center justify-center text-white">
                   <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
                </div>
             </div>
             
             <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-3">Relatório de Performance</h3>
             <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-[240px] mx-auto leading-relaxed font-medium">
               Toque no botão abaixo para carregar os dados em tempo real. Esta ação consome mais memória.
             </p>
             
             <button 
               onClick={handleStartLoad}
               className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-200 dark:shadow-none active:scale-95 transition-all flex items-center gap-3"
             >
                <Icons.Dashboard className="w-4 h-4" />
                Carregar Dashboard
             </button>
             
             <div className="mt-12 flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sincronizado via Apollo Engine</span>
             </div>
          </div>
        ) : (
          /* Iframe Container Otimizado */
          <div className="flex-1 flex flex-col relative" style={{ willChange: 'transform' }}>
            {isIframeLoading && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white dark:bg-slate-900">
                 <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Estabelecendo conexão segura...</p>
              </div>
            )}
            <iframe
              ref={iframeRef}
              src={finalLink || ''}
              className={`w-full flex-1 border-none transition-opacity duration-1000 ${isIframeLoading ? 'opacity-0' : 'opacity-100'}`}
              onLoad={() => setIsIframeLoading(false)}
              allowFullScreen
              loading="lazy"
              sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            ></iframe>
          </div>
        )}
      </div>
      
      {/* Footer minimalista para evitar excesso de elementos durante o scroll */}
      <div className="flex justify-between items-center px-4 flex-shrink-0">
         <p className="text-[9px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-[0.2em]">Apollo Performance Infrastructure v3.2</p>
         <div className="flex gap-1">
            <div className="w-1 h-1 bg-indigo-500 rounded-full"></div>
            <div className="w-1 h-1 bg-indigo-500/50 rounded-full"></div>
            <div className="w-1 h-1 bg-indigo-500/20 rounded-full"></div>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
