import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, addDoc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Target, Swords, Zap, CheckCircle2, CircleDashed, ArrowRight, ShieldAlert, Crosshair, Hexagon } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface Mission {
  id?: string;
  userId: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  timeEstimate: string;
  xpReward: number;
  impactScale: string;
  type: 'daily' | 'weekly' | 'special';
  status: 'pending' | 'active' | 'completed' | 'failed';
  result?: string;
  reflection?: string;
  createdAt?: any;
}

const PREDEFINED_MISSIONS: Omit<Mission, 'id' | 'userId' | 'status' | 'createdAt'>[] = [
  { title: "Acordar no Escuro", description: "Acorde 30 minutos antes do sol nascer (ou do seu horário habitual) e estude.", difficulty: "medium", timeEstimate: "30 min", xpReward: 100, impactScale: "+ Disciplina", type: "daily" },
  { title: "Obliteração de Distração", description: "Estude por 2 horas no Modo Monge, com celular desligado e fora do ambiente.", difficulty: "hard", timeEstimate: "2 horas", xpReward: 200, impactScale: "+ Foco Absoluto", type: "daily" },
  { title: "Ação Imediata", description: "Pegue qualquer conceito lido nos últimos 3 dias e aplique AGORA na vida real.", difficulty: "medium", timeEstimate: "1 hora", xpReward: 150, impactScale: "+ Execução", type: "daily" },
  { title: "Auditoria Cognitiva", description: "Escreva 500 palavras mapeando suas falhas de rotina e como corrigi-las amanhã.", difficulty: "easy", timeEstimate: "20 min", xpReward: 80, impactScale: "+ Clareza", type: "daily" },
  { title: "Jejum Dopaminérgico", description: "Zere redes sociais e entretenimento nas primeiras 4h do seu dia.", difficulty: "hard", timeEstimate: "4 horas", xpReward: 180, impactScale: "+ Disciplina Mental", type: "daily" },
  { title: "Revisão de Arsenal", description: "Organize todas as suas anotações pendentes e zere suas tarefas atrasadas do FORJORA.", difficulty: "medium", timeEstimate: "45 min", xpReward: 120, impactScale: "+ Organização", type: "daily" },
];

