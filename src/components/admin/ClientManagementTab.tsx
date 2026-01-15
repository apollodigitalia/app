
import React, { useState, useEffect } from 'react';
import { ClientNiche } from '../../types/types';
import { Icons } from '../../constants/constants';
import { supabase } from '../../services/supabaseService';
import CreateClientModal from './CreateClientModal';
import ClientDetailsModal from './ClientDetailsModal';

interface ClientManagementTabProps {
  clients: ClientNiche[];
  onSwitchClient: (client: ClientNiche) => void;
  onRefreshClients: () => Promise<void>;
  userRole: string;
}

const ClientManagementTab: React.FC<ClientManagementTabProps> = ({ clients, onSwitchClient, onRefreshClients, userRole }) => {
  const [showCreateClientModal, setShowCreateClientModal] = useState(false);
  const [creatingClientLoading, setCreatingClientLoading] = useState(false);
  const [createClientError, setCreateClientError] = useState<string | null>(null);
  const [createClientSuccess, setCreateClientSuccess] = useState<string | null>(null);
  const [selectedClient, setSelectedClient] = useState<ClientNiche | null>(null);

  // Sincroniza o cliente selecionado caso a lista global de clientes mude (ex: após um save no modal)
  useEffect(() => {
    if (selectedClient) {
      const updated = clients.find(c => c.id === selectedClient.id);
      if (updated) {
        setSelectedClient(updated);
      }
    }
  }, [clients]);

  // Form states for new client
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientNiche, setNewClientNiche] = useState('E-commerce');
  const [newCustomNiche, setNewCustomNiche] = useState('');
  const [newClientInstagram, setNewClientInstagram] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientDescription, setNewClientDescription] = useState('');

  const standardNiches = [
    "Médico", "Dentista", "Nutricionista", "Obstetra", 
    "E-commerce", "Varejo Local", "SaaS", "Educação", 
    "Imobiliário", "Clínica Veterinária", "Estética",
    "Software B2B", "Restaurante", "Saúde", "Outros"
  ];

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingClientLoading(true);
    setCreateClientError(null);
    setCreateClientSuccess(null);

    try {
      const { data: userData, error: userFetchError } = await supabase
        .from('users')
        .select('id')
        .eq('email', newClientEmail.toLowerCase())
        .maybeSingle();

      if (userFetchError) throw userFetchError;
      if (!userData) {
        throw new Error("E-mail não encontrado. O responsável deve primeiro criar uma conta (mesmo que como convidado).");
      }

      const finalNiche = newClientNiche === 'Outros' ? newCustomNiche : newClientNiche;

      const { data: newClient, error: clientError } = await supabase
        .from('clients')
        .insert({
          name: newClientName,
          email: newClientEmail.toLowerCase(),
          niche: finalNiche,
          instagram: newClientInstagram,
          phone: newClientPhone,
          description: newClientDescription,
        })
        .select()
        .single();

      if (clientError) throw clientError;

      const { error: userUpdateError } = await supabase
        .from('users')
        .update({
          role: 'client_admin',
          client_id: newClient.id,
        })
        .eq('id', userData.id);

      if (userUpdateError) throw userUpdateError;

      setCreateClientSuccess('Cliente criado e vinculado com sucesso!');
      await onRefreshClients();
      
      setNewClientName('');
      setNewClientEmail('');
      setNewClientInstagram('');
      setNewClientPhone('');
      setNewClientDescription('');
      
      setTimeout(() => setShowCreateClientModal(false), 2000);
    } catch (err: any) {
      console.error("Erro ao criar cliente:", err);
      setCreateClientError(err.message || 'Erro ao criar cliente');
    } finally {
      setCreatingClientLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Carteira Ativa</h3>
        <button 
          onClick={() => setShowCreateClientModal(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
        >
          <Icons.Logo className="w-4 h-4 text-white" />
          Novo Cliente
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => (
          <div 
            key={client.id}
            onClick={() => setSelectedClient(client)}
            className="group bg-slate-50 dark:bg-slate-800/40 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition-all cursor-pointer hover:shadow-xl hover:shadow-indigo-500/5"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm">
                <span className="text-lg font-black text-indigo-600 uppercase">{client.name.charAt(0)}</span>
              </div>
              <span className="px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-[9px] font-black uppercase tracking-widest">
                {client.niche}
              </span>
            </div>
            
            <h4 className="font-black text-slate-900 dark:text-white text-base mb-1 group-hover:text-indigo-600 transition-colors truncate">{client.name}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 truncate">{client.email || 'E-mail não informado'}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gerenciar</span>
              <Icons.ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
            </div>
          </div>
        ))}
        {clients.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-400 italic">
            Nenhum cliente ativo encontrado.
          </div>
        )}
      </div>

      <CreateClientModal 
        isOpen={showCreateClientModal}
        onClose={() => setShowCreateClientModal(false)}
        onSubmit={handleCreateClient}
        loading={creatingClientLoading}
        error={createClientError}
        success={createClientSuccess}
        newClientName={newClientName}
        setNewClientName={setNewClientName}
        newClientEmail={newClientEmail}
        setNewClientEmail={setNewClientEmail}
        newClientNiche={newClientNiche}
        setNewClientNiche={setNewClientNiche}
        newCustomNiche={newCustomNiche}
        setNewCustomNiche={setNewCustomNiche}
        newClientIsOtherNiche={newClientNiche === 'Outros'}
        newClientInstagram={newClientInstagram}
        setNewClientInstagram={setNewClientInstagram}
        newClientPhone={newClientPhone}
        setNewClientPhone={setNewClientPhone}
        newClientDescription={newClientDescription}
        setNewClientDescription={setNewClientDescription}
        standardNiches={standardNiches}
      />

      <ClientDetailsModal 
        isOpen={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        clientData={selectedClient}
        onSwitchClient={onSwitchClient}
        userRole={userRole}
        onRefreshClients={onRefreshClients}
      />
    </div>
  );
};

export default ClientManagementTab;
