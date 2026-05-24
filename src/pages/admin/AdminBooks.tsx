import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, serverTimestamp, addDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, Search, Filter, Plus, RefreshCw, Image as ImageIcon, FileText, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

interface LibraryBook {
  id?: string;
  title: string;
  author: string;
  category: string;
  description: string;
  readingOrder: number;
  status: string;
  coverImageUrl: string;
  pdfUrl: string;
  totalPages: number | string;
  isPublished: boolean;
}

import { CATEGORIES } from '@/lib/curated-library';

const ADMIN_CATEGORIES = ['Todas', ...CATEGORIES];

export default function AdminBooks() {
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todas');
  const navigate = useNavigate();

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'library_books'));
      const fetched: LibraryBook[] = [];
      snap.forEach(d => fetched.push({ id: d.id, ...d.data() } as LibraryBook));
      setBooks(fetched.sort((a, b) => {
        const catA = ADMIN_CATEGORIES.indexOf(a.category);
        const catB = ADMIN_CATEGORIES.indexOf(b.category);
        if (catA !== catB) return catA - catB;
        return (a.readingOrder || 0) - (b.readingOrder || 0);
      }));
    } catch (e) {
      toast.error('Erro ao carregar acervo');
    } finally {
      setLoading(false);
    }
  };

  const handleNewBook = async () => {
    try {
      const docRef = await addDoc(collection(db, 'library_books'), {
        title: 'Novo Livro',
        author: '',
        category: 'Mentalidade',
        description: '',
        readingOrder: books.length + 1,
        status: 'pendente',
        isPublished: false,
        coverImageUrl: '',
        pdfUrl: '',
        totalPages: 0,
        createdAt: serverTimestamp()
      });
      navigate(`/admin/books/${docRef.id}`);
    } catch (e) {
      toast.error('Erro ao criar novo livro');
    }
  };

  const filteredBooks = books.filter(b => {
    if (activeCategory !== 'Todas' && b.category !== activeCategory) return false;
    if (search && !b.title.toLowerCase().includes(search.toLowerCase()) && !b.author.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
         <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Acervo Global</h1>
            <p className="text-muted-foreground mt-1 font-light text-sm">Gerencie os títulos disponíveis na plataforma.</p>
         </div>
         <div className="flex items-center gap-2">
            <Button onClick={loadBooks} variant="outline" size="sm" className="h-9 bg-background">
               <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Atualizar
            </Button>
            <Button onClick={handleNewBook} className="h-9 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
               <Plus className="w-4 h-4 mr-2" /> Novo Livro
            </Button>
         </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center bg-card/20 p-2 rounded-xl border border-border/50">
         <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Buscar título ou autor..." 
              className="pl-9 h-10 bg-background border-border/50 text-sm focus-visible:ring-primary/20"
            />
         </div>
         <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
           {ADMIN_CATEGORIES.map(cat => (
             <Button
               key={cat}
               onClick={() => setActiveCategory(cat)}
               variant={activeCategory === cat ? 'default' : 'outline'}
               size="sm"
               className={`rounded-full h-8 px-3 text-xs whitespace-nowrap ${activeCategory === cat ? 'bg-primary/20 text-primary border-primary/30 hover:bg-primary/30' : 'bg-transparent border-transparent hover:bg-secondary text-muted-foreground'}`}
             >
               {cat}
             </Button>
           ))}
         </div>
      </div>

      <div className="bg-card/30 border border-border/40 rounded-xl overflow-hidden backdrop-blur-sm shadow-sm">
         {loading ? (
           <div className="overflow-x-auto">
             <table className="w-full text-sm text-left">
               <thead className="bg-secondary/40 text-[10px] font-mono uppercase tracking-widest text-muted-foreground border-b border-border/50">
                 <tr>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Título</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Categoria</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Ordem</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Mídia & Conteúdo</th>
                   <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Ação</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/30">
                 {Array.from({ length: 5 }).map((_, i) => (
                   <tr key={i} className="animate-pulse">
                     <td className="px-4 py-3">
                       <div className="flex items-center gap-3">
                         <Skeleton className="w-8 h-10 rounded shrink-0" />
                         <div className="w-full">
                           <Skeleton className="h-4 w-32 mb-1" />
                           <Skeleton className="h-3 w-20" />
                         </div>
                       </div>
                     </td>
                     <td className="px-4 py-3"><Skeleton className="h-5 w-16" /></td>
                     <td className="px-4 py-3"><Skeleton className="h-4 w-8" /></td>
                     <td className="px-4 py-3"><Skeleton className="h-5 w-20" /></td>
                     <td className="px-4 py-3">
                       <div className="space-y-1">
                         <Skeleton className="h-3 w-24" />
                         <Skeleton className="h-3 w-20" />
                         <Skeleton className="h-3 w-24" />
                       </div>
                     </td>
                     <td className="px-4 py-3"><Skeleton className="h-8 w-12 ml-auto" /></td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         ) : filteredBooks.length === 0 ? (
           <div className="p-12 text-center text-muted-foreground font-light flex flex-col items-center">
             <BookOpen className="w-12 h-12 mb-4 opacity-20" />
             Nenhum livro encontrado.
           </div>
         ) : (
           <div className="overflow-x-auto">
             <table className="w-full text-sm text-left">
               <thead className="bg-secondary/40 text-[10px] font-mono uppercase tracking-widest text-muted-foreground border-b border-border/50">
                 <tr>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Título</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Categoria</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Ordem</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                   <th className="px-4 py-3 font-semibold whitespace-nowrap">Mídia & Conteúdo</th>
                   <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Ação</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border/30">
                 {filteredBooks.map((book) => (
                   <tr key={book.id} className="hover:bg-secondary/10 transition-colors group">
                     <td className="px-4 py-3 min-w-[200px]">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-10 rounded overflow-hidden bg-secondary border border-border/50 flex items-center justify-center shrink-0">
                           {book.coverImageUrl ? <img src={book.coverImageUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-3 h-3 text-muted-foreground opacity-50" />}
                         </div>
                         <div>
                           <p className="font-bold text-foreground line-clamp-1">{book.title}</p>
                           <p className="text-[10px] text-muted-foreground font-light">{book.author}</p>
                         </div>
                       </div>
                     </td>
                     <td className="px-4 py-3 whitespace-nowrap">
                       <span className="text-[9px] uppercase font-mono tracking-widest px-2 py-1 rounded bg-secondary text-muted-foreground">{book.category}</span>
                     </td>
                     <td className="px-4 py-3 font-mono text-muted-foreground whitespace-nowrap">{book.readingOrder}</td>
                     <td className="px-4 py-3 whitespace-nowrap">
                       {book.isPublished ? (
                         <span className="text-[9px] uppercase font-mono tracking-widest text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded">Publicado</span>
                       ) : (
                         <span className="text-[9px] uppercase font-mono tracking-widest text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded">Rascunho</span>
                       )}
                     </td>
                     <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-col gap-1 text-[9px] uppercase font-mono tracking-widest">
                           <div className={`flex items-center gap-1 ${book.coverImageUrl ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {book.coverImageUrl ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />} Capa {book.coverImageUrl ? 'Enviada' : 'Pendente'}
                           </div>
                           <div className={`flex items-center gap-1 ${book.pdfUrl ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {book.pdfUrl ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />} PDF {book.pdfUrl ? 'Anexado' : 'Pendente'}
                           </div>
                           <div className={`flex items-center gap-1 ${book.totalPages ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {book.totalPages ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />} {book.totalPages ? `${book.totalPages} Págs` : 'Páginas Pendentes'}
                           </div>
                        </div>
                     </td>
                     <td className="px-4 py-3 text-right whitespace-nowrap">
                       <Button 
                         onClick={() => navigate(`/admin/books/${book.id}`)} 
                         variant="ghost" 
                         size="sm" 
                         className="text-xs h-8 opacity-0 group-hover:opacity-100 transition-opacity"
                       >
                         Editar
                       </Button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         )}
      </div>
    </div>
  );
}
