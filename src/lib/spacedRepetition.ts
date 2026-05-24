/**
 * FORJORA EDGE MEMORY ENGINE
 * Sistema Avançado de Repetição Espaçada com Ponderação de Ação Tática
 * Baseado no modelo Anki/SuperMemo (SM-2), mas refatorado para priorizar a "Execução Prática" 
 * ao invés da mera "Evocação Passiva".
 */

export interface ForgeInsight {
  id: string;
  sourceBook: string;
  content: string;
  interval: number;          // Intervalo atual em dias
  easeFactor: number;        // Fator de facilidade (Base: 2.5)
  repetitionCount: number;   // Quantidade de revisões/aplicações
  lastReviewedAt: number;    // Timestamp da última interação
  practicalExecutions: number; // [NOVO] Quantas vezes foi levado para o mundo real
}

/**
 * Escala de Qualidade de Retenção FORJORA.
 * Diferente do Anki, os níveis máximos são reservados para AÇÃO, não memória.
 */
export enum ReviewAction {
  FORGOT = 0,               // Esqueceu completamente
  PASSIVE_HARD = 1,         // Lembrou com muito esforço, apenas teoria
  PASSIVE_EASY = 2,         // Lembrou facilmente, mas não executou nada
  SIMULATED_ACTION = 3,     // Construiu um plano de ação, mas ainda não executou
  ACTIVE_EXECUTION = 4,     // Executou uma tarefa baseada neste insight
  DEEP_MASTERY_ACTION = 5,  // Transformou em hábito ou gerou resultado mensurável
}

/**
 * Calcula o novo estado do Insight após uma interação.
 */
export function processForgeReview(insight: ForgeInsight, actionLevel: ReviewAction): ForgeInsight {
  let { interval, easeFactor, repetitionCount, practicalExecutions } = insight;

  // Atualiza o contador de execuções práticas se foi um evento de ação
  if (actionLevel >= ReviewAction.ACTIVE_EXECUTION) {
    practicalExecutions += 1;
  }

  // Lógica clássica do SM-2 modificada para o Fator de Facilidade (EF)
  // EF_new = EF_old + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  easeFactor = easeFactor + (0.1 - (5 - actionLevel) * (0.08 + (5 - actionLevel) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3; // Piso do multiplicador

  // Multiplicador de Blindagem (Ação Tática retém memória por muito mais tempo)
  const EXECUTION_MULT = actionLevel >= ReviewAction.ACTIVE_EXECUTION ? 1.5 : 1.0;

  // Cálculo do novo Intervalo (I)
  if (actionLevel < ReviewAction.PASSIVE_EASY) {
    repetitionCount = 0;
    interval = 1;
  } else {
    if (repetitionCount === 0) {
      interval = 1;
    } else if (repetitionCount === 1) {
      interval = 6 * EXECUTION_MULT;
    } else {
      interval = Math.round(interval * easeFactor * EXECUTION_MULT);
    }
    repetitionCount += 1;
  }

  return {
    ...insight,
    interval,
    easeFactor,
    repetitionCount,
    practicalExecutions,
    lastReviewedAt: Date.now(),
  };
}

/**
 * Equação de Esquecimento de Ebbinghaus (Modificada).
 * Retorna a Probabilidade de Retenção R (0.0 a 1.0).
 * A força da memória (S) é multiplicada pelas execuções no mundo real.
 */
export function calculateRetentionProbability(insight: ForgeInsight, currentTimeMs: number = Date.now()): number {
  const daysSinceReview = (currentTimeMs - insight.lastReviewedAt) / (1000 * 60 * 60 * 24);
  
  if (daysSinceReview < 0) return 1.0;
  
  // A força da base é o intervalo atual (SM-2)
  const baseStrength = Math.max(insight.interval, 1);
  
  // Cada execução prática anula a decadência exponencial (Forjando a memória)
  const structuralIntegrity = 1 + (insight.practicalExecutions * 0.35); 
  const adjustedStrength = baseStrength * structuralIntegrity;

  // Curva R = e^(-t / S)
  const retention = Math.exp(-daysSinceReview / adjustedStrength);
  return retention;
}

/**
 * Analisador de Alertas Críticos.
 * Filtra insights que cruzaram o "Limiar de Esquecimento" (R < 85%) 
 * e precisam ser forjados imediatamente.
 */
export function getCriticalInsightsContext(insights: ForgeInsight[], threshold: number = 0.85): ForgeInsight[] {
  return insights
    .filter(insight => calculateRetentionProbability(insight) < threshold)
    .sort((a, b) => calculateRetentionProbability(a) - calculateRetentionProbability(b));
}
