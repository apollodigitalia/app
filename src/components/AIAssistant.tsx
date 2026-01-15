
import React, { useState, useRef, useEffect } from 'react';
import { aiService } from '../services/geminiService';
import { ClientNiche, AIAgent } from '../types/types';
import { supabase } from '../services/supabaseService';

interface AIAssistantProps {
  client: ClientNiche;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ client }) => {
  const [agents, setAgents] = useState<AIAgent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | undefined>(undefined);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Carrega agentes do cliente
  useEffect(() => {
    const fetchAgents = async () => {
      // Evita chamadas ao banco para IDs que não são UUIDs reais
      if (!client || client.id === 'virtual-lead' || client.id === 'agency-hq') {
        setAgents([]);
        setSelectedAgent(undefined);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('ai_agents')
          .select('*')
          .eq('client_id', client.id);
        
        if (error) throw error;
        setAgents(data || []);
        if (data && data.length > 0) {
          setSelectedAgent(data[0]);
        } else {
          setSelectedAgent(undefined);
        }
      } catch (err: any) {
        console.error("Erro ao carregar agentes no chat:", err.message);
      }
    };
    fetchAgents();
  }, [client]);

  // Mensagem inicial de boas-vindas
  useEffect(() => {
    const agentName = selectedAgent?.name || client.ai_agent_name || "Apollo AI";
    const agentRole = selectedAgent?.role || client.ai_agent_role || `Especialista em ${client.niche}`;
    
    setMessages([
      { role: 'ai', text: `Olá! Sou o(a) **${agentName}**, seu **${agentRole}**. Como posso ajudar sua estratégia hoje?` }
    ]);
  }, [selectedAgent, client]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await aiService.getChatResponse(userMsg, client, selectedAgent);
      setMessages(prev => [...prev, { role: 'ai', text: response || 'Desculpe, tive um erro ao processar sua solicitação.' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Erro de conexão com a IA. Tente novamente mais tarde.' }]);
    } finally {
      setLoading(false);
    }
  };

  const currentAgentName = selectedAgent?.name || client.ai_agent_name || "Apollo AI";
  const currentAgentRole = selectedAgent?.role || client.ai_agent_role || `Especialista em ${client.niche}`;

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 transition-all">
      <div className="p-5 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center font-black text-lg shadow-xl shadow-indigo-600/20">
            <img 
              src={`https://api.dicebear.com/7.x/bottts/svg?seed=${currentAgentName}&backgroundColor=6366f1`} 
              className="w-full h-full object-cover rounded-xl"
              alt="Avatar"
            />
          </div>
          <div>
            <h3 className="font-black text-sm uppercase tracking-tight leading-none">{currentAgentName}</h3>
            <p className="text-[9px] text-slate-400 mt-1 uppercase font-bold tracking-[0.2em]">{currentAgentRole}</p>
          </div>
        </div>

        {agents.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest hidden sm:inline">Trocar Especialista:</span>
            <select 
              value={selectedAgent?.id || ''}
              onChange={(e) => setSelectedAgent(agents.find(a => a.id === e.target.value))}
              className="bg-slate-800 text-[10px] font-bold uppercase tracking-widest text-white px-3 py-1.5 rounded-xl border border-slate-700 outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
            >
              {agents.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 dark:bg-slate-950/50 custom-scrollbar transition-colors">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[85%] p-5 rounded-[1.5rem] text-sm leading-relaxed shadow-sm ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-200/20' 
                : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-none'
            }`}>
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 rounded-[1.5rem] rounded-tl-none flex gap-1.5 items-center">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-300"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-3 transition-colors">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Digite sua dúvida estratégica..."
          className="flex-1 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all font-medium"
        />
        <button 
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="w-14 h-14 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 disabled:opacity-50 disabled:grayscale transition-all flex items-center justify-center shadow-xl shadow-indigo-200 dark:shadow-none active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
        </button>
      </div>
    </div>
  );
};

export default AIAssistant;
