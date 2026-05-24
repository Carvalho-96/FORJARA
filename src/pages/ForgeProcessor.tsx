import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Cpu, Flame, TargetIcon, Zap } from 'lucide-react';
import { ForgeButton, ForgeSpark } from '@/components/ForgeEffects';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { useLiquidTheme } from '@/contexts/ThemeContext';

export default function ForgeProcessor() {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSparks, setShowSparks] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  
  // Muta a theme temporariamente se quiser, ou mantém o default
  const { setTheme, resetTheme } = useLiquidTheme();

  const handleForge = async () => {
    if (!input.trim()) return;
    
    setIsProcessing(true);
    setResult(null);
    setShowSparks(false);
    
    // Switch theme for intensity
    setTheme('lideranca');

    try {
      const res = await fetch('/api/forge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: input })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Erro Crítico');
      }

      // Dispara as faíscas
      setShowSparks(true);
      setResult(data.actionPlan);
      
    } catch (error: any) {
      toast.error(error.message);
      resetTheme();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 transition-theme pt-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-[0.1em] text-foreground uppercase flex items-center gap-3">
            <Cpu className="w-8 h-8 text-primary" />
            Forge Processor
          </h1>
          <p className="text-sm text-muted-foreground font-mono mt-2 max-w-xl">
            Input de Conhecimento Bruto. A IA destilará seu texto em um Plano de Ação de 24 horas hiper-pragmático. Sem teoria.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* INPUT AREA */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-primary" />
            <h2 className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Log Bruto</h2>
          </div>
          
          <div className="relative">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Cole aqui o insight do livro, a palestra, ou a ideia confusa..."
              disabled={isProcessing}
              className="w-full h-[400px] bg-secondary/20 border border-border/50 text-foreground text-sm font-mono p-4 resize-none focus:outline-none focus:border-primary/50 transition-colors scrollbar-thin rounded-lg shadow-inner"
            />
            {isProcessing && (
              <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center rounded-lg border border-primary/20">
                <motion.div 
                  animate={{ rotate: 360 }} 
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                >
                  <Flame className="w-12 h-12 text-primary" />
                </motion.div>
                <div className="absolute bottom-10 font-mono text-primary text-xs uppercase tracking-widest animate-pulse">
                  Forjando Tática...
                </div>
              </div>
            )}
          </div>
          
          <ForgeButton 
            className="w-full h-14 bg-primary text-primary-foreground hover:bg-primary-dark hover:border-transparent rounded-lg text-sm font-bold shadow-[0_0_20px_var(--theme-primary)] opacity-90 transition-all font-mono"
            onClick={handleForge}
            disabled={isProcessing || !input.trim()}
          >
            <Zap className="w-4 h-4 mr-2" /> DESTILAR EM AÇÃO
          </ForgeButton>
        </div>

        {/* OUTPUT AREA */}
        <div className="space-y-4 relative">
           <div className="flex items-center gap-2">
            <TargetIcon className="w-4 h-4 text-primary" />
            <h2 className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Tática 24H (Output)</h2>
          </div>

          <div className="w-full h-[400px] bg-card border border-border text-foreground p-6 overflow-y-auto scrollbar-thin rounded-lg relative">
            <ForgeSpark active={showSparks} onComplete={() => setShowSparks(false)} />
            
            <AnimatePresence>
              {result ? (
                <motion.div
                  initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className="markdown-terminal font-mono space-y-4 max-w-none text-sm leading-relaxed"
                >
                  <ReactMarkdown>{result}</ReactMarkdown>
                </motion.div>
              ) : (
                <div className="h-full flex items-center justify-center opacity-20">
                  <span className="font-mono text-xs uppercase tracking-widest text-center max-w-[200px]">
                    Nenhum plano processado. Aguardando input bruto.
                  </span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
}
