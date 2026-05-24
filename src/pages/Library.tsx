import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CATEGORIES } from '@/lib/curated-library';
import { BookOpen, Search, Plus, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function Library() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('biblioteca');
  const [filter, setFilter] = useState('todos');
  
  const [globalLibrary, setGlobalLibrary] = useState<any[]>([]);
  const [myBooks, setMyBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load Global Library
      const libSnap = await getDocs(collection(db, 'library_books'));
      const lib: any[] = [];
      libSnap.forEach(d => lib.push({ id: d.id, ...d.data() }));
      lib.sort((a,b) => (a.recommendOrder || 0) - (b.recommendOrder || 0));
      setGlobalLibrary(lib);
    } catch (error) {
      console.error("Error loading library_books:", error);
    }

    try {
      // Load My Books
      const q = query(collection(db, 'books'), where('userId', '==', user?.uid));
      const querySnapshot = await getDocs(q);
      const books: any[] = [];
      querySnapshot.forEach((doc) => {
        books.push({ id: doc.id, ...doc.data() });
      });
      setMyBooks(books);
    } catch (error) {
      console.error("Error loading my books:", error);
    } finally {
      setLoading(false);
    }
  };

  const startReading = async (book: any) => {
    if (!user) return;
    
    // Check if already reading
    const isAlreadyAdded = myBooks.find(b => b.title === book.title);
    if (isAlreadyAdded) {
      navigate(`/dashboard/book/${isAlreadyAdded.id}`);
      return;
    }

    try {
      const docRef = await addDoc(collection(db, 'books'), {
        userId: user.uid,
        title: book.title,
        author: book.author || '',
        libraryBookId: book.id,
        pdfUrl: book.pdfUrl || null,
        coverImageUrl: book.coverImageUrl || null,
        totalPages: book.totalPages || 100, // Estimated or real
        pagesRead: 0,
        status: 'reading',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast.success('Obra iniciada no acervo pessoal.');
      navigate(`/dashboard/book/${docRef.id}`);
    } catch (error) {
      toast.error('Erro ao iniciar obra.');
      console.error("Error starting book:", error);
    }
  };

  const filteredLibrary = filter === 'todos' 
    ? globalLibrary 
    : globalLibrary.filter(b => b.category === filter);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-1">Biblioteca FORJORA</h1>
          <p className="text-sm text-muted-foreground font-light">
            Acervo curado para evolução máxima e seus livros em andamento.
          </p>
        </div>
      </div>

      <div className="flex gap-6 border-b border-border/50 pb-px">
        <button 
          onClick={() => setActiveTab('biblioteca')}
          className={`pb-2 text-sm font-medium transition-colors border-b-2 ${activeTab === 'biblioteca' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Acervo Curado
        </button>
        <button 
          onClick={() => setActiveTab('meus-livros')}
          className={`pb-2 text-sm font-medium transition-colors border-b-2 ${activeTab === 'meus-livros' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Meus Livros
        </button>
      </div>

      {activeTab === 'biblioteca' && (
        <div className="space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            <Button 
              variant={filter === 'todos' ? 'default' : 'outline'} 
              size="sm" 
              onClick={() => setFilter('todos')}
              className={filter === 'todos' ? '' : 'border-border/50 text-muted-foreground'}
            >
              Todos
            </Button>
            {CATEGORIES.map(cat => (
              <Button 
                key={cat}
                variant={filter === cat ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setFilter(cat)}
                className={filter === cat ? '' : 'border-border/50 text-muted-foreground capitalize'}
              >
                {cat}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="h-full flex flex-col bg-card/30 border-border/50">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="w-full">
                        <Skeleton className="h-3 w-16 mb-2" />
                        <Skeleton className="h-5 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="w-12 h-16 flex-shrink-0 rounded" />
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <Skeleton className="h-3 w-full mb-2" />
                    <Skeleton className="h-3 w-full mb-2" />
                    <Skeleton className="h-3 w-2/3 mb-4" />
                    <Skeleton className="h-10 w-full rounded" />
                  </CardContent>
                  <CardFooter className="pt-0 border-t border-border/20 mt-auto px-6 py-4">
                    <Skeleton className="h-9 w-full" />
                  </CardFooter>
                </Card>
              ))
            ) : filteredLibrary.map((book, i) => (
              <motion.div key={book.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Card className="h-full flex flex-col bg-card/30 border-border/50 hover:border-primary/30 transition-colors">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground mb-2 block">{book.category}</span>
                        <CardTitle className="text-lg leading-tight">{book.title}</CardTitle>
                        <CardDescription className="text-xs mt-1">{book.author}</CardDescription>
                      </div>
                      <div className="w-12 h-16 bg-secondary flex-shrink-0 rounded border border-border/40 overflow-hidden relative">
                        {book.coverImageUrl ? (
                          <img src={book.coverImageUrl} alt="Capa" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-secondary/50">
                            <BookOpen className="w-4 h-4 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <p className="text-sm font-light text-muted-foreground line-clamp-3 mb-4">
                      {book.description}
                    </p>
                    <div className="bg-secondary/40 rounded p-3 text-xs font-mono">
                      <p className="text-foreground/80 mb-1"><span className="text-primary font-bold">Objetivo:</span> {book.objective}</p>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0 border-t border-border/20 mt-auto px-6 py-4">
                    {book.pdfUrl ? (
                      <Button onClick={() => startReading(book)} className="w-full text-xs h-9 bg-foreground text-background">
                        <Plus className="w-3 h-3 mr-2" /> Iniciar Trilha
                      </Button>
                    ) : (
                      <Button disabled className="w-full text-xs h-9 bg-secondary text-muted-foreground opacity-70 cursor-not-allowed">
                        <FileText className="w-3 h-3 mr-2" /> PDF em Processamento
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'meus-livros' && (
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="bg-card/30 border-border/50">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <Skeleton className="w-16 h-24 rounded flex-shrink-0" />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <Skeleton className="h-3 w-20 mb-2" />
                          <Skeleton className="h-5 w-3/4 mb-2" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                        <div className="mt-4">
                          <div className="flex justify-between mb-1.5">
                            <Skeleton className="h-2 w-12" />
                            <Skeleton className="h-2 w-8" />
                          </div>
                          <Skeleton className="h-1 w-full rounded-full" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : myBooks.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border/50 rounded-xl">
              <BookOpen className="w-8 h-8 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-base font-medium mb-1">Nenhum livro iniciado</h3>
              <p className="text-sm text-muted-foreground font-light">Explore o acervo curado e inicie sua jornada.</p>
              <Button onClick={() => setActiveTab('biblioteca')} variant="outline" className="mt-4 border-border/50">
                Ver Acervo
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {myBooks.map((book) => {
                const per = book.totalPages ? Math.round((book.pagesRead / book.totalPages) * 100) : 0;
                return (
                  <Card key={book.id} onClick={() => navigate(`/dashboard/book/${book.id}`)} className="cursor-pointer bg-card/30 border-border/50 hover:bg-secondary/20 transition-all group">
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                         <div className="w-16 h-24 bg-secondary rounded border border-border/40 group-hover:border-primary/50 transition-colors overflow-hidden relative flex-shrink-0">
                           {book.coverImageUrl ? (
                             <img src={book.coverImageUrl} alt="Capa" className="w-full h-full object-cover" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center bg-secondary/30">
                               <BookOpen className="w-6 h-6 text-muted-foreground/30" />
                             </div>
                           )}
                         </div>
                         <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <span className={`text-[10px] uppercase font-mono tracking-wider ${book.status === 'completed' ? 'text-green-500' : 'text-primary'}`}>
                                  {book.status === 'completed' ? 'Concluído' : 'Em Leitura'}
                                </span>
                              </div>
                              <h3 className="text-lg font-medium tracking-tight mb-1">{book.title}</h3>
                              {book.author && <p className="text-xs text-muted-foreground">{book.author}</p>}
                            </div>
                            
                            <div className="mt-4">
                              <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-1.5">
                                <span>{book.pagesRead} / {book.totalPages} pg</span>
                                <span>{per}%</span>
                              </div>
                              <div className="w-full h-1 bg-secondary rounded-full overflow-hidden">
                                <div className="h-full bg-foreground rounded-full" style={{ width: `${per}%` }}></div>
                              </div>
                            </div>
                         </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
