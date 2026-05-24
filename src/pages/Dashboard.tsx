import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Flame, Star, BookOpen, Clock, ChevronRight, Plus, CheckCircle2, Network } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, orderBy, limit, updateDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

import { Constellation, StarNode } from '@/components/Constellation';
import { MemoryDegradationWidget } from '@/components/MemoryDegradation';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [userData, setUserData] = useState<any>(null);
  const [activeBook, setActiveBook] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const uSnap = await getDoc(doc(db, 'users', user.uid));
        if (uSnap.exists()) setUserData({ id: uSnap.id, ...uSnap.data() });

        const bq = query(collection(db, 'books'), where('userId', '==', user.uid), where('status', '==', 'reading'), orderBy('updatedAt', 'desc'), limit(1));
        const bSnap = await getDocs(bq);
        if (!bSnap.empty) {
          setActiveBook({ id: bSnap.docs[0].id, ...bSnap.docs[0].data() });
        } else {
          // Fallback to latest book
          const lq = query(collection(db, 'books'), where('userId', '==', user.uid), orderBy('updatedAt', 'desc'), limit(1));
          const lSnap = await getDocs(lq);
          if (!lSnap.empty) {
             setActiveBook({ id: lSnap.docs[0].id, ...lSnap.docs[0].data() });
          }
        }

        const aq = query(collection(db, 'applications'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'), limit(5));
        const aSnap = await getDocs(aq);
        const apps: any[] = [];
        aSnap.forEach(d => apps.push({ id: d.id, ...d.data() }));
        setApplications(apps);

      } catch (e) {
        console.error(e);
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
        toast.success('Ação concluída!');
      } else {
        toast('Ação retornou para pendente.');
      }
    } catch (e) {
      toast.error('Erro ao atualizar tarefa.');
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Skeleton className="h-9 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-card/50 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          <div className="col-span-1 lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-8 w-32" />
            </div>
            
            <Card className="bg-card/30 border-border/50">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  <Skeleton className="w-24 h-36 rounded-md flex-shrink-0" />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <Skeleton className="h-4 w-20 mb-3" />
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                    <div className="mt-6 flex flex-col gap-2">
                      <div className="flex justify-between">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-3 w-8" />
                      </div>
                      <Skeleton className="h-1.5 w-full rounded-full" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-6 w-40" />
            </div>
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-0">
                <div className="divide-y divide-border/40">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4">
                      <Skeleton className="w-5 h-5 rounded-full" />
                      <Skeleton className="h-4 w-64" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-1 space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="bg-card/30 border-border/50">
                <CardHeader className="pb-2">
                  <Skeleton className="h-5 w-32" />
                </CardHeader>
                <CardContent className="pb-6">
                  <Skeleton className="h-3 w-full mb-3" />
                  <Skeleton className="h-8 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const xp = userData?.xp || 0;
  const levelClass = Math.floor(xp / 1000) + 1;
  const levelName = levelClass === 1 ? 'Iniciante' : levelClass === 2 ? 'Leitor' : levelClass === 3 ? 'Estudioso' : 'Mestre';
  
  const bookProgress = activeBook && activeBook.totalPages ? Math.round((activeBook.pagesRead / activeBook.totalPages) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1">Painel de Controle</h1>
          <p className="text-sm text-muted-foreground font-light">
            Seu progresso operacional. Continue forjando.
          </p>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-card/50 border-border/50 shadow-none hover:bg-secondary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">XP Total</CardTitle>
              <Star className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold font-mono">{xp}</div>
              <p className="text-xs text-muted-foreground mt-1 tracking-tight">Nível {levelClass}: {levelName}</p>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-card/50 border-border/50 shadow-none hover:bg-secondary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Streak</CardTitle>
              <Flame className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold font-mono">{userData?.streak || 0} dias</div>
              <p className="text-xs text-muted-foreground mt-1 tracking-tight">Consistência</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-card/50 border-border/50 shadow-none hover:bg-secondary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Ações Pendentes</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold font-mono">{applications.filter(a => a.status === 'pending').length}</div>
              <p className="text-xs text-muted-foreground mt-1 tracking-tight">Para executar hoje</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="bg-card/50 border-border/50 shadow-none hover:bg-secondary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Desempenho</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold font-mono text-green-500">A+</div>
              <p className="text-xs text-muted-foreground mt-1 tracking-tight">Top 15% na plataforma</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Constelação de Conhecimento */}
      <div className="pt-8">
        <Constellation 
          nodes={[
            { id: '1', title: 'O Ego é seu Inimigo', xp: 500, category: 'lideranca', tasksCompleted: 4, totalTasks: 5 },
            { id: '2', title: 'Hábitos Atômicos', xp: 850, category: 'foco', tasksCompleted: 8, totalTasks: 8 },
            { id: '3', title: 'Trabalho Focado', xp: 320, category: 'foco', tasksCompleted: 2, totalTasks: 5 },
            { id: '4', title: 'A Arte da Guerra', xp: 700, category: 'estrategia', tasksCompleted: 5, totalTasks: 6 },
            { id: '5', title: 'Meditações', xp: 450, category: 'saude', tasksCompleted: 3, totalTasks: 5 },
            { id: '6', title: 'Antifrágil', xp: 600, category: 'lideranca', tasksCompleted: 4, totalTasks: 7 },
            { id: '7', title: 'A Única Coisa', xp: 200, category: 'foco', tasksCompleted: 1, totalTasks: 4 },
          ]}
          connections={[
            { source: '2', target: '3' },
            { source: '2', target: '7' },
            { source: '1', target: '5' },
            { source: '4', target: '6' },
            { source: '1', target: '6' },
            { source: '3', target: '7' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-8">
        {/* Main Content Area: Books & Execution */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-tight">Leitura Ativa</h2>
            <Button onClick={() => navigate('/dashboard/library')} variant="ghost" size="sm" className="text-xs h-8 text-muted-foreground">Ir para Biblioteca <ChevronRight className="w-3 h-3 ml-1" /></Button>
          </div>
          
          {activeBook ? (
            <Card onClick={() => navigate(`/dashboard/book/${activeBook.id}`)} className="cursor-pointer bg-gradient-to-br from-card to-card/50 border-border shadow-sm overflow-hidden relative hover:border-primary/50 transition-colors group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="w-24 h-36 bg-secondary/80 rounded-md border border-border/50 flex-shrink-0 flex items-center justify-center shadow-inner group-hover:border-primary/40 transition-colors overflow-hidden relative">
                    {activeBook.coverImageUrl ? (
                       <img src={activeBook.coverImageUrl} alt="Capa" className="w-full h-full object-cover" />
                    ) : (
                       <span className="text-xs text-muted-foreground/50 font-mono rotate-[-90deg] uppercase tracking-widest whitespace-nowrap">{activeBook.title}</span>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold ${activeBook.status === 'completed' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-primary/10 text-primary border border-primary/20'}`}>
                          {activeBook.status === 'completed' ? 'Concluído' : 'Em Leitura'}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold tracking-tight text-foreground">{activeBook.title}</h3>
                      <p className="text-sm text-muted-foreground font-light mt-1">{activeBook.author}</p>
                    </div>
                    
                    <div className="mt-6 flex flex-col gap-2">
                      <div className="flex justify-between text-xs text-muted-foreground font-mono">
                        <span>Pg. {activeBook.pagesRead} de {activeBook.totalPages}</span>
                        <span>{bookProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)] transition-all duration-1000" style={{ width: `${bookProgress}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="p-8 border border-dashed border-border/50 text-center rounded-xl bg-card/20">
              <p className="text-muted-foreground text-sm">Nenhum livro em leitura. Vá para a biblioteca e inicie uma trilha.</p>
              <Button onClick={() => navigate('/dashboard/library')} className="mt-4 bg-foreground text-background">Inciar Jornada</Button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <h2 className="text-lg font-medium tracking-tight">Execução Diária</h2>
          </div>

          <Card className="bg-card/50 border-border/50 shadow-none">
            <CardContent className="p-0">
              {applications.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground font-light">
                  Sem ações pendentes. Extraia aprendizados da sua leitura.
                </div>
              ) : (
                <div className="divide-y divide-border/40">
                  {applications.map((task) => (
                    <div key={task.id} className="flex items-start gap-4 p-4 hover:bg-secondary/20 transition-colors">
                      <button 
                        onClick={() => toggleTask(task.id, task.status)}
                        className={cn("mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-colors", task.status === 'completed' ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 hover:border-primary/50")}
                      >
                        {task.status === 'completed' && <CheckCircle2 className="w-4 h-4" />}
                      </button>
                      <div>
                        <p className={cn("text-sm font-medium", task.status === 'completed' ? "text-muted-foreground line-through" : "text-foreground")}>{task.task}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Flow / Progress Area */}
        <div className="col-span-1 space-y-6">
          <MemoryDegradationWidget />
          
          <Card className="bg-destructive/5 border-destructive/20 shadow-none overflow-hidden relative cursor-pointer hover:bg-destructive/10 transition-colors" onClick={() => navigate('/dashboard/missions')}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-destructive/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm tracking-tight text-foreground flex items-center gap-2">
                Missões Reais 
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-6">
               <p className="text-xs text-muted-foreground mb-3 tracking-wide">Transforme leitura em ações no mundo real.</p>
               <Button variant="ghost" size="sm" className="w-full text-xs text-destructive hover:text-destructive-foreground hover:bg-destructive h-8 border border-destructive/20">
                  Ver Quartel de Operações <ChevronRight className="w-3 h-3 ml-1" />
               </Button>
            </CardContent>
          </Card>

          <Card className="bg-purple-500/5 border-purple-500/20 shadow-none overflow-hidden relative cursor-pointer hover:bg-purple-500/10 transition-colors" onClick={() => navigate('/dashboard/memory')}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm tracking-tight text-foreground flex items-center gap-2">
                <Network className="w-4 h-4 text-purple-500" /> Memória Evolutiva
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-6">
               <p className="text-xs text-muted-foreground mb-3 tracking-wide">O repositório do que você se tornou no tempo.</p>
               <Button variant="ghost" size="sm" className="w-full text-xs text-purple-500 hover:text-white hover:bg-purple-500 h-8 border border-purple-500/20">
                  Acessar Linha do Tempo <ChevronRight className="w-3 h-3 ml-1" />
               </Button>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20 shadow-none overflow-hidden relative cursor-pointer hover:bg-primary/10 transition-colors" onClick={() => navigate('/dashboard/dna')}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm tracking-tight text-foreground flex items-center gap-2">
                Evolution DNA 
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-6">
               <p className="text-xs text-muted-foreground mb-3 tracking-wide">Visualize seu perfil comportamental e cognitivo.</p>
               <Button variant="ghost" size="sm" className="w-full text-xs bg-background/50 hover:bg-background h-8 border border-border/50">
                  Ver Análise Completa <ChevronRight className="w-3 h-3 ml-1" />
               </Button>
            </CardContent>
          </Card>

          <Card className="bg-secondary/20 border-border/50 shadow-none">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm tracking-tight text-foreground">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pb-6">
              <Button onClick={() => navigate('/dashboard/library')} variant="outline" className="w-full justify-start text-muted-foreground font-normal border-border/50 hover:text-foreground">
                <span className="w-6 flex justify-center text-lg">+</span> Adicionar Novo Livro
              </Button>
              {activeBook && (
                <Button onClick={() => navigate(`/dashboard/book/${activeBook.id}`)} variant="outline" className="w-full justify-start text-muted-foreground font-normal border-border/50 hover:text-foreground">
                  <span className="w-6 flex justify-center text-lg">+</span> Registrar Insight
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

