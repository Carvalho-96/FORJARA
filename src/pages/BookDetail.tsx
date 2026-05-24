import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, orderBy, updateDoc, serverTimestamp, limit } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useLiquidTheme, CategoryTheme } from '@/contexts/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, Clock, CheckCircle2, Flame, Sparkles, BrainCircuit, TargetIcon, Rocket, PenTool, Droplet } from 'lucide-react';
import { toast } from 'sonner';

export default function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { activeTheme, setTheme, resetTheme } = useLiquidTheme();
  
  const [book, setBook] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagesReadInput, setPagesReadInput] = useState('');

  const loadBookData = async () => {
    if (!id || !user) return;
    setLoading(true);
    try {
      const bookRef = doc(db, 'books', id);
      const bookSnap = await getDoc(bookRef);
      
      if (bookSnap.exists() && bookSnap.data().userId === user.uid) {
        const bData: any = { id: bookSnap.id, ...bookSnap.data() };
        setBook(bData);
        setPagesReadInput(bData.pagesRead?.toString() || '0');
        
        // Load sessions
        const sq = query(collection(db, 'reading_sessions'), where('bookId', '==', id), orderBy('createdAt', 'desc'), limit(5));
        const sessionSnap = await getDocs(sq);
        const sess: any[] = [];
        sessionSnap.forEach(d => sess.push({ id: d.id, ...d.data() }));
        setSessions(sess);

        // Load applications
        const aq = query(collection(db, 'applications'), where('bookId', '==', id), orderBy('createdAt', 'desc'));
        const appSnap = await getDocs(aq);
        const apps: any[] = [];
        appSnap.forEach(d => apps.push({ id: d.id, ...d.data() }));
        setApplications(apps);

      } else {
        navigate('/dashboard/library');
      }
    } catch (error) {
      console.error("Error loading book:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookData();
    return () => resetTheme(); // Liquid UI Cleanup
  }, [id, user]);

  useEffect(() => {
    // Auto-detect theme based on book tags
    if (book?.tags) {
      if (book.tags.includes('finanças')) setTheme('financas');
      else if (book.tags.includes('liderança')) setTheme('lideranca');
      else if (book.tags.includes('filosofia')) setTheme('filosofia');
      else if (book.tags.includes('saúde') || book.tags.includes('meditação')) setTheme('saude');
      else if (book.tags.includes('foco') || book.tags.includes('técnico')) setTheme('foco');
    }
  }, [book]);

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

  const updateProgress = async () => {
    const pages = parseInt(pagesReadInput);
    if (isNaN(pages) || pages < 0) return toast.error("Número de páginas inválido.");
    const validPages = Math.min(pages, book.totalPages || 0);

    try {
      const isCompleting = validPages >= book.totalPages && book.status !== 'completed';
      
      await updateDoc(doc(db, 'books', id!), {
        pagesRead: validPages,
        updatedAt: serverTimestamp(),
        status: validPages >= book.totalPages ? 'completed' : 'reading'
      });
      
      setBook({ ...book, pagesRead: validPages, status: validPages >= book.totalPages ? 'completed' : 'reading' });
      
      if (isCompleting) {
        // Update xp potentially here if desired
        toast.success("Evolução registrada. Obra finalizada!");
      } else {
        toast.success("Evolução registrada com sucesso.");
      }

    } catch (e) {
      toast.error("Erro ao registrar avanço.");
    }
  };


  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground uppercase tracking-widest">Sincronizando dados milimétricos...</div>;
  if (!book) return null;

  const progress = book.totalPages ? Math.round((book.pagesRead / book.totalPages) * 100) : 0;
  const timeTotal = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 transition-theme">
      <div className="flex items-center justify-between mb-2">
        <button onClick={() => navigate('/dashboard/library')} className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors group">
          <ArrowLeft className="w-3 h-3 group-hover:text-primary transition-colors" /> VOLTAR PARA BIBLIOTECA
        </button>
        
        {/* LIQUID UI DEMO CONTROLS */}
        <div className="flex items-center gap-2 bg-secondary/30 p-1.5 rounded-lg border border-border/50 backdrop-blur-sm">
          <Droplet className="w-3 h-3 text-primary animate-pulse ml-2" />
          <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground mr-1">Liquid UI</span>
          {(['default', 'foco', 'filosofia', 'saude', 'financas'] as CategoryTheme[]).map(t => (
            <button 
              key={t}
              onClick={() => setTheme(t)}
              className={`w-4 h-4 rounded-full border transition-all ${activeTheme === t ? 'scale-125 border-primary shadow-[0_0_10px_var(--theme-primary)]' : 'border-border opacity-50 hover:opacity-100'}`}
              style={{ backgroundColor: t === 'default' ? '#f97316' : t === 'foco' ? '#0ea5e9' : t === 'filosofia' ? '#a855f7' : t === 'saude' ? '#22c55e' : '#eab308' }}
              title={`Simular contexto: ${t}`}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="w-48 h-72 bg-secondary/50 rounded-lg border border-border/50 shrink-0 shadow-[0_8px_30px_rgb(0,0,0,0.12)] relative overflow-hidden flex items-center justify-center">
            {book.coverImageUrl ? (
               <img src={book.coverImageUrl} alt="Capa" className="w-full h-full object-cover" />
            ) : (
               <div className="w-full h-full flex flex-col items-center justify-center bg-secondary/30 p-4 text-center">
                 <BookOpen className="w-8 h-8 text-muted-foreground/30 mb-3" />
                 <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground/50 line-clamp-3">{book.title}</span>
               </div>
            )}
            {book.status === 'completed' && <div className="absolute inset-0 bg-emerald-500/10 mix-blend-overlay"></div>}
        </div>
        
        <div className="flex-1 w-full space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold ${book.status === 'completed' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-primary/10 text-primary border border-primary/20'}`}>
                {book.status === 'completed' ? 'Concluído' : 'Em Leitura'}
              </span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">{book.title}</h1>
            <p className="text-lg text-muted-foreground font-light">{book.author}</p>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-border/40">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider mb-1 flex items-center gap-1"><BrainCircuit className="w-3 h-3" /> Progresso</p>
              <p className={`font-mono text-xl font-bold ${book.status === "completed" ? "text-emerald-500" : ""}`}>{progress}%</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider mb-1 flex items-center gap-1"><BookOpen className="w-3 h-3" /> Páginas</p>
              <p className="font-mono text-xl">{book.pagesRead} <span className="text-sm text-muted-foreground font-light">/ {book.totalPages || '?'}</span></p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase font-mono tracking-wider mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Foco</p>
              <p className="font-mono text-xl">{Math.round(timeTotal / 60)}h {timeTotal % 60}m</p>
            </div>
          </div>

          <div>
             <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden border border-border/20">
               <div className={`h-full ${book.status === 'completed' ? 'bg-emerald-500' : 'bg-foreground'} rounded-full transition-all duration-1000 ease-out`} style={{ width: `${progress}%` }}></div>
             </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {book.pdfUrl ? (
              <Button onClick={() => navigate(`/dashboard/read/${book.id}`)} className="bg-rose-500 hover:bg-rose-600 text-white font-medium shadow-[0_0_20px_rgba(244,63,94,0.2)]">
                <BookOpen className="w-4 h-4 mr-2" /> Modo Leitura (PDF)
              </Button>
            ) : (
              <Button disabled className="bg-secondary text-muted-foreground font-medium opacity-70 cursor-not-allowed">
                <BookOpen className="w-4 h-4 mr-2" /> PDF em Breve
              </Button>
            )}
            <Button onClick={() => navigate(`/dashboard/session/${book.id}`)} className="bg-foreground text-background font-medium hover:bg-foreground/90 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              <Flame className="w-4 h-4 mr-2" /> Iniciar Método FORJORA
            </Button>
          </div>

          {/* Quick Progress Update (Manual) */}
          <Card className="bg-secondary/20 shadow-none border-border/50 mt-4">
             <CardHeader className="py-3 px-4 flex flex-row items-center justify-between border-b border-border/30 bg-card/30">
               <div>
                  <CardTitle className="text-xs font-mono uppercase tracking-widest flex items-center gap-2 text-foreground">
                    <PenTool className="w-3 h-3" /> Declaração de Avanço Manual
                  </CardTitle>
               </div>
             </CardHeader>
             <CardContent className="p-4">
                <p className="text-[10px] text-muted-foreground mb-3">Caso esteja lendo o conteúdo fisicamente ou por outra plataforma, registre seu progresso abaixo para manter as estatísticas em dia.</p>
                <div className="flex items-center gap-4">
                   <div className="relative">
                      <input 
                         type="number" 
                         value={pagesReadInput} 
                         onChange={(e) => setPagesReadInput(e.target.value)}
                         className="bg-background border border-border/50 rounded-md h-9 px-3 w-28 text-sm font-mono focus:ring-1 focus:ring-primary outline-none text-foreground pr-8"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground">pg</span>
                   </div>
                   <span className="text-xs font-mono text-muted-foreground tracking-widest">/ {book.totalPages || '?'}</span>
                   <Button onClick={updateProgress} variant="outline" size="sm" className="ml-auto h-9 bg-background">
                      Salvar Marco
                   </Button>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-medium tracking-tight border-b border-border/40 pb-2">Diário de Retenção</h2>
          
          {sessions.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border/50 rounded-xl bg-card/10">
              <BrainCircuit className="w-6 h-6 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground font-light">Nenhum registro ainda. O conhecimento só fixa quando extraído.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {sessions.map(s => (
                <Card key={s.id} className="bg-card/30 border-border/50 shadow-none">
                  <CardHeader className="pb-3 border-b border-border/30">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground tracking-widest">
                        <Clock className="w-3 h-3" />
                         {s.createdAt?.toDate().toLocaleDateString('pt-BR')} • {s.durationMinutes} min
                      </div>
                      <span className="text-xs font-mono font-bold text-primary border border-primary/20 bg-primary/10 px-2 py-1 rounded">+{s.pagesRead} pg</span>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    {s.learnings && (
                      <div>
                        <p className="text-[10px] uppercase font-mono tracking-widest text-primary mb-1">Aprendizados Principais</p>
                        <p className="text-sm font-light text-foreground/90 leading-relaxed border-l-2 border-primary/30 pl-3">{s.learnings}</p>
                      </div>
                    )}
                    {s.practicalApplication && (
                      <div className="bg-secondary/30 p-3 rounded-md border border-border/40">
                        <p className="text-[10px] uppercase font-mono tracking-widest text-emerald-500 mb-1 flex items-center gap-1.5"><Rocket className="w-3 h-3" /> Aplicação Prática Extraída</p>
                        <p className="text-sm font-medium leading-relaxed">{s.practicalApplication}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-medium tracking-tight border-b border-border/40 pb-2">Plano de Execução</h2>
          
          {applications.length === 0 ? (
            <div className="text-sm text-muted-foreground font-light p-4 bg-secondary/20 rounded-md border border-dashed border-border/50 text-center">
              Extraia ações táticas das sessões para preencher seu plano de execução.
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map(app => (
                <div key={app.id} className="flex items-start gap-3 p-3 bg-secondary/20 rounded-md border border-border/50 hover:border-border transition-colors group">
                  <button onClick={() => toggleTask(app.id, app.status)} className={`mt-0.5 w-4 h-4 rounded border flex flex-shrink-0 items-center justify-center transition-colors ${app.status === 'completed' ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'border-muted-foreground/50 hover:border-foreground'}`}>
                    {app.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                  </button>
                  <div className="flex-1">
                     <p className={`text-sm leading-tight ${app.status === 'completed' ? 'text-muted-foreground line-through' : 'text-foreground/90'}`}>
                       {app.task}
                     </p>
                     <p className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground mt-1.5 opacity-50 group-hover:opacity-100 transition-opacity">Prazo: {app.deadline || 'Contínuo'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
