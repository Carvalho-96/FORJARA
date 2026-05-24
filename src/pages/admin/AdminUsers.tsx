import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { Shield, RefreshCw } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(50)));
      const fetched = [];
      snap.forEach(d => fetched.push({ id: d.id, ...d.data() }));
      setUsers(fetched);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
         <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Usuários</h1>
            <p className="text-muted-foreground mt-1 font-light text-sm">Gerencie os membros da plataforma.</p>
         </div>
         <button onClick={loadUsers} className="flex items-center gap-2 p-2 border border-border/50 rounded-md hover:bg-secondary text-sm">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Atualizar
         </button>
      </div>

      <div className="bg-card/30 border border-border/40 rounded-xl overflow-hidden backdrop-blur-sm shadow-sm">
         <div className="overflow-x-auto">
           <table className="w-full text-sm text-left">
             <thead className="bg-secondary/40 text-[10px] font-mono uppercase tracking-widest text-muted-foreground border-b border-border/50">
               <tr>
                 <th className="px-4 py-3 font-semibold whitespace-nowrap">Nome</th>
                 <th className="px-4 py-3 font-semibold whitespace-nowrap">Email</th>
                 <th className="px-4 py-3 font-semibold whitespace-nowrap">Nível / XP</th>
                 <th className="px-4 py-3 font-semibold whitespace-nowrap">Role</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-border/30">
               {users.map((u) => (
                 <tr key={u.id} className="hover:bg-secondary/10 transition-colors">
                   <td className="px-4 py-3 font-medium min-w-[150px]">{u.name || 'Sem Nome'}</td>
                   <td className="px-4 py-3 text-muted-foreground min-w-[150px]">{u.email}</td>
                   <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">Lvl {u.level || 1} • {u.xp || 0} XP</td>
                   <td className="px-4 py-3 whitespace-nowrap">
                     <span className={`text-[9px] uppercase font-mono tracking-widest px-2 py-1 rounded inline-flex items-center gap-1 ${u.role === 'super_admin' ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary text-muted-foreground border border-border/50'}`}>
                       {u.role === 'super_admin' && <Shield className="w-3 h-3 shrink-0" />}
                       {u.role || 'user'}
                     </span>
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         </div>
      </div>
    </div>
  );
}
