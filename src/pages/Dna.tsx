import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Fingerprint, Radar, Brain, Target, Shield, Zap, TrendingUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar as RadarRecharts } from 'recharts';
import { cn } from '@/lib/utils';

interface DNAStats {
  discipline: number; // 0-100
  execution: number; // 0-100
  retention: number; // 0-100
  cognitive: number; // 0-100
  profile: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  action: string;
}

export default function Dna() {
  const { user } = useAuth();
  const [dna, setDna] = useState<DNAStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calculateDNA = async () => {
      if (!user) return;
      try {
        const uSnap = await getDoc(doc(db, 'users', user.uid));
        const userData = uSnap.exists() ? uSnap.data() : { xp: 0, streak: 0 };

        const bQ = query(collection(db, 'books'), where('userId', '==', user.uid));
        const bSnap = await getDocs(bQ);
        const books = bSnap.docs.map(d => d.data());

        const sQ = query(collection(db, 'reading_sessions'), where('userId', '==', user.uid));
        const sSnap = await getDocs(sQ);
        const sessions = sSnap.docs.map(d => d.data());

        const aQ = query(collection(db, 'applications'), where('userId', '==', user.uid));
        const aSnap = await getDocs(aQ);
        const apps = aSnap.docs.map(d => d.data());

        // Basic stats
        const streak = userData.streak || 0;
        const totalSessions = sessions.length;
        const totalApps = apps.length;
        const completedApps = apps.filter(a => a.status === 'completed').length;
        
        let retentionActions = 0;
        sessions.forEach(s => {
          if (s.learnings) retentionActions++;
          if (s.reviewsDone) {
            Object.values(s.reviewsDone).forEach(v => { if(v) retentionActions++; });
          }
        });

        // 1. Discipline (Streak + Frequency)
        // Assume max effective streak is 30 for baseline 100% calculation
        let discipline = Math.min(100, Math.round((streak / 30) * 100) + (totalSessions > 10 ? 10 : 0));
        if (totalSessions === 0) discipline = 10;
        else if (discipline > 100) discipline = 100;

        // 2. Execution (Apps completed relative to books/pages)
        // If they complete 1 app per book, that's good. 3 apps per book is great.
        let execution = 10;
        if (books.length > 0) {
           const appRatio = completedApps / books.length;
           execution = Math.min(100, Math.round((appRatio / 3) * 100));
        }

        // 3. Retention (Learnings/Reviews relative to sessions)
        let retention = 10;
        if (totalSessions > 0) {
           const retentionRatio = retentionActions / totalSessions;
           retention = Math.min(100, Math.round((retentionRatio / 2) * 100)); // 2 retention actions per session is 100%
        }

        // 4. Cognitive (Volume & Consistency)
        const totalPages = sessions.reduce((acc, s) => acc + (s.pagesRead || 0), 0);
        let cognitive = Math.min(100, Math.round((totalPages / 2000) * 100)); // 2000 pages for 100% base
        if (cognitive < 10) cognitive = 10;

        // Profiles
        let profile = "Iniciante Potencial";
        let description = "Você está mapeando suas primeiras conexões no sistema operacional.";
        let strengths = ["Página em branco para forjar hábitos."];
        let weaknesses = ["Ainda sem histórico consistente."];
        let action = "Inicie uma leitura e defina seu primeiro bloco de foco de 15 minutos.";

        if (cognitive > 70 && execution < 30) {
          profile = "Leitor Acumulador";
          description = "Absorve um vasto conhecimento, mas raramente o transfere para a realidade operacional.";
          strengths = ["Alta capacidade de foco", "Vasto repertório mental"];
          weaknesses = ["Paralisia por análise", "Falta de execução tangível"];
          action = "Pausa a próxima leitura e aplique 3 conceitos dos livros anteriores hoje.";
        } else if (execution > 70 && retention < 30) {
          profile = "Executor Impulsivo";
          description = "Você age rápido e aprende na prática, mas esquece quase tão rápido quanto atua.";
          strengths = ["Zero atrito para agir", "Iteração contínua"];
          weaknesses = ["Retrabalho", "Esquecimento de falhas passadas"];
          action = "Atrase a próxima ação em 5 minutos para registrar as lições aprendidas das últimas.";
        } else if (discipline > 80 && execution > 70 && retention > 70) {
          profile = "Builder Estratégico";
          description = "O padrão ouro. Conhecimento destilado e aplicado metodicamente com consistência férrea.";
          strengths = ["Alta retenção", "Execução consistente", "Resiliência disciplinar"];
          weaknesses = ["Risco de rigidez nas rotinas"];
          action = "Aumente o risco dos seus projetos ou diversifique radicalmente seus temas de leitura.";
        } else if (retention > 70 && execution < 40) {
          profile = "Pensador Analítico";
          description = "Mestre em sintetizar informação e reter conhecimento, porém avesso a colocá-lo à prova.";
          strengths = ["Memória afiada", "Sintetização de valor superior"];
          weaknesses = ["Perfeccionismo limitante", "Execução adiada"];
          action = "Defina um limite de retenção: a cada 2 revisões, force 1 execução imperfeita.";
        } else if (execution > 60 && discipline < 40) {
          profile = "Visionário Inconsistente";
          description = "Apresenta explosões espetaculares de produtividade, seguidas por períodos de inatividade completa.";
          strengths = ["Picos de alta performance", "Coragem de tentar"];
          weaknesses = ["Fadiga sistêmica", "Quebra constante de streak"];
          action = "Reduza a intensidade diária. Foque em manter 7 dias lendo o mínimo, sem pular nenhum.";
        } else if (discipline > 70 && execution > 40) {
          profile = "Estrategista Disciplinado";
          description = "Execução cadenciada. Não busca ser espetacular todos os dias, busca ser inquebrável.";
          strengths = ["Consistência invejável", "Sistemas rodando"];
          weaknesses = ["Pode subestimar a própria capacidade de escalar a execução"];
          action = "Aumente o volume de tarefas de alta alavancagem em 20%.";
        } else if (execution > 80 && retention > 80) {
          profile = "Executor de Alta Retenção";
          description = "Consegue aplicar de forma aguda enquanto mantém os registros estratégicos atualizados.";
          strengths = ["Aplicação rápida", "Revisão prática"];
          weaknesses = ["Tende ao burnout se não calibrar as pausas"];
          action = "Otimize os tempos de foco e garanta 1 dia off-loading técnico na semana.";
        } else if (discipline > 30 || cognitive > 30) {
          profile = "Forjador em Evolução";
          description = "Os pilares estão sendo construídos. As primeiras conexões entre consistência e prática começam a surgir.";
          strengths = ["Adaptação contínua", "Saindo da inércia"];
          weaknesses = ["Possível falta de um ritmo definitivo"];
          action = "Concentre-se em manter um streak de pelo menos 7 dias.";
        }

        setDna({
          discipline,
          execution,
          retention,
          cognitive,
          profile,
          description,
          strengths,
          weaknesses,
          action
        });

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    calculateDNA();
  }, [user]);

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground">Sequenciando DNA Evolutivo...</div>;

  if (!dna) return null;

  const radarData = [
    { subject: 'Disciplina', A: dna.discipline, fullMark: 100 },
    { subject: 'Execução', A: dna.execution, fullMark: 100 },
    { subject: 'Retenção', A: dna.retention, fullMark: 100 },
    { subject: 'Cognitivo', A: dna.cognitive, fullMark: 100 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1 flex items-center gap-2">
          <Fingerprint className="w-8 h-8 text-primary" />
          Evolution DNA
        </h1>
        <p className="text-sm text-muted-foreground font-light">
          Análise proprietária de padrões comportamentais e cognitivos. O FORJORA não monitora apenas o que você lê, mas como você evolui.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Core Profile Card */}
        <div className="lg:col-span-1 space-y-6">
           <Card className="bg-card/20 border-border/50 relative overflow-hidden h-full flex flex-col">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
              <CardHeader className="relative z-10 pb-0">
                 <div className="w-16 h-16 rounded-2xl bg-secondary border border-border/50 flex items-center justify-center mb-4 shadow-inner">
                    <Brain className="w-8 h-8 text-primary" />
                 </div>
                 <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Perfil Sincronizado</p>
                 <CardTitle className="text-2xl font-bold tracking-tight text-foreground leading-tight">{dna.profile}</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10 pt-4 flex-1 flex flex-col">
                 <p className="text-sm text-muted-foreground/90 font-light leading-relaxed mb-6">
                   {dna.description}
                 </p>

                 <div className="mt-auto space-y-4">
                    <div className="bg-secondary/20 p-4 rounded-xl border border-secondary">
                       <p className="text-[10px] uppercase font-mono tracking-widest text-emerald-500 mb-2 font-semibold flex items-center gap-1.5">
                         <Zap className="w-3 h-3" /> Dominância
                       </p>
                       <ul className="space-y-1.5">
                         {dna.strengths.map((s, idx) => (
                           <li key={idx} className="text-xs text-foreground/80 font-medium flex items-start gap-2">
                             <span className="text-emerald-500/50 mt-0.5">•</span> {s}
                           </li>
                         ))}
                       </ul>
                    </div>

                    <div className="bg-destructive/5 p-4 rounded-xl border border-destructive/10">
                       <p className="text-[10px] uppercase font-mono tracking-widest text-red-400 mb-2 font-semibold flex items-center gap-1.5">
                         <Radar className="w-3 h-3" /> Fricção Detectada
                       </p>
                       <ul className="space-y-1.5">
                         {dna.weaknesses.map((w, idx) => (
                           <li key={idx} className="text-xs text-foreground/80 font-medium flex items-start gap-2">
                             <span className="text-red-400/50 mt-0.5">•</span> {w}
                           </li>
                         ))}
                       </ul>
                    </div>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Radar & Metrics */}
        <div className="lg:col-span-2 space-y-6">
           <Card className="bg-card/30 border-border/50 shadow-none">
              <CardHeader className="pb-2 border-b border-border/40">
                 <CardTitle className="text-sm tracking-tight flex items-center gap-2">
                   <Target className="w-4 h-4 text-primary" /> Mapeamento de Frequência
                 </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col md:flex-row items-center gap-8 pt-6">
                 
                 <div className="w-full md:w-1/2 h-[300px]">
                   <ResponsiveContainer width="100%" height="100%">
                     <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                       <PolarGrid stroke="hsl(var(--border))" />
                       <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontFamily: 'monospace' }} />
                       <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                       <RadarRecharts name="Você" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                     </RadarChart>
                   </ResponsiveContainer>
                 </div>

                 <div className="w-full md:w-1/2 space-y-6">
                    <div className="space-y-2">
                       <div className="flex justify-between items-end">
                         <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Disciplina</p>
                         <p className="font-mono text-lg font-bold">{dna.discipline}<span className="text-xs text-muted-foreground font-normal">/100</span></p>
                       </div>
                       <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                         <div className="h-full bg-blue-500 rounded-full transition-all duration-1000" style={{width: `${dna.discipline}%`}}></div>
                       </div>
                       <p className="text-[10px] text-muted-foreground font-light">Mede blindagem contra distrações e consistência implacável.</p>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between items-end">
                         <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Execução</p>
                         <p className="font-mono text-lg font-bold">{dna.execution}<span className="text-xs text-muted-foreground font-normal">/100</span></p>
                       </div>
                       <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                         <div className="h-full bg-orange-500 rounded-full transition-all duration-1000" style={{width: `${dna.execution}%`}}></div>
                       </div>
                       <p className="text-[10px] text-muted-foreground font-light">Taxa de transferência da teoria para a prática tátil diária.</p>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between items-end">
                         <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Retenção</p>
                         <p className="font-mono text-lg font-bold">{dna.retention}<span className="text-xs text-muted-foreground font-normal">/100</span></p>
                       </div>
                       <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                         <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{width: `${dna.retention}%`}}></div>
                       </div>
                       <p className="text-[10px] text-muted-foreground font-light">Uso de repetição espaçada e anotações para forjar o conhecimento.</p>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between items-end">
                         <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Volume Cognitivo</p>
                         <p className="font-mono text-lg font-bold">{dna.cognitive}<span className="text-xs text-muted-foreground font-normal">/100</span></p>
                       </div>
                       <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                         <div className="h-full bg-purple-500 rounded-full transition-all duration-1000" style={{width: `${dna.cognitive}%`}}></div>
                       </div>
                       <p className="text-[10px] text-muted-foreground font-light">Capacidade brutal de assimilação de novas informações.</p>
                    </div>
                 </div>

              </CardContent>
           </Card>

           <Card className="bg-primary/5 border-primary/20 shadow-none">
              <CardContent className="p-6 flex items-start gap-4">
                 <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                   <TrendingUp className="w-5 h-5 text-primary" />
                 </div>
                 <div>
                   <h3 className="text-sm font-semibold tracking-tight text-foreground mb-1">Aconselhamento Automático</h3>
                   <p className="text-sm text-foreground/80 font-light leading-relaxed">
                     {dna.action}
                   </p>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
