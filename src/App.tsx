
import React, { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import { Icons } from './constants/constants';
import { ContentStatus, ContentItem, AdMetric, PerformanceSummary, ProductionStage, ClientNiche } from './types/types';
import { supabase } from './services/supabaseService';

// Lazy-loaded components
const Dashboard = lazy(() => import('./components/Dashboard'));
const ApprovalHub = lazy(() => import('./components/ApprovalHub'));
const AIAssistant = lazy(() => import('./components/AIAssistant'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const Login = lazy(() => import('./components/Login'));
const ClientSettings = lazy(() => import('./components/ClientSettings'));
const KanbanBoard = lazy(() => import('./components/KanbanBoard'));
const LeadDashboard = lazy(() => import('./components/LeadDashboard'));
const DatabaseGuide = lazy(() => import('./components/DatabaseGuide')); // Adicionado para demonstração do guia

const AGENCY_HQ_CLIENT: ClientNiche = {
  id: 'agency-hq',
  name: 'Apollo Digital IA',
  niche: 'Agência Digital',
  description: 'Gestão estratégica interna e inteligência artificial da Apollo Digital.',
  primaryColor: '#fbbf24'
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [allClients, setAllClients] = useState<ClientNiche[]>([]);
  const [currentClient, setCurrentClient] = useState<ClientNiche | null>(null);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [adsData, setAdsData] = useState<AdMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Iniciando Apollo Engine...');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth < 1024 : false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isClientSelectorOpen, setIsClientSelectorOpen] = useState(false);
  
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const clientSelectorRef = useRef<HTMLDivElement>(null);
  const isInitializingRef = useRef(false);
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('apollo-theme');
      if (saved) return saved as 'light' | 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setIsSidebarExpanded(false);
      else setIsSidebarExpanded(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('apollo-theme', theme);
  }, [theme]);

  // Função para buscar a lista de clientes (usada por admin de agência)
  const fetchClients = async () => {
    try {
      const { data: clients } = await supabase.from('clients').select('*').order('name');
      setAllClients(clients || []);
      return clients || [];
    } catch (err) {
      console.error("Erro ao buscar clientes:", err);
      return [];
    }
  };

  // Função para buscar dados específicos do cliente (conteúdo e métricas)
  const fetchTenantData = async (clientId: string, silent = false) => {
    if (!clientId || clientId === 'virtual-lead') {
      setContentItems([]);
      setAdsData([]);
      if (!silent) setIsSyncing(false); // Garante que o loading seja desativado
      return;
    }
    
    // Para 'agency-hq', não há dados de tenant específicos para buscar
    if (clientId === 'agency-hq') {
      setContentItems([]);
      setAdsData([]);
      if (!silent) setIsSyncing(false);
      return;
    }
    
    if (!silent) setIsSyncing(true);
    
    try {
      const [contentsRes, adsRes] = await Promise.all([
        supabase.from('contents').select('*').eq('client_id', clientId).order('created_at', { ascending: false }),
        supabase.from('ad_metrics').select('*').eq('client_id', clientId).order('date', { ascending: true })
      ]);
      
      if (contentsRes.data) {
        setContentItems(contentsRes.data.map((item: any) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          type: item.type,
          status: item.status as ContentStatus,
          stage: item.stage as ProductionStage,
          url: item.url || '',
          dueDate: item.due_date,
          clientId: item.client_id,
          version: item.version,
          comments: []
        })));
      }
      if (adsRes.data) setAdsData(adsRes.data);
    } catch (err) {
      console.error("Fetch Data Error:", err);
    } finally {
      if (!silent) setTimeout(() => setIsSyncing(false), 500); // Adiciona um pequeno delay para UX
    }
  };

  // Função para refresh global de todos os dados
  const handleGlobalRefresh = async () => {
    if (!currentClient || isRefreshing) return;
    setIsRefreshing(true);
    setIsSyncing(true); // Ativa o loading de sincronização
    
    try {
      // Busca clientes (se admin) e dados do tenant em paralelo
      await Promise.all([
        userProfile?.role === 'agency_admin' ? fetchClients() : Promise.resolve(),
        fetchTenantData(currentClient.id, true) // silent = true para não manipular isSyncing internamente, já estamos fazendo aqui
      ]);
    } catch (err) {
      console.error("Refresh error:", err);
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
        setIsSyncing(false); // Desativa o loading de sincronização
      }, 1000); // Mantém o loading por pelo menos 1s para UX
    }
  };

  // Lógica principal de pós-login/autenticação
  const handlePostLogin = async (userId: string) => {
    try {
      setLoadingMessage('Sincronizando Perfil...');
      
      // Busca perfil e dados básicos em paralelo
      const [profileRes, authRes] = await Promise.all([
        supabase.from('users').select('*').eq('id', userId).maybeSingle(),
        supabase.auth.getUser()
      ]);

      const authUser = authRes.data.user;
      const userEmail = authUser?.email;
      
      let extendedProfile = profileRes.data || {
        id: userId,
        full_name: authUser?.user_metadata?.full_name || userEmail?.split('@')[0] || 'Usuário',
        role: 'guest',
        client_id: null, // Assegura que client_id é null se não houver perfil
      };

      // Regra especial para admin da agência
      if (userEmail === 'apollodigital.ia@gmail.com') {
        extendedProfile.role = 'agency_admin';
      }

      setUserProfile(extendedProfile);
      setIsAuthenticated(true);

      if (extendedProfile.role === 'agency_admin') {
        setLoadingMessage('Configurando Workspace...');
        
        const savedId = localStorage.getItem('apollo-last-client');
        
        // Busca clientes e o último cliente acessado em paralelo
        const [clientsList, lastClientRes] = await Promise.all([
          fetchClients(),
          savedId && savedId !== 'agency-hq' 
            ? supabase.from('clients').select('*').eq('id', savedId).maybeSingle()
            : Promise.resolve({ data: null })
        ]);

        let initialClient = lastClientRes.data || clientsList[0] || AGENCY_HQ_CLIENT;
        setCurrentClient(initialClient);
        
      } else if (extendedProfile.role === 'client_admin' && extendedProfile.client_id) {
        setLoadingMessage('Acessando Painel...');
        const { data: client } = await supabase.from('clients').select('*').eq('id', extendedProfile.client_id).maybeSingle();
        if (client) {
          setCurrentClient(client);
          setAllClients([client]); // Cliente único para admin de cliente
        } else {
          // Fallback se o client_id for inválido ou cliente não encontrado
          console.warn(`Cliente com ID ${extendedProfile.client_id} não encontrado para o usuário ${userId}.`);
          setCurrentClient({
            id: 'client-not-found',
            name: 'Cliente Não Encontrado',
            niche: 'Erro',
            description: 'Entre em contato com o suporte.',
            primaryColor: '#ef4444'
          });
          setActiveTab('status'); // Redireciona para um status ou erro
        }
      } else { // guest ou lead
        setLoadingMessage('Verificando Solicitação...');
        const { data: leadData } = await supabase.from('leads').select('*').eq('id', userId).maybeSingle();
        if (leadData) {
          setUserProfile((prev: any) => ({ ...prev, ...leadData }));
          setCurrentClient({
            id: 'virtual-lead', // ID virtual para identificar leads
            name: leadData.company_name || 'Prospect',
            niche: leadData.business_type || 'Análise',
            description: leadData.instagram || '',
            primaryColor: '#6366f1'
          });
        } else {
          // Se não for um lead e não tiver role, define um cliente "padrão" ou redireciona
          setCurrentClient({
            id: 'unassigned-guest',
            name: 'Convidado',
            niche: 'Geral',
            description: 'Aguardando atribuição de cliente.',
            primaryColor: '#6b7280'
          });
        }
        setActiveTab('status'); // Redireciona para o dashboard de lead/status
      }
    } catch (err) {
      console.error("Auth PostLogin Error:", err);
      // Se houver erro, garante que o loading seja desativado
      setLoading(false); 
      setIsAuthenticated(false);
    } finally {
      // Garante que o loading principal seja desativado aqui, após o processo de post-login
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    
    const init = async () => {
      if (isInitializingRef.current) return;
      isInitializingRef.current = true;

      const fastPassTimer = setTimeout(() => {
        if (isMounted && loading) {
          console.warn("Fast-pass ativado: Carregamento inicial demorou mais de 4 segundos. Liberando UI.");
          setLoading(false);
          // O usuário verá o login ou o último estado, mesmo que o Supabase demore a responder.
          // O handlePostLogin ainda terminará em background e atualizará a UI.
        }
      }, 4000); // Fast-pass: 4 segundos

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && isMounted) {
          await handlePostLogin(session.user.id);
        } else if (isMounted) {
          setLoading(false);
        }
      } catch (err) {
        console.error("Apollo Engine Initialization Error:", err);
        if (isMounted) setLoading(false);
      } finally {
        if (isMounted) isInitializingRef.current = false;
        clearTimeout(fastPassTimer); // Limpa o timer se a inicialização for concluída antes
      }
    };

    init();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session && isMounted) {
        // Evita chamadas duplicadas se o handlePostLogin já estiver rodando
        if (!isAuthenticated) {
          setLoading(true); // Reativa o loading para o processo de SIGNED_IN
          await handlePostLogin(session.user.id);
        }
      } else if (event === 'SIGNED_OUT' && isMounted) {
        setIsAuthenticated(false);
        setUserProfile(null);
        setCurrentClient(null);
        setAllClients([]);
        setAdsData([]);
        setContentItems([]);
        setLoading(false);
        // Clear local storage for last client
        localStorage.removeItem('apollo-last-client');
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []); // isAuthenticated removido das dependências para evitar loop na primeira autenticação

  useEffect(() => {
    if (currentClient && currentClient.id !== 'virtual-lead' && currentClient.id !== 'client-not-found' && userProfile?.role !== 'guest') {
      fetchTenantData(currentClient.id);
      if (userProfile?.role === 'agency_admin') {
        localStorage.setItem('apollo-last-client', currentClient.id);
      }
    } else if (currentClient && (currentClient.id === 'virtual-lead' || currentClient.id === 'unassigned-guest')) {
      // Limpa dados de tenant para clientes virtuais/guest
      setContentItems([]);
      setAdsData([]);
      setIsSyncing(false);
    }
  }, [currentClient, userProfile]);


  const performanceSummary = useMemo<PerformanceSummary>(() => {
    if (adsData.length === 0) return { totalInvestment: 0, totalImpressions: 0, totalClicks: 0, totalConversions: 0, totalRevenue: 0, avgCTR: 0, avgCPA: 0, avgROAS: 0 };
    const totals = adsData.reduce((acc, curr) => ({
      investment: acc.investment + Number(curr.investment),
      impressions: acc.impressions + Number(curr.impressions),
      clicks: acc.clicks + Number(curr.clicks),
      conversions: acc.conversions + Number(curr.conversions),
      revenue: acc.revenue + Number(curr.revenue),
    }), { investment: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0 });
    
    return {
      totalInvestment: totals.investment,
      totalImpressions: totals.impressions,
      totalClicks: totals.clicks,
      totalConversions: totals.conversions,
      totalRevenue: totals.revenue,
      avgCTR: totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0,
      avgCPA: totals.conversions > 0 ? totals.investment / totals.conversions : 0,
      avgROAS: totals.investment > 0 ? totals.revenue / totals.investment : 0
    };
  }, [adsData]);

  const navigationItems = useMemo(() => {
    if (!userProfile) return [];
    
    // Default items for guests or unassigned users
    if (userProfile.role === 'guest' || currentClient?.id === 'virtual-lead' || currentClient?.id === 'unassigned-guest') {
      return [
        { id: 'status', label: 'Status', icon: Icons.Status },
        { id: 'dashboard', label: 'Dashboard', icon: Icons.Dashboard }, // Ainda mostra o dashboard mesmo que vazio
        { id: 'ai', label: 'Apollo AI', icon: Icons.AIAssistant },
        { id: 'settings', label: 'Meu Perfil', icon: Icons.Settings },
      ];
    }
    
    // Items for authenticated users with assigned client roles
    const items = [
      { id: 'dashboard', label: 'Dashboard', icon: Icons.Dashboard },
      { id: 'production', label: 'Produção', icon: Icons.Production },
      { id: 'approval', label: 'Aprovações', icon: Icons.Approval },
    ];

    if (userProfile.role === 'agency_admin') {
      items.push({ id: 'admin', label: 'Gestão Interna', icon: Icons.Admin });
    }

    items.push({ id: 'ai', label: 'Apollo AI', icon: Icons.AIAssistant });
    items.push({ id: 'databaseGuide', label: 'Guia DB', icon: Icons.Database }); // Added Database Guide
    items.push({ id: 'settings', label: 'Configurações', icon: Icons.Settings });

    return items;
  }, [userProfile, currentClient]);

  const LoadingFallback = (
    <div className="flex items-center justify-center h-full min-h-[50vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Otimizando Interface...</p>
      </div>
    </div>
  );

  const renderActiveContent = () => {
    if (!currentClient || !userProfile) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
          <Icons.Logo className="w-16 h-16 mb-4 text-slate-300 dark:text-slate-700" />
          <p className="text-sm font-bold text-slate-400 dark:text-slate-500">Nenhum cliente selecionado ou perfil inválido.</p>
        </div>
      );
    }
    const userRole = userProfile?.role;
    
    return (
      <Suspense fallback={LoadingFallback}>
        {(() => {
          switch (activeTab) {
            case 'dashboard': 
              return <Dashboard 
                data={adsData} 
                summary={performanceSummary} 
                isDark={theme === 'dark'} 
                lockerStudioLink={currentClient?.google_locker_studio_link} 
              />;
            case 'production': return <KanbanBoard items={contentItems} setItems={setContentItems} clients={allClients} userRole={userRole} />;
            case 'approval': return <ApprovalHub items={contentItems} setItems={setContentItems} userRole={userRole} />;
            case 'admin': return <AdminPanel clients={allClients} activeClient={currentClient} onSwitchClient={setCurrentClient} onRefreshClients={fetchClients} userRole={userRole} />;
            case 'ai': return <AIAssistant client={currentClient} />;
            case 'settings': return <ClientSettings client={currentClient} userProfile={userProfile} setUserProfile={setUserProfile} />;
            case 'status': return <LeadDashboard userId={userProfile.id} fullName={userProfile.full_name} />;
            case 'databaseGuide': return <DatabaseGuide />; // Render Database Guide
            default: return <Dashboard data={adsData} summary={performanceSummary} isDark={theme === 'dark'} lockerStudioLink={currentClient?.google_locker_studio_link} />;
          }
        })()}
      </Suspense>
    );
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-6 animate-in fade-in duration-1000">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse"></div>
          <Icons.Logo className="w-20 h-20 relative z-10" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.3em]">{loadingMessage}</p>
          <div className="w-48 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 animate-infinite-loading"></div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!isAuthenticated) return (
    <Suspense fallback={LoadingFallback}>
      <Login onLogin={() => {}} theme={theme} setTheme={setTheme} />
    </Suspense>
  );

  const isAgencyAdmin = userProfile?.role === 'agency_admin';

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-500 overflow-hidden">
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-infinite-loading {
          width: 50%;
          animation: loading 1.5s infinite linear;
        }
      `}</style>
      <aside className={`bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300 z-50 h-full fixed lg:relative ${isSidebarExpanded ? 'w-64' : 'w-20'} ${isMobile && !isSidebarExpanded ? '-translate-x-full' : 'translate-x-0'}`}>
        <div className="h-20 flex items-center px-6 overflow-hidden flex-shrink-0">
          <Icons.Logo className="w-8 h-8 flex-shrink-0" />
          {isSidebarExpanded && <span className="ml-3 font-black text-xl tracking-tighter dark:text-white uppercase truncate">Apollo<span className="text-indigo-600">.</span></span>}
        </div>
        
        <nav className="flex-1 px-3 space-y-1 mt-4 overflow-y-auto custom-scrollbar">
          {navigationItems.map((item) => (
            <button key={item.id} onClick={() => { setActiveTab(item.id); if (isMobile) setIsSidebarExpanded(false); }} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all group ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200/40 dark:shadow-none' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-600'}`}>
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isSidebarExpanded && <span className="text-sm font-bold truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
           <button onClick={() => setIsSidebarExpanded(!isSidebarExpanded)} className={`w-full h-10 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all ${!isSidebarExpanded && 'rotate-180'}`}>
             <Icons.ArrowLeft className="w-5 h-5" />
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-30 flex-shrink-0">
          <div className="flex items-center gap-4">
            {isMobile && <button onClick={() => setIsSidebarExpanded(true)} className="p-2 text-slate-500"><Icons.Menu className="w-6 h-6" /></button>}
            
            <div className="relative" ref={clientSelectorRef}>
              <div 
                onClick={() => isAgencyAdmin && setIsClientSelectorOpen(!isClientSelectorOpen)}
                className={`flex items-center gap-3 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all ${isAgencyAdmin ? 'hover:border-indigo-400 cursor-pointer' : 'cursor-default'}`}
              >
                {isSyncing ? (
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                ) : currentClient?.id === 'agency-hq' ? (
                  <Icons.Crown className="w-5 h-5 text-amber-400 animate-pulse-gold flex-shrink-0" />
                ) : (
                  <span className="relative flex h-1.5 w-1.5 shrink-0">
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                  </span>
                )}
                <div className="flex flex-col">
                  <span className="text-xs font-black text-slate-900 dark:text-white tracking-tight uppercase truncate max-w-[140px]">
                    {currentClient?.name || 'Apollo Hub'}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                    {isSyncing ? 'Sincronizando...' : 'Online'}
                  </span>
                </div>
                {isAgencyAdmin && <Icons.ArrowDown className="w-3 h-3 text-slate-400 ml-1" />}
              </div>

              {isClientSelectorOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-96 custom-scrollbar">
                  {isAgencyAdmin && (
                    <>
                      <button 
                        onClick={() => { setCurrentClient(AGENCY_HQ_CLIENT); setIsClientSelectorOpen(false); }}
                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-black transition-all text-left mb-2 border ${currentClient?.id === AGENCY_HQ_CLIENT.id ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg' : 'bg-slate-900 text-white border-slate-800 hover:bg-slate-800'}`}
                      >
                        <Icons.Crown className="w-5 h-5 text-amber-400 flex-shrink-0" />
                        <span className="truncate uppercase tracking-tighter">Apollo Digital IA</span>
                      </button>
                      <hr className="my-2 border-slate-100 dark:border-slate-800" />
                    </>
                  )}
                  {allClients.map(client => (
                    <button 
                      key={client.id}
                      onClick={() => { setCurrentClient(client); setIsClientSelectorOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all text-left ${currentClient?.id === client.id ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                      <span className="truncate">{client.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={handleGlobalRefresh}
              disabled={isRefreshing}
              className={`p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`}
              title="Recarregar Sistema"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
            </button>
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">
              {theme === 'dark' ? <Icons.Sun className="w-5 h-5" /> : <Icons.Moon className="w-5 h-5" />}
            </button>
            <div className="relative" ref={profileDropdownRef}>
              <button onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} className="flex items-center gap-3 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all pr-4">
                <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">{userProfile?.full_name?.charAt(0) || 'U'}</div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-black text-slate-900 dark:text-white leading-none">{userProfile?.full_name || 'Usuário'}</p>
                </div>
              </button>
              {isProfileDropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-200">
                  <button onClick={() => { setActiveTab('settings'); setIsProfileDropdownOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"><Icons.Settings className="w-4 h-4" /> Perfil</button>
                  <hr className="my-2 border-slate-100 dark:border-slate-800" />
                  <button onClick={() => supabase.auth.signOut()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"><Icons.Logout className="w-4 h-4" /> Sair</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          {renderActiveContent()}
        </div>
      </main>
    </div>
  );
}

export default App;