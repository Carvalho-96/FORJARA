import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { calculateRetentionProbability, ForgeInsight, ReviewAction, processForgeReview } from '@/lib/spacedRepetition';
import { ForgeButton } from '@/components/ForgeEffects';
import { Brain, Flame, Zap, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

// ==========================================
// DADOS FIXOS PARA DEMONSTRAÇÃO
// ==========================================
const MOCK_INSIGHTS: ForgeInsight[] = [
  {
    id: 'i1',
    sourceBook: 'O Ego é seu Inimigo',
    content: 'O silêncio poupa a dispersão de energia de projetos não finalizados. Não fale sobre o que você fará, apenas execute.',
    interval: 10,
    easeFactor: 2.5,
    repetitionCount: 3,
    lastReviewedAt: Date.now() - (12 * 24 * 60 * 60 * 1000), // 12 dias atrás
    practicalExecutions: 0,
  },
  {
    id: 'i2',
    sourceBook: 'Trabalho Focado',
    content: 'A multitarefa residual destrói a cognição. O cérebro demora 20 minutos para focar 100% após trocar de aba.',
    interval: 20,
    easeFactor: 2.7,
    repetitionCount: 4,
    lastReviewedAt: Date.now() - (28 * 24 * 60 * 60 * 1000), // 28 dias atrás
    practicalExecutions: 2,
  }
];

export function MemoryDegradationWidget() {
  const [insights, setInsights] = useState<ForgeInsight[]>(MOCK_INSIGHTS);
  const [now, setNow] = useState(Date.now());

  // Tick visual a cada minuto para degradar a memória ao vivo
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  const handleAction = (id: string, actionCategory: 'PASSIVE' | 'ACTIVE') => {
    setInsights(prev => prev.map(insight => {
        if (insight.id === id) {
            const actionLevel = actionCategory === 'ACTIVE' ? ReviewAction.ACTIVE_EXECUTION : ReviewAction.PASSIVE_EASY;
            const updated = processForgeReview(insight, actionLevel);
            toast.success(actionCategory === 'ACTIVE' ? 'Forja Executada! Integridade Restaurada.' : 'Revisão Passiva Registrada.');
            return updated;
        }
        return insight;
    }));
  };

  const criticalInsights = insights
    .map(i => ({ ...i, retention: calculateRetentionProbability(i, now) }))
    .filter(i => i.retention < 0.90) // Limiar aumentado para visualização
    .sort((a, b) => a.retention - b.retention);

  if (criticalInsights.length === 0) return null;

  return (
    <div className="w-full bg-[#020202] border border-red-500/20 p-6 relative overflow-hidden group">
      {/* Background Warning Glow */}
      <div className="absolute inset-0 bg-red-500/5 pointer-events-none group-hover:bg-red-500/10 transition-colors" />
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
        <h3 className="text-white font-mono text-xs uppercase tracking-widest flex items-center gap-2">
          Gatilhos em Degradação
        </h3>
        <span className="ml-auto text-[10px] text-red-500 font-mono tracking-widest border border-red-500/30 px-2 py-0.5 bg-red-500/10">ALERTA COGNITIVO</span>
      </div>

      <div className="space-y-4 relative z-10">
        {criticalInsights.map((insight) => {
          const retPct = Math.round(insight.retention * 100);
          const isCritical = retPct < 80;

          return (
            <div key={insight.id} className="bg-black/50 border border-white/5 p-4 flex flex-col gap-4">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1">{insight.sourceBook}</p>
                  <p className="text-white/80 text-sm leading-relaxed">{insight.content}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-mono uppercase text-white/40 mb-1">Integridade</p>
                  <p className={`font-mono text-xl font-bold ${isCritical ? 'text-red-500' : 'text-orange-500'}`}>
                    {retPct}%
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button 
                  onClick={() => handleAction(insight.id, 'PASSIVE')}
                  className="h-10 text-[10px] uppercase font-mono tracking-widest border border-white/10 hover:border-white/30 text-white/50 hover:text-white/80 transition-colors flex items-center justify-center gap-2"
                >
                  <Brain className="w-3 h-3" />
                  Apenas Lembrei
                </button>
                <ForgeButton 
                  onClick={() => handleAction(insight.id, 'ACTIVE')}
                  className="h-10 text-[10px] bg-orange-500 hover:bg-orange-600 text-white hover:text-white border-0 !shadow-[0_0_15px_rgba(249,115,22,0.2)]"
                >
                  <Flame className="w-3 h-3 mr-2" />
                  Apliquei na Prática
                </ForgeButton>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
