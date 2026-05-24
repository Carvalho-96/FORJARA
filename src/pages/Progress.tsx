import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Flame, Star, Trophy, Target, TrendingUp, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { format, subDays, isSameWeek } from 'date-fns';
import { motion } from 'motion/react';

export default function Progress() {
  const { user } = useAuth();
  const [userData, setUserData] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const uSnap = await getDoc(doc(db, 'users', user.uid));
        if (uSnap.exists()) setUserData(uSnap.data());

        const sQ = query(collection(db, 'reading_sessions'), where('userId', '==', user.uid), orderBy('date', 'desc'));
        const sSnap = await getDocs(sQ);
        const sess: any[] = [];
        sSnap.forEach(d => sess.push({ id: d.id, ...d.data() }));
        setSessions(sess);

        const aQ = query(collection(db, 'applications'), where('userId', '==', user.uid));
        const aSnap = await getDocs(aQ);
        const apps: any[] = [];
        aSnap.forEach(d => apps.push({ id: d.id, ...d.data() }));
        setApplications(apps);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground">Calculando dados de evolução...</div>;

  const xp = userData?.xp || 0;
  const levelClass = Math.floor(xp / 1000) + 1;
  const levelName = levelClass === 1 ? 'Iniciante' : levelClass === 2 ? 'Leitor' : levelClass === 3 ? 'Estudioso' : levelClass === 4 ? 'Estrategista' : 'Mestre';
  
  // Stats
  const totalPages = sessions.reduce((acc, s) => acc + (s.pagesRead || 0), 0);
  const totalMinutes = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const totalAppsCompleted = applications.filter(a => a.status === 'completed').length;
  
  // Evolution Score Formula (max 100): 
  // Base 50 + (Apps completed * 2) + (Streak * 2) + (Recent XP logic)
  // Simplified for prototype:
  let evoScore = 40 + (totalAppsCompleted * 2) + ((userData?.streak || 0) * 3);
  if (evoScore > 100) evoScore = 100;

  // Chart Data (Last 7 days reading)
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const daySessions = sessions.filter(s => s.date.startsWith(dateStr));
    const dayPages = daySessions.reduce((acc, s) => acc + (s.pagesRead || 0), 0);
    chartData.push({
      name: format(d, 'dd/MM'),
      Páginas: dayPages
    });
  }

  // Monthly Data
  const monthlyData = [
    { name: 'Jan', XP: Math.floor(Math.random() * 500) + 100 },
    { name: 'Fev', XP: Math.floor(Math.random() * 500) + 200 },
    { name: 'Mar', XP: Math.floor(Math.random() * 500) + 300 },
    { name: 'Abr', XP: Math.floor(Math.random() * 500) + 400 },
    { name: 'Mai', XP: Math.floor(Math.random() * 500) + 500 },
    { name: 'Jun', XP: xp }, // Current
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1">Evolução do FORJADOR</h1>
        <p className="text-sm text-muted-foreground font-light">
          Acompanhe suas métricas de aprendizado, consistência e execução real.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-gradient-to-br from-card to-card/50 border-border/50 text-center py-6 shadow-sm">
             <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4 border border-primary/20">
                <Trophy className="w-8 h-8 text-primary" />
             </div>
             <h2 className="text-2xl font-bold font-mono">{xp} XP</h2>
             <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mt-1">Nível {levelClass}</p>
             <p className="text-xs text-muted-foreground font-light mt-1">{levelName}</p>
             <div className="mt-6 px-6">
               <div className="flex justify-between text-[10px] uppercase font-mono tracking-widest mb-2">
                 <span>Progresso</span>
                 <span>{xp % 1000}/1000</span>
               </div>
               <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                 <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${(xp % 1000) / 10}vw` }}></div>
               </div>
             </div>
          </Card>

          <Card className="bg-card/30 border-border/50">
             <CardHeader className="pb-2">
               <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Score de Evolução</CardTitle>
             </CardHeader>
             <CardContent className="flex items-end justify-between">
                <div>
                  <span className="text-4xl font-bold font-mono tracking-tighter text-emerald-500">{evoScore}</span>
                  <span className="text-sm text-muted-foreground font-mono">/100</span>
                </div>
                <Zap className={`w-8 h-8 ${evoScore >= 80 ? 'text-emerald-500' : 'text-primary'}`} />
             </CardContent>
          </Card>
        </div>

        <div className="md:col-span-3 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-card/40 border-border/50 shadow-none">
              <CardContent className="p-4 flex flex-col justify-between h-full">
                <Flame className="w-4 h-4 text-orange-500 mb-2" />
                <div>
                  <p className="text-2xl font-bold font-mono">{userData?.streak || 0}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Dias Seguidos</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/40 border-border/50 shadow-none">
              <CardContent className="p-4 flex flex-col justify-between h-full">
                <TrendingUp className="w-4 h-4 text-green-500 mb-2" />
                <div>
                  <p className="text-2xl font-bold font-mono">{totalPages}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Total de Páginas</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/40 border-border/50 shadow-none">
              <CardContent className="p-4 flex flex-col justify-between h-full">
                <Target className="w-4 h-4 text-blue-500 mb-2" />
                <div>
                  <p className="text-2xl font-bold font-mono">{totalAppsCompleted}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Ações Aplicadas</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/40 border-border/50 shadow-none">
              <CardContent className="p-4 flex flex-col justify-between h-full">
                <Star className="w-4 h-4 text-yellow-500 mb-2" />
                <div>
                  <p className="text-2xl font-bold font-mono">{Math.round(totalMinutes / 60)}h</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Horas de Leitura</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/20 border-border/50 shadow-none">
            <CardHeader>
              <CardTitle className="text-sm font-medium tracking-tight">Ritmo de Leitura (Últimos 7 dias)</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <Line type="monotone" dataKey="Páginas" stroke="hsl(var(--primary))" strokeWidth={2} activeDot={{ r: 8 }} />
                  <CartesianGrid stroke="#333" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        <Card className="bg-card/20 border-border/50 shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-medium tracking-tight">Medalhas e Conquistas</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="grid grid-cols-3 gap-4">
               {[
                 { name: 'Primeiro Passo', desc: '1 XP ganho', done: true },
                 { name: 'Consistente', desc: 'Streak de 7', done: (userData?.streak || 0) >= 7 },
                 { name: 'Executor', desc: '10 Ações', done: totalAppsCompleted >= 10 },
               ].map((b, i) => (
                 <div key={i} className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${b.done ? 'bg-primary/10 border-primary/30' : 'bg-transparent border-dashed border-border/40 opacity-50'}`}>
                    <Trophy className={`w-8 h-8 mb-2 ${b.done ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className="text-xs font-medium line-clamp-1">{b.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{b.desc}</p>
                 </div>
               ))}
             </div>
          </CardContent>
        </Card>

        <Card className="bg-card/20 border-border/50 shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-medium tracking-tight">Experiência Mensal</CardTitle>
          </CardHeader>
          <CardContent className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="#333" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} cursor={{fill: 'hsl(var(--secondary))'}} />
                <Bar dataKey="XP" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
