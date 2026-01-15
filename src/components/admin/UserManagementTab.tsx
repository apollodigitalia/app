

import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseService';
import { ClientNiche } from '../../types/types';
import { Icons } from '../../constants/constants';

interface UserManagementTabProps {
  clients: ClientNiche[];
}

const UserManagementTab: React.FC<UserManagementTabProps> = ({ clients }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      const msg = err?.message || JSON.stringify(err);
      console.error("Erro ao buscar usuários:", msg);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getClientName = (clientId: string) => {
    if (!clientId) return 'Global / Agência';
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'N/A';
  };

  const getRoleBadge = (role: string) => {
    const styles: Record<string, string> = {
      'agency_admin': 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400',
      'client_admin': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
      'guest': 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
    };
    const labels: Record<string, string> = {
      'agency_admin': 'Admin Agência',
      'client_admin': 'Admin Cliente',
      'guest': 'Lead / Convidado'
    };
    return (
      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${styles[role] || styles.guest}`}>
        {labels[role] || role}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Base de Usuários</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Gerencie permissões e vínculos de acesso ao sistema.</p>
        </div>
        
        <div className="relative w-full md:w-64">
          <input 
            type="text"
            placeholder="Buscar por nome ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Sincronizando usuários...</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] border border-slate-100 dark:border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Usuário / ID</th>
                <th className="px-6 py-4">Status / Cargo</th>
                <th className="px-6 py-4">Workspace</th>
                <th className="px-6 py-4">Cadastro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all duration-200">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-xs font-black shadow-lg shadow-indigo-500/10">
                        {user.full_name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-none">{user.full_name || 'Sem Nome'}</p>
                        <p className="text-[9px] text-slate-400 mt-1 font-mono uppercase tracking-tighter truncate max-w-[120px]">{user.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    {getRoleBadge(user.role)}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {getClientName(user.client_id)}
                      </span>
                      {user.client_id && (
                        <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">ID: {user.client_id.split('-')[0]}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    {user.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : 'N/A'}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-slate-400 italic">
                    Nenhum usuário encontrado para o termo pesquisado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      
      <div className="flex justify-between items-center px-4 pt-4">
        <p className="text-[9px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-widest">Apollo User Control v1.0</p>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <span className="text-[9px] font-black text-slate-400 uppercase">{users.length} Total</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagementTab;
