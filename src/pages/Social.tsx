import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Users, Shield, Sword, Crown, Target, Flame, ChevronRight, BookOpen } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const INTELLECTUAL_RANKS = [
  { name: 'Iniciado', minXp: 0, icon: Shield, color: 'text-slate-400', border: 'border-slate-400/20', bg: 'bg-slate-400/5', desc: 'Jornada iniciada.' },
  { name: 'Scholar', minXp: 500, icon: BookOpen, color: 'text-blue-500', border: 'border-blue-500/20', bg: 'bg-blue-500/5', desc: 'Absorção teórica consistente.' },
  { name: 'Builder', minXp: 1500, icon: Target, color: 'text-emerald-500', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5', desc: 'Transformando teoria em estrutura.' },
  { name: 'Executor', minXp: 3000, icon: Sword, color: 'text-orange-500', border: 'border-orange-500/20', bg: 'bg-orange-500/5', desc: 'Ação pragmática e implacável.' },
  { name: 'Strategos', minXp: 6000, icon: Crown, color: 'text-purple-500', border: 'border-purple-500/20', bg: 'bg-purple-500/5', desc: 'Visão de longo prazo consolidada.' },
  { name: 'Elite Mind', minXp: 12000, icon: Flame, color: 'text-rose-500', border: 'border-rose-500/20', bg: 'bg-rose-500/5', desc: 'Desempenho cognitivo de alto nível.' },
  { name: 'Master of Discipline', minXp: 25000, icon: Trophy, color: 'text-amber-500', border: 'border-amber-500/20', bg: 'bg-amber-500/5', desc: 'Domínio absoluto sobre impulsos.' },
];

const CHALLENGES = [
  { id: 1, title: 'Resistência Cognitiva', desc: 'Mantenha leitura ativa por 7 dias consecutivos', reward: 100, type: 'streak', target: 7 },
  { id: 2, title: 'Consistência de Aço', desc: 'Alcance 21 dias de disciplina inquebrável', reward: 300, type: 'streak', target: 21 },
  { id: 3, title: 'Mestre da Execução', desc: 'Conclua 30 aplicações práticas reais', reward: 500, type: 'apps', target: 30 },
  { id: 4, title: 'Fome Intelectual', desc: 'Acumule a absorção teórica correspondente a 500 XP puramente literário (estimado)', reward: 400, type: 'pages', target: 500 },
];

export default function Social() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserData, setCurrentUserData] = useState<any>(null);
  const [totalApps, setTotalApps] = useState(0);

  const currentLeague = React.useMemo(() => {
    const xp = currentUserData?.xp || 0;
    return INTELLECTUAL_RANKS.slice().reverse().find(l => xp >= l.minXp) || INTELLECTUAL_RANKS[0];
  }, [currentUserData]);

  useEffect(() => {
    const fetchSocialData = async () => {
      try {
        // Fetch top 10 users by XP
        const q = query(collection(db, 'users'), orderBy('xp', 'desc'), limit(10));
        const snap = await getDocs(q);
        const users: any[] = [];
        snap.forEach(d => {
          users.push({ id: d.id, ...d.data() });
        });
        setLeaderboard(users);

        if (user) {
          const myData = users.find(u => u.id === user.uid);
          if (myData) {
            setCurrentUserData(myData);
          } else {
            // Find just my data if I'm not in top 10
            const userQ = query(collection(db, 'users'), orderBy('xp', 'desc'));
            // In a real app we would use a more efficient way to get rank
          }

          // Fetch applications to calculate challenge progress
          const appQ = query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
          const appSnap = await getDocs(appQ);
          let myCompletedApps = 0;
          appSnap.forEach(doc => {
            if (doc.data().userId === user.uid && doc.data().status === 'completed') {
              myCompletedApps++;
            }
          });
          setTotalApps(myCompletedApps);
        }

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchSocialData();
  }, [user]);

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground">Carregando rede FORJORA...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1 flex items-center gap-2">
          <Users className="w-8 h-8 text-primary" />
          Comunidade Elite
        </h1>
        <p className="text-sm text-muted-foreground font-light">
          Compare sua evolução, domine as ligas e desbloqueie desafios.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Ligas & Desafios */}
        <div className="lg:col-span-2 space-y-8">
          
          <section className="space-y-4">
            <h2 className="text-xl font-medium tracking-tight border-b border-border/40 pb-2 flex items-center gap-2">
               <Crown className="w-5 h-5 text-primary" />
               Seu Status Intelectual
            </h2>
            
            <Card className={cn("bg-card/20 border transition-all shadow-none relative overflow-hidden", currentLeague.border)}>
              <div className={cn("absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none opacity-50", currentLeague.bg)}></div>
              <CardContent className="p-8 flex flex-col md:flex-row items-center gap-8 relative z-10">
                 <div className={cn("w-28 h-28 rounded-2xl bg-card/50 flex items-center justify-center border shadow-lg backdrop-blur-sm", currentLeague.border)}>
                    <currentLeague.icon className={cn("w-12 h-12", currentLeague.color)} />
                 </div>
                 <div className="flex-1 text-center md:text-left">
                    <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">Reputação Atual</p>
                    <h3 className={cn("text-3xl font-bold tracking-tight mb-2 uppercase font-mono", currentLeague.color)}>{currentLeague.name}</h3>
                    <p className="text-sm text-foreground/80 font-light">
                      {currentLeague.desc} Acumule XP através de leitura ativa e execução prática para evoluir seu status.
                    </p>
                 </div>
                 <div className="text-center md:text-right border-t md:border-t-0 md:border-l border-border/40 pt-6 md:pt-0 md:pl-8 mt-4 md:mt-0 w-full md:w-auto">
                    <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">XP Total</p>
                    <p className="text-4xl font-mono font-bold text-foreground">{currentUserData?.xp || 0}</p>
                 </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-medium tracking-tight border-b border-border/40 pb-2 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Méritos Intelectuais
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHALLENGES.map((challenge) => {
                let progress = 0;
                if (challenge.type === 'streak') progress = currentUserData?.streak || 0;
                if (challenge.type === 'apps') progress = totalApps;
                // Pages not fully sync in this scope for performance, defaulting to 0 or using an estimate
                if (challenge.type === 'pages') progress = Math.floor((currentUserData?.xp || 0) * 0.5); 

                const pct = Math.min(100, Math.round((progress / challenge.target) * 100));
                const completed = pct === 100;

                return (
                  <Card key={challenge.id} className="bg-card/30 border-border/50 shadow-none hover:bg-secondary/10 transition-colors">
                    <CardHeader className="pb-2">
                       <div className="flex justify-between items-start">
                         <CardTitle className="text-sm font-bold tracking-tight">{challenge.title}</CardTitle>
                         {completed && <Shield className="w-4 h-4 text-emerald-500" />}
                       </div>
                       <CardDescription className="text-[10px] uppercase font-mono tracking-widest font-light line-clamp-1">{challenge.desc}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-2">
                        <span>{progress} / {challenge.target}</span>
                        <span className={completed ? 'text-emerald-500 font-bold' : ''}>{pct}%</span>
                      </div>
                      <div className="w-full h-1 bg-secondary rounded-full overflow-hidden mb-3">
                        <div className={cn("h-full rounded-full transition-all", completed ? "bg-emerald-500" : "bg-primary")} style={{ width: `${pct}%` }}></div>
                      </div>
                      <div className="flex items-center text-xs text-primary font-mono font-bold uppercase tracking-widest">
                        <Flame className="w-3 h-3 mr-1" /> RECOMPENSA: {challenge.reward} XP
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>
        </div>

        {/* Global Ranking */}
        <div className="space-y-4">
          <h2 className="text-xl font-medium tracking-tight border-b border-border/40 pb-2 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            Ranking Intelectual
          </h2>
          
          <Card className="bg-card/20 border-border/50 shadow-none">
            <CardContent className="p-0">
               <div className="divide-y divide-border/40">
                 {leaderboard.map((u, index) => {
                    const uLeague = INTELLECTUAL_RANKS.slice().reverse().find(l => (u.xp || 0) >= l.minXp) || INTELLECTUAL_RANKS[0];
                    return (
                       <div 
                         key={u.id} 
                         onClick={() => navigate(`/dashboard/profile/${u.id}`)}
                         className={cn(
                           "flex items-center gap-4 p-4 hover:bg-secondary/20 transition-colors cursor-pointer group",
                           u.id === user?.uid ? "bg-primary/5 border-l-2 border-l-primary" : ""
                         )}
                       >
                          <div className={cn("flex items-center justify-center w-8 h-8 rounded-lg text-xs font-mono font-bold border", uLeague.bg, uLeague.border, uLeague.color)}>
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
                               {u.name || 'Forjador Anônimo'}
                            </p>
                            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                               <uLeague.icon className={cn("w-3 h-3", uLeague.color)} /> {uLeague.name}
                            </p>
                          </div>
                          <div className="text-right">
                             <p className="font-mono text-sm font-bold">{u.xp || 0}</p>
                             <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-mono">XP</p>
                          </div>
                       </div>
                    );
                 })}
               </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
