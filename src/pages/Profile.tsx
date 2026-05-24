import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Shield, Sword, Crown, Target, Flame, BookOpen, Share2, ArrowLeft } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const INTELLECTUAL_RANKS = [
  { name: 'Iniciado', minXp: 0, icon: Shield, color: 'text-slate-400', border: 'border-slate-400/20', bg: 'bg-slate-400/5', desc: 'Jornada iniciada.' },
  { name: 'Scholar', minXp: 500, icon: BookOpen, color: 'text-blue-500', border: 'border-blue-500/20', bg: 'bg-blue-500/5', desc: 'Absorção teórica consistente.' },
  { name: 'Builder', minXp: 1500, icon: Target, color: 'text-emerald-500', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5', desc: 'Transformando teoria em estrutura.' },
  { name: 'Executor', minXp: 3000, icon: Sword, color: 'text-orange-500', border: 'border-orange-500/20', bg: 'bg-orange-500/5', desc: 'Ação pragmática e implacável.' },
  { name: 'Strategos', minXp: 6000, icon: Crown, color: 'text-purple-500', border: 'border-purple-500/20', bg: 'bg-purple-500/5', desc: 'Visão de longo prazo consolidada.' },
  { name: 'Elite Mind', minXp: 12000, icon: Flame, color: 'text-rose-500', border: 'border-rose-500/20', bg: 'bg-rose-500/5', desc: 'Desempenho cognitivo de alto nível.' },
  { name: 'Master of Discipline', minXp: 25000, icon: Trophy, color: 'text-amber-500', border: 'border-amber-500/20', bg: 'bg-amber-500/5', desc: 'Domínio absoluto sobre impulsos.' },
];

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState<any>(null);
  const [recentBooks, setRecentBooks] = useState<any[]>([]);
  const [stats, setStats] = useState({ completedBooks: 0, totalApps: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      try {
        const uSnap = await getDoc(doc(db, 'users', id));
        if (uSnap.exists()) {
          setProfileUser({ id: uSnap.id, ...uSnap.data() });
        } else {
          setProfileUser(null);
          return;
        }

        // Fetch recent books
        const bQ = query(collection(db, 'books'), where('userId', '==', id), orderBy('updatedAt', 'desc'), limit(4));
        const bSnap = await getDocs(bQ);
        const books: any[] = [];
        bSnap.forEach(d => books.push({ id: d.id, ...d.data() }));
        setRecentBooks(books);

        // Fetch completed books count
        const bcQ = query(collection(db, 'books'), where('userId', '==', id), where('status', '==', 'completed'));
        const bcSnap = await getDocs(bcQ);

        // Fetch applications count
        const aq = query(collection(db, 'applications'), where('userId', '==', id), where('status', '==', 'completed'));
        const aqSnap = await getDocs(aq);

        setStats({
          completedBooks: bcSnap.docs.length,
          totalApps: aqSnap.docs.length
        });

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <div className="flex justify-between items-center mb-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-8 w-24" />
        </div>

        <div className="relative">
          <Skeleton className="h-40 rounded-t-2xl border-none" />
          
          <Card className="rounded-t-none border-t-0 bg-card/60 pt-16 pb-10 px-8 relative">
            <Skeleton className="absolute -top-16 left-8 w-32 h-32 rounded-2xl" />

            <div className="flex flex-col md:flex-row md:justify-between md:items-start mt-2">
              <div>
                <Skeleton className="h-10 w-64 mb-2" />
                <div className="flex items-center gap-3 mt-2">
                   <Skeleton className="h-6 w-24" />
                   <Skeleton className="h-4 w-40" />
                </div>
              </div>
              
              <div className="mt-6 md:mt-0 md:text-right flex flex-col md:items-end">
                <Skeleton className="h-3 w-32 mb-2" />
                <Skeleton className="h-10 w-24" />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 pt-8 border-t border-border/30">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Skeleton className="h-8 w-40 mb-4" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {Array.from({ length: 4 }).map((_, i) => (
               <Card key={i} className="bg-card/20 shadow-none flex flex-row">
                  <Skeleton className="w-20 rounded-none h-24 flex-shrink-0" />
                  <CardContent className="p-4 flex flex-col justify-center w-full">
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-3 w-1/2" />
                  </CardContent>
               </Card>
             ))}
          </div>
        </div>
      </div>
    );
  }
  if (!profileUser) return <div className="p-8 text-center text-sm font-mono text-muted-foreground">Usuário não encontrado.</div>;

  const xp = profileUser.xp || 0;
  const currentLeague = INTELLECTUAL_RANKS.slice().reverse().find(l => xp >= l.minXp) || INTELLECTUAL_RANKS[0];

  const handleShare = () => {
    // Implement standard Web Share API if available
    if (navigator.share) {
      navigator.share({
        title: `Perfil de ${profileUser.name} no FORJORA`,
        text: `Confira meu perfil: ${xp} XP, ${profileUser.streak || 0} dias de foco.`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link do perfil copiado!");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-center mb-2">
         <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
           <ArrowLeft className="w-3 h-3" /> VOLTAR
         </button>
         <Button onClick={handleShare} variant="ghost" size="sm" className="text-xs h-8 text-muted-foreground hover:text-foreground">
           <Share2 className="w-3 h-3 mr-2" /> Compartilhar
         </Button>
      </div>

      <div className="relative">
        <div className={cn("h-40 rounded-t-2xl border border-border/40 overflow-hidden relative", currentLeague.bg)}>
          <div className="absolute inset-0 bg-gradient-to-tr from-background/20 to-transparent"></div>
          {/* Subtle pattern or grid in the background could be added here */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 filter contrast-150"></div>
        </div>
        
        <Card className="rounded-t-none border-t-0 bg-card/60 backdrop-blur border-border/50 shadow-none pt-16 pb-10 px-8 relative">
          <div className={cn("absolute -top-16 left-8 w-32 h-32 rounded-2xl flex items-center justify-center shadow-xl border-4 border-background backdrop-blur-md", currentLeague.bg)}>
             <currentLeague.icon className={cn("w-12 h-12", currentLeague.color)} />
          </div>

          <div className="flex flex-col md:flex-row md:justify-between md:items-start mt-2">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground">{profileUser.name}</h1>
              <div className="flex items-center gap-3 mt-2">
                 <span className={cn("text-xs font-mono uppercase tracking-widest font-bold px-2.5 py-1 rounded-sm border", currentLeague.color, currentLeague.border, currentLeague.bg)}>
                   {currentLeague.name}
                 </span>
                 <span className="text-xs text-muted-foreground font-light">{currentLeague.desc}</span>
              </div>
            </div>
            
            <div className="mt-6 md:mt-0 text-left md:text-right">
              <p className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground mb-1">Reputação Intelectual</p>
              <p className={cn("text-3xl font-mono font-bold flex items-center md:justify-end gap-2", currentLeague.color)}>
                {xp} <span className="text-sm font-light text-muted-foreground">XP</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 pt-8 border-t border-border/30">
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground flex items-center gap-1.5"><Shield className="w-3 h-3 text-slate-400"/> Disciplina</p>
              <p className="text-2xl font-bold font-mono">{profileUser.streak || 0} <span className="text-xs text-muted-foreground font-light">dias</span></p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground flex items-center gap-1.5"><BookOpen className="w-3 h-3 text-blue-500" /> Acervo Lido</p>
              <p className="text-2xl font-bold font-mono">{stats.completedBooks} <span className="text-xs text-muted-foreground font-light">obras</span></p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground flex items-center gap-1.5"><Target className="w-3 h-3 text-emerald-500"/> Aplicações</p>
              <p className="text-2xl font-bold font-mono">{stats.totalApps} <span className="text-xs text-muted-foreground font-light">práticas</span></p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-mono tracking-widest text-muted-foreground flex items-center gap-1.5"><Flame className="w-3 h-3 text-orange-500"/> Intensidade</p>
              <p className="text-2xl font-bold font-mono">{(xp / Math.max(1, (profileUser.streak || 1))).toFixed(0)} <span className="text-xs text-muted-foreground font-light">XP/dia</span></p>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-medium tracking-tight border-b border-border/40 pb-2 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          Acervo Pessoal
        </h2>
        
        {recentBooks.length === 0 ? (
          <div className="p-8 border border-dashed border-border/50 text-center rounded-xl bg-card/10 text-muted-foreground text-sm font-light">
            Este perfil ainda não iniciou sua jornada literária.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {recentBooks.map(book => (
               <Card key={book.id} className="bg-card/20 border-border/50 shadow-none flex flex-row hover:bg-card/40 transition-colors">
                  <div className="w-20 bg-secondary/80 flex-shrink-0 flex items-center justify-center border-r border-border/30 overflow-hidden relative">
                    {book.coverImageUrl ? (
                       <img src={book.coverImageUrl} alt="Capa" className="w-full h-full object-cover" />
                    ) : (
                       <span className="text-[10px] text-muted-foreground/50 font-mono -rotate-90 uppercase tracking-widest whitespace-nowrap line-clamp-1">{book.title}</span>
                    )}
                  </div>
                  <CardContent className="p-4 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-semibold ${book.status === 'completed' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-primary/10 text-primary border border-primary/20'}`}>
                        {book.status === 'completed' ? 'Concluído' : 'Em Leitura'}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold tracking-tight text-foreground line-clamp-1">{book.title}</h3>
                    <p className="text-xs text-muted-foreground font-light">{book.author}</p>
                  </CardContent>
               </Card>
             ))}
          </div>
        )}
      </div>

    </div>
  );
}
