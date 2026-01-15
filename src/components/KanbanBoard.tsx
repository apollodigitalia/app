
import React, { useState, useEffect } from 'react';
import { ContentItem, ProductionStage, ContentStatus, ContentType, ClientNiche } from '../types/types';
import { supabase } from '../services/supabaseService';
import { Icons } from '../constants/constants';

interface KanbanBoardProps {
  items: ContentItem[];
  setItems: React.Dispatch<React.SetStateAction<ContentItem[]>>;
  clients: ClientNiche[];
  userRole?: string;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ items, setItems, clients, userRole }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<ProductionStage | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null); // Estado para gerenciar loading de exclusão por item
  
  const isGuest = userRole === 'guest';
  const isAgency = userRole === 'agency_admin';

  // Form State
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formType, setFormType] = useState<ContentType>('reels');
  const [formDueDate, setFormDueDate] = useState('');
  const [formClientId, setFormClientId] = useState('');

  useEffect(() => {
    if (clients.length > 0 && !formClientId) {
      setFormClientId(clients[0].id);
    }
  }, [clients, formClientId]);

  const stages = [
    ProductionStage.IDEAS,
    ProductionStage.CREATION,
    ProductionStage.REVIEW,
    ProductionStage.REVISION,
    ProductionStage.APPROVAL
  ];

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormType('reels');
    setFormDueDate('');
    if (clients.length > 0) setFormClientId(clients[0].id);
    setEditingItemId(null);
  };

  const handleOpenCreateModal = () => {
    if (isGuest) return;
    resetForm();
    setShowModal(true);
  };

  const handleEditItem = (item: ContentItem) => {
    if (isGuest) return;
    setEditingItemId(item.id);
    setFormName(item.title);
    setFormDescription(item.description);
    setFormType(item.type);
    setFormDueDate(item.dueDate || '');
    setFormClientId(item.clientId || clients[0]?.id || '');
    setShowModal(true);
  };

  const handleDeleteItem = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Impede a abertura do modal de edição
    
    if (isGuest) return;
    if (!confirm('Deseja excluir permanentemente este card de produção?')) return;

    setIsDeleting(id); // Ativa o loading para o item específico
    try {
      const { error } = await supabase
        .from('contents')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Atualiza o estado local removendo o item
      setItems(prev => prev.filter(item => item.id !== id));
    } catch (err: any) {
      console.error("Erro ao excluir conteúdo:", err);
      alert(`Falha ao excluir card: ${err.message || 'Erro de conexão'}`);
    } finally {
      setIsDeleting(null); // Desativa o loading
    }
  };

  const updateTaskStage = async (taskId: string, nextStage: ProductionStage) => {
    if (isGuest) return;
    try {
      let nextStatus: ContentStatus | undefined;
      if (nextStage === ProductionStage.APPROVAL) {
        nextStatus = ContentStatus.PENDING;
      } else if (nextStage === ProductionStage.REVIEW) {
        nextStatus = ContentStatus.IN_REVIEW;
      }

      const updateData: any = { stage: nextStage };
      if (nextStatus) updateData.status = nextStatus;

      const { error } = await supabase
        .from('contents')
        .update(updateData)
        .eq('id', taskId);

      if (error) throw error;

      setItems(prev => prev.map(item => {
        if (item.id === taskId) {
          return { ...item, stage: nextStage, status: nextStatus || item.status };
        }
        return item;
      }));
    } catch (err: any) {
      console.error("Erro ao mover tarefa:", err);
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    if (isGuest) {
      e.preventDefault();
      return;
    }
    setDraggedItemId(id);
    e.dataTransfer.setData('taskId', id);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
      const target = e.target as HTMLElement;
      target.style.opacity = '0.4';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedItemId(null);
    setDragOverStage(null);
    const target = e.target as HTMLElement;
    target.style.opacity = '1';
  };

  const handleDragOver = (e: React.DragEvent, stage: ProductionStage) => {
    if (isGuest) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stage) {
      setDragOverStage(stage);
    }
  };

  const handleDrop = (e: React.DragEvent, stage: ProductionStage) => {
    if (isGuest) return;
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTaskStage(taskId, stage);
    }
    setDragOverStage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || loading || isGuest || !formClientId) {
      if (!formClientId) alert("Selecione um cliente.");
      return;
    }
    setLoading(true);

    try {
      const taskData = {
        title: formName,
        description: formDescription,
        type: formType,
        due_date: formDueDate || null,
        client_id: formClientId,
      };

      if (editingItemId) {
        const { error } = await supabase
          .from('contents')
          .update(taskData)
          .eq('id', editingItemId);
        
        if (error) throw error;
        
        setItems(prev => prev.map(item => item.id === editingItemId ? { 
          ...item, 
          title: formName, 
          description: formDescription, 
          type: formType, 
          dueDate: formDueDate,
          clientId: formClientId 
        } : item));
      } else {
        const { data, error } = await supabase
          .from('contents')
          .insert([{
            ...taskData,
            stage: ProductionStage.IDEAS,
            status: ContentStatus.PENDING,
            version: 1,
            comments: []
          }])
          .select()
          .single();
        
        if (error) throw error;
        
        if (data) {
          setItems(prev => [{
            id: data.id,
            title: data.title,
            description: data.description,
            type: data.type,
            status: data.status as ContentStatus,
            stage: data.stage as ProductionStage,
            url: data.url || '',
            dueDate: data.due_date,
            clientId: data.client_id,
            version: data.version,
            comments: data.comments || []
          }, ...prev]);
        }
      }
      resetForm();
      setShowModal(false);
    } catch (err: any) {
      console.error("Erro ao salvar card:", err);
      alert(`Falha ao salvar card: ${err.message || 'Erro de conexão'}`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: ContentStatus) => {
    let classes = '';
    switch (status) {
      case ContentStatus.PENDING: classes = 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'; break;
      case ContentStatus.IN_REVIEW: classes = 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'; break;
      case ContentStatus.APPROVED: classes = 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'; break;
      case ContentStatus.REJECTED: classes = 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'; break;
      case ContentStatus.CHANGES_REQUESTED: classes = 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'; break;
      case ContentStatus.PUBLISHED: classes = 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'; break;
    }
    return <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${classes}`}>{status}</span>;
  };

  const getTypeIcon = (type: ContentType) => {
    switch (type) {
      case 'reels': return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m16 2-4-2-4 2c-.93 1.01-1.39 2.4-1.39 3.8a6.01 6.01 0 0 0 4.29 5.75c.34.13.7.13 1.04 0A6.01 6.01 0 0 0 17.39 5.8c0-1.4-.46-2.79-1.39-3.8ZM2 10a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2H2ZM12 15v5.5a.5.5 0 0 1-1 0V15H8.5a.5.5 0 0 1 0-1H12V8.5a.5.5 0 0 1 1 0V14h3.5a.5.5 0 0 1 0 1H12Z"/></svg>;
      case 'carrossel': return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="12" x2="12" y1="3" y2="21"/><path d="M17 3v18"/><path d="M7 3v18"/></svg>;
      case 'image': return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>;
      case 'text': return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
      default: return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/></svg>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase italic">Kanban de Produção</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Fluxo de criação e acompanhamento de conteúdo.</p>
        </div>
        {!isGuest && (
          <button 
            onClick={handleOpenCreateModal}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none active:scale-[0.98]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            Novo Card
          </button>
        )}
      </div>

      <div className="flex space-x-4 overflow-x-auto custom-scrollbar pb-4">
        {stages.map(stage => (
          <div
            key={stage}
            onDragOver={(e) => handleDragOver(e, stage)}
            onDrop={(e) => handleDrop(e, stage)}
            className={`flex-shrink-0 w-80 p-5 rounded-[2.5rem] border ${
              dragOverStage === stage && draggedItemId ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10 shadow-lg' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
            } transition-all duration-200`}
          >
            <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tighter text-sm mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
              {stage} 
              <span className="ml-2 text-slate-400 dark:text-slate-500 text-xs font-medium">({items.filter(item => item.stage === stage).length})</span>
            </h3>

            <div className="space-y-4 min-h-[100px]">
              {items.filter(item => item.stage === stage).map(item => (
                <div
                  key={item.id}
                  draggable={!isGuest}
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleEditItem(item)}
                  className={`relative group bg-white dark:bg-slate-800 p-4 rounded-xl shadow-md border border-slate-100 dark:border-slate-700 transition-all cursor-grab active:cursor-grabbing ${draggedItemId === item.id ? 'opacity-40' : 'opacity-100'}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                       <span className="text-slate-500 dark:text-slate-400">{getTypeIcon(item.type)}</span>
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.type}</span>
                    </div>
                    {getStatusBadge(item.status)}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1 leading-tight line-clamp-2">{item.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{item.description}</p>
                  
                  <div className="flex justify-between items-center text-xs text-slate-400 dark:text-slate-500">
                    <span className="flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                      {item.dueDate ? new Date(item.dueDate).toLocaleDateString('pt-BR') : 'Sem data'}
                    </span>
                    {isAgency && ( // Apenas admins da agência podem excluir no Kanban
                       <button 
                         onClick={(e) => handleDeleteItem(e, item.id)}
                         disabled={isDeleting === item.id}
                         className={`p-1.5 rounded-full ${isDeleting === item.id ? 'bg-rose-100 text-rose-600 animate-spin' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20'} transition-all opacity-0 group-hover:opacity-100`}
                         title="Excluir Card"
                       >
                         {isDeleting === item.id ? (
                           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                         ) : (
                           <Icons.Trash className="w-4 h-4" />
                         )}
                       </button>
                    )}
                  </div>
                </div>
              ))}
              {items.filter(item => item.stage === stage).length === 0 && (
                <div className="text-center text-slate-400 dark:text-slate-600 text-xs italic py-6 border-dashed border-2 border-slate-100 dark:border-slate-800 rounded-xl">
                  Nenhum card nesta etapa.
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 border border-white/10 overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase italic">
                {editingItemId ? 'Editar Card' : 'Novo Card de Produção'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                <Icons.Close className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Título do Conteúdo</label>
                <input 
                  required
                  type="text" 
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex: Carrossel - 5 Dicas de SEO para 2024"
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all font-bold"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Descrição</label>
                <textarea 
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Briefing detalhado para o criativo..."
                  className="w-full h-32 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tipo</label>
                  <select 
                    required
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ContentType)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all appearance-none"
                  >
                    <option value="reels">Reels</option>
                    <option value="carrossel">Carrossel</option>
                    <option value="image">Imagem Estática</option>
                    <option value="text">Conteúdo Textual</option>
                    <option value="video">Vídeo</option>
                    <option value="stories">Stories</option>
                    <option value="live">Live</option>
                    <option value="document">Documento</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Prazo de Entrega</label>
                  <input 
                    type="date" 
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                  />
                </div>
              </div>

              {isAgency && ( // Somente admin da agência pode selecionar o cliente
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Cliente</label>
                  <select 
                    required
                    value={formClientId}
                    onChange={(e) => setFormClientId(e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all appearance-none"
                  >
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 flex gap-3">
                 <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
                 >
                   Cancelar
                 </button>
                 <button 
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2"
                 >
                   {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (editingItemId ? 'Salvar Alterações' : 'Criar Card')}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default KanbanBoard;
