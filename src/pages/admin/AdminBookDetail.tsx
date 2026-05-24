import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, storage } from '@/lib/firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Save, Upload, FileText, Image as ImageIcon, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminBookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<any>({});

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);
  
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageProgress, setImageProgress] = useState(0);
  const [isDraggingCover, setIsDraggingCover] = useState(false);

  const [isDraggingPdf, setIsDraggingPdf] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadBook();
  }, [id]);

  const loadBook = async () => {
    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'library_books', id!));
      if (snap.exists()) {
        setBook(snap.data());
        setFormData(snap.data());
      } else {
        toast.error("Livro não encontrado.");
        navigate('/admin/books');
      }
    } catch (error) {
      toast.error("Erro ao carregar livro.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const saveDetails = async () => {
    setSaving(true);
    try {
      const dataToSave = { ...formData };
      delete dataToSave.createdAt; // Prevent overriding or issues with timestamps
      delete dataToSave.updatedAt;
      
      await updateDoc(doc(db, 'library_books', id!), {
        ...dataToSave,
        readingOrder: Number(formData.readingOrder) || 0,
        totalPages: Number(formData.totalPages) || 0,
        updatedAt: serverTimestamp()
      });
      toast.success("Detalhes salvos com sucesso.");
      loadBook();
    } catch (e: any) {
      console.error("Save error:", e);
      toast.error(`Erro ao salvar: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file: File, type: 'pdf' | 'cover') => {
    if (type === 'pdf') {
      if (file.type !== 'application/pdf') {
        toast.error('Apenas arquivos PDF são permitidos.');
        return;
      }
      if (file.size > 200 * 1024 * 1024) {
        toast.error('O PDF excede 200MB.');
        return;
      }
      setUploadingPdf(true);
      setPdfProgress(0);
    } else {
      if (!file.type.startsWith('image/')) {
        toast.error('Apenas arquivos de imagem são permitidos.');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error('A imagem excede 50MB.');
        return;
      }
      setUploadingImage(true);
      setImageProgress(0);
    }

    try {
      const extension = file.name.split('.').pop() || (type === 'pdf' ? 'pdf' : 'png');
      const path = type === 'pdf' ? `books/pdfs/${id}_${Date.now()}.${extension}` : `books/covers/${id}_${Date.now()}.${extension}`;
      const storageRef = ref(storage, path);
      
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          if (type === 'pdf') setPdfProgress(progress);
          else setImageProgress(progress);
        },
        (error) => {
          console.error("Upload error:", error);
          toast.error(`Falha no upload: ${error.message}`);
          if (type === 'pdf') setUploadingPdf(false);
          else setUploadingImage(false);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            
            const fieldToUpdate = type === 'pdf' ? 'pdfUrl' : 'coverImageUrl';
            const updateData = {
              [fieldToUpdate]: downloadURL,
              updatedAt: serverTimestamp()
            };
            
            await updateDoc(doc(db, 'library_books', id!), updateData);
            
            // Re-fetch to guarantee state is consistent
            await loadBook();
            toast.success(`${type === 'pdf' ? 'PDF' : 'Capa'} salvo com sucesso!`);
          } catch (e: any) {
            console.error("Error finalizing upload:", e);
            toast.error(`Erro ao salvar URL: ${e.message}`);
          } finally {
            if (type === 'pdf') setUploadingPdf(false);
            else setUploadingImage(false);
          }
        }
      );
    } catch (error: any) {
      console.error("Upload process error:", error);
      toast.error(`Erro: ${error.message}`);
      if (type === 'pdf') setUploadingPdf(false);
      else setUploadingImage(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-sm font-mono uppercase tracking-widest text-muted-foreground animate-pulse">Carregando Módulos de Edição...</div>;
  if (!book) return null;

  return (
    <div className="space-y-8 max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/books')} className="w-10 h-10 shrink-0 bg-secondary/50 border border-border/50 hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground truncate">{formData.title}</h1>
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Editor de Acervo</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors mr-2">
            <input 
              type="checkbox" 
              checked={formData.isPublished || false} 
              onChange={e => handleChange('isPublished', e.target.checked)} 
              className="accent-primary"
            />
            {formData.isPublished ? <span className="text-emerald-500 font-bold">Publicado</span> : 'Rascunho'}
          </label>
          <Button onClick={saveDetails} disabled={saving} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20">
            {saving ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Salvar Alterações
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* MEDIA UPLOADS */}
        <div className="space-y-6">
          <div className="bg-card/30 border border-border/50 p-6 rounded-xl relative overflow-hidden">
             <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Capa do Livro</h2>
             <div 
               className={`aspect-[2/3] bg-background border-2 border-dashed rounded-lg flex items-center justify-center relative overflow-hidden group transition-colors ${isDraggingCover ? 'border-primary bg-primary/5' : 'border-border/50'}`}
               onDragOver={(e) => { e.preventDefault(); setIsDraggingCover(true); }}
               onDragLeave={() => setIsDraggingCover(false)}
               onDrop={(e) => { e.preventDefault(); setIsDraggingCover(false); if(e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0], 'cover'); }}
             >
               {formData.coverImageUrl ? (
                 <img src={formData.coverImageUrl} className="w-full h-full object-cover" alt="Capa" />
               ) : (
                 <BookOpen className="w-12 h-12 text-muted-foreground/30" />
               )}
               
               <label className="absolute inset-0 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                 <Upload className="w-6 h-6 text-foreground mb-2" />
                 <span className="text-xs font-mono uppercase tracking-widest text-foreground">Alterar Capa (ou arraste)</span>
                 <input type="file" accept="image/*" className="hidden" disabled={uploadingImage} onChange={(e) => { if(e.target.files?.[0]) { handleFileUpload(e.target.files[0], 'cover'); e.target.value = ''; } }} />
               </label>
               
               {uploadingImage && (
                  <div className="absolute inset-0 bg-background/90 backdrop-blur flex flex-col items-center justify-center z-10">
                     <span className="text-xs font-mono uppercase text-primary mb-2">Enviando {Math.round(imageProgress)}%</span>
                     <div className="w-32 h-1 bg-secondary rounded-full overflow-hidden">
                       <div className="h-full bg-primary transition-all duration-300" style={{ width: `${imageProgress}%` }} />
                     </div>
                  </div>
               )}
             </div>
          </div>

          <div className="bg-card/30 border border-border/50 p-6 rounded-xl relative overflow-hidden">
             <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2"><FileText className="w-4 h-4" /> Arquivo PDF</h2>
             <div 
               className={`p-4 bg-background border-2 border-dashed rounded-lg flex items-center justify-center relative overflow-hidden group transition-colors ${isDraggingPdf ? 'border-rose-500 bg-rose-500/5' : 'border-border/50'}`}
               onDragOver={(e) => { e.preventDefault(); setIsDraggingPdf(true); }}
               onDragLeave={() => setIsDraggingPdf(false)}
               onDrop={(e) => { e.preventDefault(); setIsDraggingPdf(false); if(e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0], 'pdf'); }}
             >
               
               <label className={`flex flex-col items-center justify-center cursor-pointer w-full h-full p-4 ${uploadingPdf ? 'opacity-50 pointer-events-none' : ''}`}>
                 <FileText className={`w-8 h-8 mb-2 ${formData.pdfUrl ? 'text-rose-500' : 'text-muted-foreground/50'}`} />
                 <span className="text-xs font-mono uppercase tracking-widest text-foreground text-center">
                   {formData.pdfUrl ? 'PDF Anexado (Mudar / Arrastar)' : 'Fazer Upload do PDF'}
                 </span>
                 <input type="file" accept="application/pdf" className="hidden" disabled={uploadingPdf} onChange={(e) => { if(e.target.files?.[0]) { handleFileUpload(e.target.files[0], 'pdf'); e.target.value = ''; } }} />
               </label>

               {uploadingPdf && (
                  <div className="absolute inset-0 bg-background/90 backdrop-blur flex flex-col items-center justify-center z-10 p-4">
                     <span className="text-xs font-mono uppercase text-rose-500 mb-2">Processando {Math.round(pdfProgress)}%</span>
                     <div className="w-full h-1 bg-secondary rounded-full overflow-hidden">
                       <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${pdfProgress}%` }} />
                     </div>
                  </div>
               )}
             </div>
             {formData.pdfUrl && !uploadingPdf && (
               <a href={formData.pdfUrl} target="_blank" rel="noreferrer" className="block mt-3 text-center text-[10px] uppercase font-mono tracking-widest text-rose-500 hover:underline">
                 Visualizar PDF Atual
               </a>
             )}
          </div>
        </div>

        {/* METADATA FORM */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-card/30 border border-border/50 p-6 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="md:col-span-2">
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Título do Livro</label>
                 <Input value={formData.title || ''} onChange={e => handleChange('title', e.target.value)} className="bg-background border-border/50" />
              </div>

              <div>
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Autor</label>
                 <Input value={formData.author || ''} onChange={e => handleChange('author', e.target.value)} className="bg-background border-border/50" />
              </div>

              <div>
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Categoria</label>
                 <select 
                   value={formData.category || 'Disciplina'} 
                   onChange={e => handleChange('category', e.target.value)}
                   className="w-full h-10 px-3 bg-background border border-border/50 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary text-foreground"
                 >
                   {['Disciplina', 'Foco', 'Mentalidade', 'Liderança', 'Vendas', 'Negócios'].map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
              </div>

              <div>
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Ordem de Leitura</label>
                 <Input type="number" value={formData.readingOrder || ''} onChange={e => handleChange('readingOrder', e.target.value)} className="bg-background border-border/50" />
              </div>

              <div>
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Páginas Totais</label>
                 <Input type="number" value={formData.totalPages || ''} onChange={e => handleChange('totalPages', e.target.value)} className="bg-background border-border/50" />
              </div>

              <div>
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Status do Módulo</label>
                 <select 
                   value={formData.status || 'pendente'} 
                   onChange={e => handleChange('status', e.target.value)}
                   className="w-full h-10 px-3 bg-background border border-border/50 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary text-foreground"
                 >
                   {['pendente', 'incompleto', 'pronto para publicar', 'oculto'].map(s => <option key={s} value={s}>{s}</option>)}
                 </select>
              </div>

              <div>
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Tags (Separadas por vírgula)</label>
                 <Input value={(formData.tags || []).join(', ')} onChange={e => handleChange('tags', e.target.value.split(',').map((t: string) => t.trim()))} className="bg-background border-border/50" placeholder="ex: mentalidade, riqueza" />
              </div>

              <div className="md:col-span-2">
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Descrição / Resumo</label>
                 <textarea 
                   value={formData.description || ''} 
                   onChange={e => handleChange('description', e.target.value)}
                   className="w-full h-32 p-3 bg-background border border-border/50 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary text-foreground resize-none"
                 />
              </div>

              <div className="md:col-span-2">
                 <label className="block text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Sinopse Curta</label>
                 <textarea 
                   value={formData.shortSynopsis || ''} 
                   onChange={e => handleChange('shortSynopsis', e.target.value)}
                   className="w-full h-16 p-3 bg-background border border-border/50 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary text-foreground resize-none"
                 />
              </div>

           </div>
        </div>
      </div>
    </div>
  );
}
