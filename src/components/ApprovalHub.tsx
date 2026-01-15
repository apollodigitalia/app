
import React, { useState } from 'react';
import { ContentItem, ContentStatus } from '../types/types';
import { supabase } from '../services/supabaseService';

interface ApprovalHubProps {
  items: ContentItem[];
  setItems: React.Dispatch<React.SetStateAction<ContentItem[]>>;
  userRole?: string;
}

const StatusBadge: React.FC<{ status: ContentStatus }> = ({ status }) => {
  const styles = {
    [ContentStatus.PENDING]: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    [ContentStatus.IN_REVIEW]: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    [ContentStatus.APPROVED]: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
    [ContentStatus.REJECTED]: 'bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400',
    [ContentStatus.CHANGES_REQUESTED]: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
    [ContentStatus.PUBLISHED]: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${styles[status]}`}>
      {status}
    </span>
  );
};

const ApprovalHub: React.FC<ApprovalHubProps> = ({ items, setItems, userRole }) => {
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);

  const isGuest = userRole === 'guest';

  const updateStatus = async (id: string, newStatus: ContentStatus) => {
    if (isGuest) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('contents')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      setItems(prev => prev.map(item => {
        if (item.id === id) {
          const newComment = feedback ? {
            id: Date.now().toString(),
            author: 'Cliente',
            text: feedback,
            timestamp: new Date().toLocaleString()
          } : null;
          
          return { 
            ...item, 
            status: newStatus,
            comments: newComment ? [...item.comments, newComment] : item.comments
          };
        }
        return item;
      }));
      setSelectedItem(null);
      setFeedback('');
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
      alert("Erro ao salvar sua decisão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Central de Aprovações</h2>
          <p className="text-slate-500 dark:text-slate-400">Revise os conteúdos criados pela Apollo Digital.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div 
            key={item.id} 
            onClick={() => setSelectedItem(item)}
            className="group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 transition-all hover:shadow-lg"
          >
            <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
              {item.type === 'image' || item.type === 'reels' ? (
                <img src={item.url || 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=800'} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="p-6 flex items-center justify-center h-full text-center italic text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/50">
                  <p>Conteúdo de Texto / Documento</p>
                </div>
              )}
              <div className="absolute top-4 right-4">
                <StatusBadge status={item.status} />
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                 <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-tighter">{item.type}</span>
                 <span className="text-[10px] text-slate-300 dark:text-slate-700">•</span>
                 <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-tighter">Versão {item.version}</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{item.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{item.description}</p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  Até {new Date(item.dueDate).toLocaleDateString('pt-BR')}
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Ver Detalhes
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border border-white/10">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-4">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedItem.title}</h3>
                <StatusBadge status={selectedItem.status} />
              </div>
              <button onClick={() => setSelectedItem(null)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
              <div className="flex-1 bg-slate-50 dark:bg-slate-950 p-8 flex flex-col items-center justify-center overflow-y-auto">
                <div className="bg-white dark:bg-slate-900 shadow-xl rounded-[40px] border-[8px] border-slate-900 dark:border-slate-800 w-full max-w-[320px] aspect-[9/19] overflow-hidden relative">
                  <div className="h-6 bg-slate-900 dark:bg-slate-800 w-full flex justify-center items-end pb-1">
                    <div className="w-20 h-4 bg-black rounded-b-xl"></div>
                  </div>
                  <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                    <span className="text-[10px] font-bold dark:text-slate-300">apollo.digital</span>
                  </div>
                  <div className="w-full aspect-square bg-slate-200 dark:bg-slate-800">
                    {selectedItem.url ? <img src={selectedItem.url} className="w-full h-full object-cover" /> : <div className="p-6 h-full flex items-center justify-center text-center text-xs italic dark:text-slate-500">Preview não disponível</div>}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex gap-3"><div className="w-4 h-4 rounded-sm border border-slate-400 dark:border-slate-600"></div><div className="w-4 h-4 rounded-sm border border-slate-400 dark:border-slate-600"></div></div>
                    <p className="text-[10px] text-slate-800 dark:text-slate-300"><span className="font-bold mr-1">apollo.digital</span>{selectedItem.description}</p>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-[400px] border-l border-slate-100 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900">
                <div className="flex-1 p-6 overflow-y-auto space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Instruções / Contexto</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{selectedItem.description}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Histórico de Comentários</h4>
                    <div className="space-y-3">
                      {selectedItem.comments.length === 0 ? (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic">Nenhum comentário ainda.</p>
                      ) : (
                        selectedItem.comments.map(c => (
                          <div key={c.id} className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-xs text-slate-700 dark:text-slate-300">{c.author}</span>
                              <span className="text-[10px] text-slate-400 dark:text-slate-500">{c.timestamp}</span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">{c.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {!isGuest && (
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Seu Feedback</h4>
                      <textarea 
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        className="w-full h-24 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600"
                        placeholder="Adicione observações para a agência..."
                      />
                    </div>
                  )}
                </div>

                {!isGuest ? (
                  <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        disabled={loading}
                        onClick={() => updateStatus(selectedItem.id, ContentStatus.CHANGES_REQUESTED)}
                        className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                      >
                        Pedir Ajustes
                      </button>
                      <button 
                        disabled={loading}
                        onClick={() => updateStatus(selectedItem.id, ContentStatus.REJECTED)}
                        className="px-4 py-2 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 rounded-lg text-sm font-bold hover:bg-rose-100 dark:hover:bg-rose-950/40 transition-colors disabled:opacity-50"
                      >
                        Rejeitar
                      </button>
                    </div>
                    <button 
                      disabled={loading}
                      onClick={() => updateStatus(selectedItem.id, ContentStatus.APPROVED)}
                      className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 shadow-sm shadow-emerald-200 dark:shadow-none transition-all active:scale-[0.98] disabled:opacity-50"
                    >
                      {loading ? 'Salvando...' : 'Aprovar Conteúdo'}
                    </button>
                  </div>
                ) : (
                  <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/20 text-center">
                    <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">Apenas Visualização</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Sua conta de convidado não permite tomar decisões de aprovação.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalHub;
