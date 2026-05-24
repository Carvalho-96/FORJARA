import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { BookOpen, Brain, PenTool, Target, Clock, ArrowRight, ArrowLeft, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addDays } from 'date-fns';
import { toast } from 'sonner';

const STEPS = [
  { id: 1, title: 'Ler', icon: BookOpen, desc: 'Absorção de dados estruturados.' },
  { id: 2, title: 'Refletir', icon: Brain, desc: 'Processamento cognitivo.' },
  { id: 3, title: 'Resumir', icon: PenTool, desc: 'Síntese de alto valor.' },
  { id: 4, title: 'Aplicar', icon: Target, desc: 'Transferência para realidade.' },
  { id: 5, title: 'Revisar', icon: Clock, desc: 'Fixação em memória de longo prazo.' },
  { id: 6, title: 'Evoluir', icon: Flame, desc: 'Gamificação e evolução.' }
];

export default function Session() {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Form Data
  const [formData, setFormData] = useState({
    pagesRead: '',
    chapter: '',
    timeSpent: '',
    reflection: '',
    summary: '',
    application: ''
  });

  useEffect(() => {
    const fetchBook = async () => {
      if (!bookId) return;
      try {
        const docRef = doc(db, 'books', bookId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setBook({ id: docSnap.id, ...docSnap.data() });
        } else {
          toast.error("Livro não encontrado.");
          navigate('/dashboard/library');
        }
      } catch (error) {
        console.error("Error fetching book:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [bookId, navigate]);

  const handleNext = () => {
    // Validation
    if (currentStep === 1) {
      if (!formData.pagesRead) return toast.error("Preencha as páginas lidas.");
    }
    if (currentStep === 2) {
      if (!formData.reflection) return toast.error("Registre sua reflexão.");
    }
    if (currentStep === 3) {
      if (!formData.summary) return toast.error("Escreva um resumo.");
    }
    if (currentStep === 4) {
      if (!formData.application) return toast.error("Defina uma ação prática.");
    }

    if (currentStep < 5) setCurrentStep(c => c + 1);
    else if (currentStep === 5) finishSession();
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(c => c - 1);
  };

  const finishSession = async () => {
    if (!user || !book) return;
    setSaving(true);
    try {
      const pRead = parseInt(formData.pagesRead) || 0;
      const tSpent = parseInt(formData.timeSpent) || 0;

      // 1. Criar Sessão de Leitura
      const sessionRef = await addDoc(collection(db, 'reading_sessions'), {
        userId: user.uid,
        bookId: book.id,
        date: new Date().toISOString(),
        pagesRead: pRead,
        timeSpent: tSpent,
        chapter: formData.chapter,
        reflection: formData.reflection,
        learnings: formData.summary, // using learnings as summary for backward compatibility
        createdAt: serverTimestamp(),
        reviewsDone: {
          '24 Horas': false,
          '7 Dias': false,
          '30 Dias': false
        }
      });

      // 2. Criar Aplicação Prática
      await addDoc(collection(db, 'applications'), {
        userId: user.uid,
        bookId: book.id,
        sessionId: sessionRef.id,
        task: formData.application,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      // 3. Atualizar Livro
      const newTotalPages = (book.pagesRead || 0) + pRead;
      let status = book.status;
      if (book.totalPages && newTotalPages >= book.totalPages) status = 'completed';

      await updateDoc(doc(db, 'books', book.id), {
        pagesRead: newTotalPages,
        status: status,
        updatedAt: serverTimestamp()
      });

      // 4. Atualizar Usuário
      const xpGained = (pRead * 2) + 50; // XP form: Pages + Application bonus
      
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      let newStreak = 1;
      let currentXp = 0;
      if (userSnap.exists()) {
        const u = userSnap.data();
        currentXp = u.xp || 0;
        const lastRead = u.lastReadDate;
        const todayStr = new Date().toISOString().split('T')[0];
        
        if (lastRead) {
          const lastDateStr = lastRead.split('T')[0];
          if (lastDateStr === todayStr) {
            newStreak = u.streak || 1;
          } else {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastDateStr === yesterday.toISOString().split('T')[0]) {
              newStreak = (u.streak || 0) + 1;
            }
          }
        }
      }

      await updateDoc(userRef, {
        xp: increment(xpGained),
        pagesReadTotal: increment(pRead),
        streak: newStreak,
        lastReadDate: new Date().toISOString(),
        updatedAt: serverTimestamp()
      });

      setCurrentStep(6); // Move to Evolve view

    } catch (e) {
      console.error(e);
      toast.error("Erro ao finalizar método FORJORA.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground flex h-screen items-center justify-center">Inicializando Método FORJORA...</div>;
  if (!book) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col absolute inset-0 z-50 overflow-hidden">
      
      {/* Top Header */}
      <header className="h-16 border-b border-border/40 flex items-center px-4 md:px-8 justify-between shrink-0 bg-card/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-secondary rounded-full transition-colors">
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <div className="hidden md:flex flex-col">
            <p className="text-[10px] font-mono tracking-widest uppercase text-muted-foreground">Método FORJORA</p>
            <p className="text-sm font-semibold text-foreground tracking-tight line-clamp-1">{book.title}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 md:gap-3">
          {STEPS.map((step) => {
             const Icon = step.icon;
             const isPast = step.id < currentStep;
             const isActive = step.id === currentStep;
             return (
               <div key={step.id} className="flex flex-col items-center gap-1">
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                   isActive ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.3)] scale-110' :
                   isPast ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/50' :
                   'bg-secondary text-muted-foreground/50 border border-border/50'
                 }`}>
                   {isPast ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                 </div>
                 <span className="text-[8px] font-mono uppercase tracking-widest hidden md:block text-muted-foreground/80">{step.title}</span>
               </div>
             )
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto w-full relative">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
         
         <div className="max-w-2xl mx-auto p-4 md:p-8 pt-12 md:pt-20">
            <AnimatePresence mode="wait">
              
              {/* STEP 1: LER */}
              {currentStep === 1 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <div className="text-center space-y-2">
                    <BookOpen className="w-10 h-10 text-primary mx-auto mb-4" />
                    <h2 className="text-3xl font-bold tracking-tight">Leitura Focada</h2>
                    <p className="text-muted-foreground font-light text-sm max-w-sm mx-auto">Registre o volume consumido. O conhecimento é o combustível primário do sistema.</p>
                  </div>
                  <Card className="bg-card/40 border-border/50 backdrop-blur shadow-none">
                    <CardContent className="p-6 md:p-8 space-y-6">
                       <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                           <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Páginas Lidas *</label>
                           <Input type="number" placeholder="Ex: 20" value={formData.pagesRead} onChange={e => setFormData({...formData, pagesRead: e.target.value})} className="h-14 text-xl font-mono bg-background" autoFocus />
                         </div>
                         <div className="space-y-2">
                           <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Tempo (Min) - Opc.</label>
                           <Input type="number" placeholder="Ex: 30" value={formData.timeSpent} onChange={e => setFormData({...formData, timeSpent: e.target.value})} className="h-14 text-xl font-mono bg-background" />
                         </div>
                       </div>
                       <div className="space-y-2">
                         <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Capítulo (Opcional)</label>
                         <Input placeholder="Qual parte do livro foi explorada?" value={formData.chapter} onChange={e => setFormData({...formData, chapter: e.target.value})} className="h-12 bg-background" />
                       </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* STEP 2: REFLETIR */}
              {currentStep === 2 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <div className="text-center space-y-2">
                    <Brain className="w-10 h-10 text-primary mx-auto mb-4" />
                    <h2 className="text-3xl font-bold tracking-tight">Processamento Cognitivo</h2>
                    <p className="text-muted-foreground font-light text-sm max-w-sm mx-auto">O que ressoou com você? Transcreva sua interpretação crua e pessoal do que acabou de ler.</p>
                  </div>
                  <Card className="bg-card/40 border-border/50 backdrop-blur shadow-none">
                    <CardContent className="p-6 md:p-8 space-y-4">
                       <Textarea 
                         placeholder="Minha percepção foi que o autor..." 
                         value={formData.reflection} 
                         onChange={e => setFormData({...formData, reflection: e.target.value})} 
                         className="min-h-[200px] resize-none text-base border-border/50 focus-visible:ring-primary/50 bg-background" autoFocus 
                       />
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* STEP 3: RESUMIR */}
              {currentStep === 3 && (
                <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <div className="text-center space-y-2">
                    <PenTool className="w-10 h-10 text-primary mx-auto mb-4" />
                    <h2 className="text-3xl font-bold tracking-tight">Síntese de Valor</h2>
                    <p className="text-muted-foreground font-light text-sm max-w-sm mx-auto">Destile a ideia central. Se você tivesse que explicar o que aprendeu em poucas palavras.</p>
                  </div>
                  <Card className="bg-card/40 border-border/50 backdrop-blur shadow-none">
                    <CardContent className="p-6 md:p-8 space-y-4">
                       <Textarea 
                         placeholder="A ideia principal é..." 
                         value={formData.summary} 
                         onChange={e => setFormData({...formData, summary: e.target.value})} 
                         className="min-h-[150px] resize-none text-base border-border/50 focus-visible:ring-primary/50 bg-background" autoFocus 
                       />
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* STEP 4: APLICAR */}
              {currentStep === 4 && (
                <motion.div key="s4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <div className="text-center space-y-2">
                    <Target className="w-10 h-10 text-primary mx-auto mb-4" />
                    <h2 className="text-3xl font-bold tracking-tight">Ablação da Realidade</h2>
                    <p className="text-muted-foreground font-light text-sm max-w-sm mx-auto">Teoria sem prática é inútil. Qual ação concreta você vai tomar baseada no que aprendeu?</p>
                  </div>
                  <Card className="bg-emerald-500/5 border-emerald-500/20 backdrop-blur shadow-none">
                    <CardContent className="p-6 md:p-8 space-y-4">
                       <div className="space-y-2">
                         <label className="text-xs font-mono uppercase tracking-widest text-emerald-500 font-semibold">Tática de Impacto Direto</label>
                         <Input 
                           placeholder="Vou mudar a forma como planejo meu dia focando na..." 
                           value={formData.application} 
                           onChange={e => setFormData({...formData, application: e.target.value})} 
                           className="h-16 text-sm font-medium border-emerald-500/30 focus-visible:ring-emerald-500/50 bg-background" autoFocus 
                         />
                       </div>
                       <p className="text-xs text-muted-foreground font-light"><Sparkles className="w-3 h-3 inline mr-1 text-emerald-500/70" />Esta ação será enviada para o módulo de Execução.</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* STEP 5: REVISAR */}
              {currentStep === 5 && (
                <motion.div key="s5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                  <div className="text-center space-y-2">
                    <Clock className="w-10 h-10 text-blue-500 mx-auto mb-4" />
                    <h2 className="text-3xl font-bold tracking-tight">Ancoragem Temporal</h2>
                    <p className="text-muted-foreground font-light text-sm max-w-sm mx-auto">Sua síntese foi agendada para repetição espaçada. A curva de esquecimento foi hackeada.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     <Card className="bg-card/40 border-border/50 shadow-none text-center">
                        <CardContent className="p-6">
                           <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Amanhã</p>
                           <p className="text-lg font-bold text-foreground">24 Horas</p>
                           <p className="text-xs text-muted-foreground mt-2 font-light">{format(addDays(new Date(), 1), 'dd/MM/yyyy')}</p>
                        </CardContent>
                     </Card>
                     <Card className="bg-card/40 border-border/50 shadow-none text-center">
                        <CardContent className="p-6">
                           <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Próxima Semana</p>
                           <p className="text-lg font-bold text-foreground">7 Dias</p>
                           <p className="text-xs text-muted-foreground mt-2 font-light">{format(addDays(new Date(), 7), 'dd/MM/yyyy')}</p>
                        </CardContent>
                     </Card>
                     <Card className="bg-card/40 border-border/50 shadow-none text-center">
                        <CardContent className="p-6">
                           <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Próximo Mês</p>
                           <p className="text-lg font-bold text-foreground">30 Dias</p>
                           <p className="text-xs text-muted-foreground mt-2 font-light">{format(addDays(new Date(), 30), 'dd/MM/yyyy')}</p>
                        </CardContent>
                     </Card>
                  </div>
                </motion.div>
              )}

              {/* STEP 6: EVOLUIR (Final) */}
              {currentStep === 6 && (
                <motion.div key="s6" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8 text-center pt-8">
                  <div className="relative inline-block">
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
                    <Flame className="w-20 h-20 text-orange-500 relative z-10 mx-auto animate-pulse" />
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-4xl font-bold tracking-tight text-foreground">Sessão Forjada</h2>
                    <p className="text-muted-foreground font-light text-lg">Você não apenas leu. Você evoluiu.</p>
                  </div>
                  
                  <div className="flex justify-center gap-6 py-6">
                     <div className="text-center">
                       <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">XP Ganho</p>
                       <p className="text-3xl font-mono font-bold text-primary">+{((parseInt(formData.pagesRead) || 0) * 2) + 50}</p>
                     </div>
                     <div className="w-px bg-border/50"></div>
                     <div className="text-center">
                       <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">Ação Pressionada</p>
                       <p className="text-3xl font-mono font-bold text-emerald-500">1</p>
                     </div>
                  </div>

                  <Button onClick={() => navigate(`/dashboard/book/${bookId}`)} className="h-12 px-8 bg-primary text-primary-foreground hover:bg-primary/90 mt-4 text-sm tracking-wide">
                     Retornar ao Quartel-General
                  </Button>
                </motion.div>
              )}

            </AnimatePresence>
         </div>
      </main>

      {/* Footer Controls */}
      {currentStep < 6 && (
        <footer className="h-20 border-t border-border/40 shrink-0 bg-background/50 backdrop-blur-md flex items-center justify-between px-4 md:px-8">
          <Button variant="ghost" className="text-muted-foreground" onClick={handlePrev} disabled={currentStep === 1 || saving}>
             Retornar
          </Button>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground hidden md:block">
              Etapa {currentStep} de 5
            </span>
            <Button onClick={handleNext} disabled={saving} className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 px-6 font-medium">
              {currentStep === 5 ? (
                 saving ? 'Forjando...' : 'Finalizar Ciclo'
              ) : (
                 <>Próxima Etapa <ArrowRight className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </div>
        </footer>
      )}

    </div>
  );
}
