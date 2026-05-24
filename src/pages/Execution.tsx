import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Target, CalendarDays, BrainCircuit, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, collection, query, where, getDocs, orderBy, updateDoc, serverTimestamp } from 'firebase/firestore';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function Execution() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const aQ = query(collection(db, 'applications'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
        const aSnap = await getDocs(aQ);
        const apps: any[] = [];
        aSnap.forEach(d => apps.push({ id: d.id, ...d.data() }));
        setApplications(apps);

        const sQ = query(collection(db, 'reading_sessions'), where('userId', '==', user.uid), orderBy('date', 'desc'));
        const sSnap = await getDocs(sQ);
        const sess: any[] = [];
        sSnap.forEach(d => sess.push({ id: d.id, ...d.data() }));
        setSessions(sess);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const toggleTask = async (appId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
      await updateDoc(doc(db, 'applications', appId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
      if (newStatus === 'completed') {
        toast.success('Ação concluída! Execute e domine.');
      } else {
        toast('Ação retornou para pendente.');
      }
    } catch (e) {
      toast.error('Erro ao atualizar tarefa.');
      console.error(e);
    }
  };

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground">Sincronizando tarefas de execução...</div>;

  const pendingApps = applications.filter(a => a.status === 'pending');
  const completedApps = applications.filter(a => a.status === 'completed');

  // Smart Review Logic (24h, 7d, 30d)
  const now = new Date();
  const smartReviews = sessions.map(s => {
    const sessionDate = new Date(s.date);
    const diffDays = differenceInDays(now, sessionDate);
    let reviewType = null;
    let due = false;

    if (diffDays >= 1 && diffDays < 2) { reviewType = '24 Horas'; due = true; }
    else if (diffDays >= 7 && diffDays < 14) { reviewType = '7 Dias'; due = true; }
    else if (diffDays >= 30 && diffDays < 45) { reviewType = '30 Dias'; due = true; }

    // Check if this specific review type was already done
    if (reviewType && s.reviewsDone?.[reviewType]) {
      due = false;
    }

    return { ...s, diffDays, reviewType, due };
  }).filter(s => s.due && s.learnings);

  const markReviewDone = async (sessionId: string, reviewType: string) => {
    try {
       await updateDoc(doc(db, 'reading_sessions', sessionId), {
          [`reviewsDone.${reviewType}`]: true
       });
       setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, reviewsDone: { ...(s.reviewsDone || {}), [reviewType]: true } } : s));
       toast.success('Revisão concluída. Conhecimento fixado.');
    } catch (e) {
       toast.error('Erro ao marcar revisão.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1">Centro de Execução e Retenção</h1>
        <p className="text-sm text-muted-foreground font-light">
          O campo de batalha. Onde a teoria se transforma em resultado e a memória em intuição.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 border-b border-border/40 pb-2">
            <Target className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-medium tracking-tight">Plano de Execução</h2>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Ações Pendentes ({pendingApps.length})</h3>
            {pendingApps.length === 0 ? (
               <div className="p-6 border border-dashed border-border/50 text-center rounded-xl bg-card/10 text-muted-foreground text-sm font-light">
                 Nenhuma ação pendente no momento. Extraia mais tarefas de suas leituras.
               </div>
            ) : (
               <div className="grid gap-3">
                 {pendingApps.map(app => (
                   <div key={app.id} className="flex items-start gap-4 p-4 rounded-xl border border-border/40 bg-card/30 hover:border-primary/40 transition-all">
                     <button 
                       onClick={() => toggleTask(app.id, app.status)}
                       className="mt-0.5 flex-shrink-0 w-6 h-6 rounded-full border border-muted-foreground/40 hover:border-primary/50 flex items-center justify-center transition-colors"
                     >
                     </button>
                     <div>
                       <p className="text-sm font-medium text-foreground">{app.task}</p>
                       <p className="text-[10px] text-muted-foreground font-mono mt-1">Extraída em {app.createdAt && new Date(app.createdAt.seconds * 1000).toLocaleDateString()}</p>
                     </div>
                   </div>
                 ))}
               </div>
            )}
          </div>

          <div className="space-y-4 pt-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Ações Concluídas ({completedApps.length})</h3>
            <div className="grid gap-3 opacity-60">
               {completedApps.map(app => (
                 <div key={app.id} className="flex items-start gap-4 p-3 rounded-lg border border-border/20 bg-secondary/10">
                   <button 
                     onClick={() => toggleTask(app.id, app.status)}
                     className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-primary/20 text-primary border border-primary/30 flex items-center justify-center"
                   >
                     <CheckCircle2 className="w-3 h-3" />
                   </button>
                   <div>
                     <p className="text-sm text-muted-foreground line-through">{app.task}</p>
                   </div>
                 </div>
               ))}
               {completedApps.length === 0 && (
                 <p className="text-xs text-muted-foreground">Sem ações concluídas ainda.</p>
               )}
            </div>
          </div>
        </div>

        {/* Smart Review Column */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 border-b border-border/40 pb-2">
            <BrainCircuit className="w-5 h-5 text-emerald-500" />
            <h2 className="text-xl font-medium tracking-tight">Revisão Inteligente</h2>
          </div>

          <Card className="bg-card/20 border-border/50 shadow-none">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-mono font-normal flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-emerald-500" /> Fila de Repetição Espaçada
              </CardTitle>
            </CardHeader>
            <CardContent>
              {smartReviews.length === 0 ? (
                <div className="text-center py-8">
                   <CalendarDays className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                   <p className="text-xs text-muted-foreground/80 font-light">Nenhuma revisão prevista para hoje. Volte amanhã.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {smartReviews.map(review => (
                    <div key={review.id} className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-500 font-semibold">{review.reviewType}</span>
                        <span className="text-[10px] text-muted-foreground">{new Date(review.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm font-medium mb-3 line-clamp-3">{review.learnings}</p>
                      <Button onClick={() => markReviewDone(review.id, review.reviewType)} variant="outline" size="sm" className="w-full text-xs h-8 border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-500">
                         Marcar como Revisado
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          
          <div className="p-4 bg-secondary/20 rounded-xl border border-secondary">
             <h4 className="text-xs font-mono font-semibold uppercase tracking-widest text-primary mb-2">A Ciência da Retenção</h4>
             <p className="text-xs text-muted-foreground font-light leading-relaxed">
               A revisão em intervalos precisos (24h, 7 dias, 30 dias) interrompe a Curva do Esquecimento de Ebbinghaus, transferindo insights vitais da memória de curto prazo para a sabedoria aplicada a longo prazo.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
