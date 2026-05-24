import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, getDoc, doc } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { BrainCircuit, GitCommit, Target, Sparkles, BookOpen, Clock, Network, Flame } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TimelineEvent {
  id: string;
  type: 'insight' | 'action' | 'mission' | 'milestone';
  date: Date;
  title: string;
  content: string;
  context?: string; // e.g. book title
  icon: any;
  colorClass: string;
  bgColorClass: string;
}

export default function Memory() {
  const { user } = useAuth();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMemoryData = async () => {
      if (!user) return;
      try {
        const eventsList: TimelineEvent[] = [];

        // 1. Fetch Sessions (Insights)
        const sQ = query(collection(db, 'reading_sessions'), where('userId', '==', user.uid));
        const sSnap = await getDocs(sQ);
        
        // We need book titles, so let's fetch books first or map them
        const bQ = query(collection(db, 'books'), where('userId', '==', user.uid));
        const bSnap = await getDocs(bQ);
        const booksMap = new Map();
        bSnap.docs.forEach(d => booksMap.set(d.id, d.data()));

        sSnap.docs.forEach(d => {
          const data = d.data();
          const book = booksMap.get(data.bookId);
          if (data.reflection || data.learnings) {
            eventsList.push({
              id: d.id,
              type: 'insight',
              date: data.createdAt?.toDate() || new Date(data.date),
              title: 'Síntese Cognitiva',
              content: data.reflection || data.learnings,
              context: book?.title || 'Biblioteca',
              icon: BrainCircuit,
              colorClass: 'text-purple-500',
              bgColorClass: 'bg-purple-500/10 border-purple-500/20'
            });
          }
        });

        // 2. Fetch Applications (Actions)
        const aQ = query(collection(db, 'applications'), where('userId', '==', user.uid), where('status', '==', 'completed'));
        const aSnap = await getDocs(aQ);
        aSnap.docs.forEach(d => {
          const data = d.data();
          const book = booksMap.get(data.bookId);
          eventsList.push({
            id: d.id,
            type: 'action',
            date: data.updatedAt?.toDate() || new Date(),
            title: 'Ablação da Realidade',
            content: data.task,
            context: book?.title || 'Execução Prática',
            icon: Target,
            colorClass: 'text-emerald-500',
            bgColorClass: 'bg-emerald-500/10 border-emerald-500/20'
          });
        });

        // 3. Fetch Missions
        const mQ = query(collection(db, 'user_missions'), where('userId', '==', user.uid), where('status', '==', 'completed'));
        const mSnap = await getDocs(mQ);
        mSnap.docs.forEach(d => {
          const data = d.data();
          eventsList.push({
            id: d.id,
            type: 'mission',
            date: data.updatedAt?.toDate() || new Date(),
            title: `Operação: ${data.title}`,
            content: `Resultado: ${data.result}\nReflexão: ${data.reflection}`,
            context: 'Missão de Campo',
            icon: Flame,
            colorClass: 'text-destructive',
            bgColorClass: 'bg-destructive/10 border-destructive/20'
          });
        });

        // 4. Books Completed (Milestones)
        bSnap.docs.forEach(d => {
           const data = d.data();
           if (data.status === 'completed') {
              eventsList.push({
                 id: d.id + '_completed',
                 type: 'milestone',
                 date: data.updatedAt?.toDate() || new Date(),
                 title: 'Obra Finalizada',
                 content: `Leitura concluída: ${data.title}`,
                 context: data.author || 'Autor Desconhecido',
                 icon: BookOpen,
                 colorClass: 'text-blue-500',
                 bgColorClass: 'bg-blue-500/10 border-blue-500/20'
              });
           }
        });

        // Sort descending
        eventsList.sort((a, b) => b.date.getTime() - a.date.getTime());
        setEvents(eventsList);

      } catch (err) {
         console.error(err);
      } finally {
         setLoading(false);
      }
    };

    fetchMemoryData();
  }, [user]);

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground flex h-[60vh] items-center justify-center">Acessando Arquivos de Memória...</div>;

  // Group events by Month-Year
  const groupedEvents: Record<string, TimelineEvent[]> = {};
  events.forEach(e => {
     const monthYear = format(e.date, "MMMM 'de' yyyy", { locale: ptBR });
     if (!groupedEvents[monthYear]) groupedEvents[monthYear] = [];
     groupedEvents[monthYear].push(e);
  });

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-16">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-3 bg-secondary rounded-2xl mb-2 shadow-inner border border-border/50">
           <Network className="w-8 h-8 text-foreground" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground mb-1">Memória Evolutiva</h1>
        <p className="text-base text-muted-foreground font-light max-w-xl mx-auto">
          O repositório do que você se tornou. Pensamentos, ações e padrões forjados em sua linha do tempo.
        </p>
      </div>

      {/* Evolution Summary / Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         <Card className="bg-card/20 border-border/50 shadow-none backdrop-blur-sm">
            <CardContent className="p-6 text-center">
               <BrainCircuit className="w-5 h-5 text-purple-500 mx-auto mb-2" />
               <p className="text-2xl font-mono font-bold">{events.filter(e => e.type === 'insight').length}</p>
               <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 font-mono">Insights</p>
            </CardContent>
         </Card>
         <Card className="bg-card/20 border-border/50 shadow-none backdrop-blur-sm">
            <CardContent className="p-6 text-center">
               <Target className="w-5 h-5 text-emerald-500 mx-auto mb-2" />
               <p className="text-2xl font-mono font-bold">{events.filter(e => e.type === 'action').length}</p>
               <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 font-mono">Execuções</p>
            </CardContent>
         </Card>
         <Card className="bg-card/20 border-border/50 shadow-none backdrop-blur-sm">
            <CardContent className="p-6 text-center">
               <Flame className="w-5 h-5 text-destructive mx-auto mb-2" />
               <p className="text-2xl font-mono font-bold">{events.filter(e => e.type === 'mission').length}</p>
               <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 font-mono">Missões</p>
            </CardContent>
         </Card>
         <Card className="bg-card/20 border-border/50 shadow-none backdrop-blur-sm">
            <CardContent className="p-6 text-center">
               <BookOpen className="w-5 h-5 text-blue-500 mx-auto mb-2" />
               <p className="text-2xl font-mono font-bold">{events.filter(e => e.type === 'milestone').length}</p>
               <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 font-mono">Obras</p>
            </CardContent>
         </Card>
      </div>

      <div className="relative pl-4 md:pl-0">
        <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-border to-transparent -translate-x-1/2 hidden md:block"></div>
        <div className="absolute left-[23px] top-0 bottom-0 w-px bg-border md:hidden"></div>

        {events.length === 0 && (
          <div className="text-center py-20">
             <Clock className="w-10 h-10 text-muted-foreground/30 mx-auto mb-4" />
             <p className="text-muted-foreground font-light text-sm">O arquivo está vazio. Inicie sua jornada para forjar as primeiras memórias de evolução.</p>
          </div>
        )}

        {Object.entries(groupedEvents).map(([monthYear, monthEvents]) => (
           <div key={monthYear} className="mb-12 relative w-full">
              <div className="sticky top-20 z-10 flex justify-start md:justify-center mb-8">
                 <div className="bg-background/80 backdrop-blur-md px-4 py-1.5 rounded-full border border-border/50 shadow-sm ml-6 md:ml-0">
                    <span className="text-[10px] uppercase font-mono tracking-widest font-bold text-foreground capitalize">
                      {monthYear}
                    </span>
                 </div>
              </div>

              <div className="space-y-8">
                {monthEvents.map((event, index) => {
                  const isEven = index % 2 === 0;
                  const Icon = event.icon;

                  return (
                    <div key={event.id} className={`relative flex items-center justify-between md:justify-normal w-full group ${isEven ? 'md:flex-row-reverse' : ''}`}>
                      
                      {/* Timeline Dot */}
                      <div className="absolute left-[23px] md:left-1/2 w-4 h-4 rounded-full bg-background border-2 border-primary -translate-x-1/2 z-10 shadow-[0_0_10px_rgba(var(--primary),0.5)] group-hover:scale-125 transition-transform duration-300"></div>
                      
                      {/* Empty spacer for alternating layout (Desktop) */}
                      <div className="hidden md:block w-1/2"></div>
                      
                      {/* Content Card */}
                      <div className={`w-full md:w-1/2 pl-12 pr-0 md:px-8`}>
                         <Card className={`relative overflow-hidden border-border/40 hover:border-border transition-colors hover:bg-secondary/20 shadow-none backdrop-blur-sm group-hover:shadow-lg duration-500`}>
                            <div className={`absolute top-0 right-0 w-24 h-24 ${event.bgColorClass} rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none opacity-50`}></div>
                            <CardContent className="p-6">
                               <div className="flex justify-between items-start mb-3">
                                  <div className="flex items-center gap-2">
                                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-background border border-border/50 ${event.colorClass}`}>
                                        <Icon className="w-4 h-4" />
                                     </div>
                                     <div>
                                        <h4 className="text-sm font-bold tracking-tight text-foreground">{event.title}</h4>
                                        <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">{event.context}</p>
                                     </div>
                                  </div>
                                  <span className="text-[10px] text-muted-foreground font-mono">{format(event.date, "dd/MM")}</span>
                               </div>
                               <div className="mt-3">
                                  {event.content.split('\n').map((line, i) => (
                                     <p key={i} className="text-sm font-light text-foreground/80 leading-relaxed mb-1 last:mb-0">
                                       {line}
                                     </p>
                                  ))}
                               </div>
                            </CardContent>
                         </Card>
                      </div>

                    </div>
                  );
                })}
              </div>
           </div>
        ))}

      </div>

    </div>
  );
}
