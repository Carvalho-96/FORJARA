import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, addDoc, updateDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus, Bookmark, PenTool, LayoutTemplate } from 'lucide-react';
import { toast } from 'sonner';

// react-pdf
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Use UNPKG to prevent worker loader issues in standard Vite envs
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function Reader() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [book, setBook] = useState<any>(null);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  
  const [focusMode, setFocusMode] = useState(false);
  const [notes, setNotes] = useState<any[]>([]);
  const [currentNote, setCurrentNote] = useState('');

  // Sincronização Progressiva
  const saveProgressTimer = useRef<any>(null);

  useEffect(() => {
    loadBookAndNotes();
  }, [id, user]);

  const loadBookAndNotes = async () => {
    if (!id || !user) return;
    setLoading(true);
    try {
      const bookRef = doc(db, 'books', id);
      const bookSnap = await getDoc(bookRef);
      if (bookSnap.exists() && bookSnap.data().userId === user.uid) {
         const data = bookSnap.data();
         setBook({ id: bookSnap.id, ...data });
         
         const localSavedPage = localStorage.getItem(`forjora_reading_${id}`);
         if (localSavedPage) {
           setPageNumber(parseInt(localSavedPage, 10));
         } else {
           setPageNumber(data.pagesRead > 0 ? data.pagesRead : 1);
         }
         
         // Load Notes
         const nQ = query(collection(db, 'annotations'), where('bookId', '==', id), orderBy('pageNumber', 'asc'));
         const nSnap = await getDocs(nQ);
         const ns: any[] = [];
         nSnap.forEach(d => ns.push({ id: d.id, ...d.data() }));
         setNotes(ns);
      } else {
         navigate('/dashboard/library');
      }
    } catch(e) {
      console.error(e);
      toast.error('Erro ao carregar PDF.');
    } finally {
      setLoading(false);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    // update total pages in DB if it was 0 or incorrect
    if (book && book.totalPages !== numPages) {
       updateDoc(doc(db, 'books', book.id), { totalPages: numPages });
    }
  };

  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => {
       const newPage = prevPageNumber + offset;
       const validPage = Math.min(Math.max(1, newPage), numPages || 1);
       
       localStorage.setItem(`forjora_reading_${id}`, validPage.toString());
       
       // Sincronização em Background (Debounced)
       if (saveProgressTimer.current) clearTimeout(saveProgressTimer.current);
       saveProgressTimer.current = setTimeout(() => {
          syncProgress(validPage);
       }, 5000); // sync every 5 seconds of stabilization

       return validPage;
    });
  };

  const syncProgress = async (page: number) => {
     if (!book || !user) return;
     try {
       await updateDoc(doc(db, 'books', book.id), {
          pagesRead: page,
          updatedAt: serverTimestamp()
       });
       if (page === numPages && book.status !== 'completed') {
          await updateDoc(doc(db, 'books', book.id), {
             status: 'completed'
          });
          // Update User XP
          const userRef = doc(db, 'users', user.uid);
          const uSnap = await getDoc(userRef);
          if (uSnap.exists()) {
             const xpReward = 1000;
             await updateDoc(userRef, { xp: (uSnap.data().xp || 0) + xpReward });
          }
          toast.success("O Caminho foi concluído. Você recebeu 1000 XP.");
       }
     } catch (e) {
       console.error("Error syncing progress", e);
     }
  };

  const saveNote = async () => {
    if (!currentNote.trim() || !user || !book) return;
    try {
      const docRef = await addDoc(collection(db, 'annotations'), {
         userId: user.uid,
         bookId: book.id,
         pageNumber: pageNumber,
         content: currentNote,
         createdAt: serverTimestamp()
      });
      setNotes(prev => [...prev, { id: docRef.id, pageNumber, content: currentNote }]);
      setCurrentNote('');
      toast('Anotação salva na página ' + pageNumber);
    } catch (e) {
      toast.error('Erro ao salvar anotação.');
    }
  };

  if (loading) return <div className="p-8 text-center text-sm font-mono text-muted-foreground uppercase tracking-widest">Iniciando Ambiente de Leitura...</div>;
  if (!book || !book.pdfUrl) return <div className="p-8 text-center">Nenhum PDF encontrado para esta obra.</div>;

  return (
    <div className={`h-[calc(100vh-4rem)] flex flex-col ${focusMode ? 'fixed inset-0 z-50 bg-background/95 backdrop-blur-xl' : ''}`}>
      
      {/* Top Toolbar */}
      <div className="h-14 border-b border-border/40 shrink-0 flex items-center justify-between px-4 bg-card/50">
         <div className="flex items-center gap-4">
            <button onClick={() => focusMode ? setFocusMode(false) : navigate(`/dashboard/book/${book.id}`)} className="text-muted-foreground hover:text-foreground">
               <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-sm font-bold tracking-tight">{book.title} <span className="font-light text-muted-foreground ml-2 hidden sm:inline">Modo Foco</span></h1>
         </div>
         
         <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-secondary/50 rounded-md p-1 border border-border/40">
               <button onClick={() => setScale(s => Math.max(0.5, s - 0.2))} className="p-1 hover:bg-background rounded"><Minus className="w-3 h-3" /></button>
               <span className="text-[10px] font-mono min-w-[40px] text-center">{Math.round(scale * 100)}%</span>
               <button onClick={() => setScale(s => Math.min(3, s + 0.2))} className="p-1 hover:bg-background rounded"><Plus className="w-3 h-3" /></button>
            </div>
            
            <button onClick={() => setFocusMode(!focusMode)} className={`p-2 rounded-md ${focusMode ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
               <LayoutTemplate className="w-4 h-4" />
            </button>
         </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
         {/* Main Reader Content */}
         <div className="flex-1 flex flex-col relative bg-secondary/10 overflow-y-auto items-center justify-start p-4 md:p-8 scrollbar-thin">
            <div className="shadow-2xl ring-1 ring-border/50 bg-white">
               <Document
                 file={book.pdfUrl}
                 onLoadSuccess={onDocumentLoadSuccess}
                 loading={<div className="text-sm font-mono text-muted-foreground p-20 uppercase tracking-widest">Carregando Obra...</div>}
                 error={<div className="text-sm text-rose-500 p-20">Erro ao renderizar o PDF. Verifique se o link é válido.</div>}
                 className="bg-white"
               >
                 <Page 
                   pageNumber={pageNumber} 
                   scale={scale} 
                   renderTextLayer={true} 
                   renderAnnotationLayer={true}
                   className="max-w-full bg-white text-black"
                 />
               </Document>
            </div>
         </div>

         {/* Sidebar / Annotations */}
         {!focusMode && (
         <div className="w-80 border-l border-border/40 bg-card/30 flex flex-col hidden lg:flex shrink-0">
            <div className="p-4 border-b border-border/40 bg-card/50">
               <h2 className="text-xs font-mono uppercase tracking-widest font-bold flex items-center gap-2"><PenTool className="w-3 h-3 text-primary" /> Anotações Ativas</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
               {notes.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center pt-8 border p-4 border-dashed border-border/40 rounded-lg">Nenhuma abstração guardada. Escreva algo para consolidar seu aprendizado.</p>
               ) : (
                  notes.map(n => (
                     <div key={n.id} className="bg-secondary/40 border border-border/50 p-3 rounded-lg relative group">
                        <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">p. {n.pageNumber}</span>
                        <p className="text-sm text-foreground/90 font-light leading-relaxed">{n.content}</p>
                     </div>
                  ))
               )}
            </div>
            <div className="p-4 border-t border-border/40 bg-card/50">
               <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex justify-between">
                     Anotar página atual <span className="font-bold">p.{pageNumber}</span>
                  </span>
                  <textarea 
                     value={currentNote} 
                     onChange={(e) => setCurrentNote(e.target.value)} 
                     className="w-full bg-background border border-border/50 rounded-lg text-sm p-3 focus:outline-none focus:ring-1 ring-primary resize-none h-24"
                     placeholder="Suas reflexões..."
                  />
                  <Button onClick={saveNote} className="w-full text-xs font-bold bg-foreground text-background" disabled={!currentNote.trim()}>
                     <Bookmark className="w-3 h-3 mr-2" /> Salvar Reflexão
                  </Button>
               </div>
            </div>
         </div>
         )}
      </div>

      {/* Bottom Navigation Toolbar */}
      <div className="h-14 border-t border-border/40 shrink-0 flex items-center justify-between px-6 bg-card/80 backdrop-blur-md relative z-10">
         <Button 
            disabled={pageNumber <= 1} 
            onClick={() => changePage(-1)}
            variant="outline" size="sm" className="h-8 text-xs border-border/50"
         >
            <ChevronLeft className="w-3 h-3 mr-1" /> Anterior
         </Button>
         
         <div className="flex flex-col items-center">
            <span className="text-xs font-mono font-bold">{pageNumber} <span className="text-muted-foreground font-light">/ {numPages || '-'}</span></span>
            <div className="w-32 h-1 bg-secondary rounded-full mt-1.5 overflow-hidden">
               <div className="h-full bg-primary" style={{ width: `${(pageNumber / (numPages || 1)) * 100}%` }}></div>
            </div>
         </div>
         
         <Button 
            disabled={pageNumber >= (numPages || 1)} 
            onClick={() => changePage(1)}
            variant="outline" size="sm" className="h-8 text-xs border-border/50"
         >
            Próxima <ChevronRight className="w-3 h-3 ml-1" />
         </Button>
      </div>

    </div>
  );
}