export default function Missions() {
  const { user } = useAuth();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Conclude state
  const [concludingId, setConcludingId] = useState<string | null>(null);
  const [result, setResult] = useState('');
  const [reflection, setReflection] = useState('');

  const loadMissions = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'user_missions'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      const userMissions = snap.docs.map(d => ({ id: d.id, ...d.data() } as Mission));
      setMissions(userMissions);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao carregar operações.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMissions();
  }, [user]);

  const activeMissions = missions.filter(m => m.status === 'active');
  const completedMissions = missions.filter(m => m.status === 'completed');

  // Daily suggestions (filtering out ones the user already has as active/completed today?)
  // For simplicity, just randomly pick 3 if we want, or display all and let them choose.
  const suggestedMissions = PREDEFINED_MISSIONS.filter(pm => !activeMissions.find(am => am.title === pm.title));

  const startMission = async (missionTemplate: any) => {
    if (!user) return;
    if (activeMissions.length >= 3) {
      return toast.error("Você já possui o limite de operações ativas simultâneas.");
    }
    
    try {
      const newMission: Mission = {
        userId: user.uid,
        title: missionTemplate.title,
        description: missionTemplate.description,
        difficulty: missionTemplate.difficulty,
        timeEstimate: missionTemplate.timeEstimate,
        xpReward: missionTemplate.xpReward,
        impactScale: missionTemplate.impactScale,
        type: missionTemplate.type,
        status: 'active',
        createdAt: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, 'user_missions'), newMission);
      setMissions(prev => [...prev, { id: docRef.id, ...newMission }]);
      toast.success("Missão aceita. Inicie a execução.");
    } catch (e) {
      console.error(e);
      toast.error("Processo falhou.");
    }
  };

  const submitCompletion = async () => {
    if (!concludingId || !user) return;
    if (!result || !reflection) {
      return toast.error("Preencha o resultado e reflexão para finalizar a missão.");
    }

    try {
      const mission = missions.find(m => m.id === concludingId);
      if (!mission) return;

      await updateDoc(doc(db, 'user_missions', concludingId), {
        status: 'completed',
        result,
        reflection,
        updatedAt: serverTimestamp()
      });

      // Reward XP
      await updateDoc(doc(db, 'users', user.uid), {
        xp: increment(mission.xpReward)
      });

      setMissions(prev => prev.map(m => m.id === concludingId ? { ...m, status: 'completed', result, reflection } : m));
      setConcludingId(null);
      setResult('');
      setReflection('');
      toast.success(`Missão Concluída! +${mission.xpReward} XP forjados.`);

    } catch (e) {
      console.error(e);
      toast.error("Erro ao finalizar missão.");
    }
  };

  const cancelCompletion = () => {
    setConcludingId(null);
    setResult('');
    setReflection('');
  };

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground">Carregando painel de operações...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1 flex items-center gap-2">
          <Crosshair className="w-8 h-8 text-destructive" />
          Missões Reais
        </h1>
        <p className="text-sm text-muted-foreground font-light">
          Transformação não acontece lendo páginas, acontece executando atitudes. Escolha sua próxima operação de forja.
        </p>
      </div>

      {activeMissions.length > 0 && (
         <div className="space-y-4">
            <h2 className="text-lg font-bold tracking-tight uppercase font-mono text-muted-foreground">Operações em Andamento</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {activeMissions.map(m => (
                  <Card key={m.id} className="bg-destructive/5 border-destructive/20 relative overflow-hidden shadow-none">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/10 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none"></div>
                     <CardContent className="p-6 relative z-10 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-4">
                           <div className="flex items-center gap-2">
                             <Zap className="w-5 h-5 text-destructive animate-pulse" />
                             <h3 className="text-xl font-bold tracking-tight text-foreground leading-tight">{m.title}</h3>
                           </div>
                           <span className="text-[10px] font-mono tracking-widest uppercase px-2 py-1 bg-destructive/20 text-destructive font-bold rounded-sm border border-destructive/30">
                             {m.difficulty}
                           </span>
                        </div>
                        <p className="text-sm text-foreground/80 font-light mb-6 flex-1">{m.description}</p>
                        
                        {concludingId === m.id ? (
                           <div className="space-y-4 bg-background/50 p-4 rounded-md border border-border/50">
                              <div className="space-y-2">
                                <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Ação Executada</label>
                                <Input placeholder="Fiz 30 minutos de..." value={result} onChange={e => setResult(e.target.value)} className="h-10 text-sm bg-background" />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Reflexão / Lição</label>
                                <Textarea placeholder="Aprendi que focar no processo..." value={reflection} onChange={e => setReflection(e.target.value)} className="min-h-[80px] resize-none text-sm bg-background" />
                              </div>
                              <div className="flex gap-2">
                                <Button onClick={submitCompletion} className="w-full h-10 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold tracking-wide">CONFIRMAR CONCLUSÃO</Button>
                                <Button onClick={cancelCompletion} variant="outline" className="h-10 px-3 text-xs">CANCELAR</Button>
                              </div>
                           </div>
                        ) : (
                           <div className="flex items-center justify-between mt-auto pt-4 border-t border-destructive/10">
                              <div className="flex flex-col gap-1">
                                 <span className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground">Recompensa</span>
                                 <span className="text-sm font-bold text-emerald-500">+{m.xpReward} XP</span>
                              </div>
                              <Button onClick={() => setConcludingId(m.id!)} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-[0_0_15px_rgba(220,38,38,0.2)]">
                                 Registar Conclusão
                              </Button>
                           </div>
                        )}
                     </CardContent>
                  </Card>
               ))}
            </div>
         </div>
      )}

      <div className="space-y-4 pt-6">
         <h2 className="text-lg font-bold tracking-tight uppercase font-mono text-muted-foreground">Quadro de Missões</h2>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suggestedMissions.map((pm, idx) => (
               <Card key={idx} className="bg-card/20 border-border/40 hover:border-primary/50 transition-colors shadow-none flex flex-col group cursor-default">
                  <CardContent className="p-6 flex flex-col h-full">
                     <div className="flex justify-between items-start mb-3">
                        <Hexagon className="w-6 h-6 text-primary group-hover:text-primary transition-colors" />
                        <span className="text-[10px] font-mono tracking-widest uppercase text-muted-foreground">
                          {pm.timeEstimate}
                        </span>
                     </div>
                     <h3 className="text-lg font-bold tracking-tight text-foreground mb-2 leading-tight">{pm.title}</h3>
                     <p className="text-xs text-muted-foreground font-light mb-6 flex-1 leading-relaxed">{pm.description}</p>
                     
                     <div className="flex flex-col gap-3 mt-auto">
                        <div className="w-full h-px bg-border/40"></div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-mono text-blue-400 font-semibold">{pm.impactScale}</span>
                          <span className="font-bold text-emerald-500">+{pm.xpReward} XP</span>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => startMission(pm)} className="w-full font-mono text-[10px] tracking-widest uppercase h-8 hover:bg-primary hover:text-primary-foreground transition-all">
                           Aceitar Missão
                        </Button>
                     </div>
                  </CardContent>
               </Card>
            ))}
         </div>
      </div>

      {completedMissions.length > 0 && (
         <div className="space-y-4 pt-6">
            <h2 className="text-lg font-bold tracking-tight uppercase font-mono text-muted-foreground">Histórico de Operações</h2>
            <div className="space-y-3">
               {completedMissions.sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map(m => (
                  <div key={m.id} className="p-4 bg-secondary/10 border border-border/30 rounded-lg flex flex-col md:flex-row gap-4 justify-between md:items-center">
                     <div>
                        <div className="flex items-center gap-2 mb-1">
                           <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                           <p className="text-sm font-bold text-foreground">{m.title}</p>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">{m.result}</p>
                     </div>
                     <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-emerald-500">+{m.xpReward} XP</span>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      )}

    </div>
  );
}
