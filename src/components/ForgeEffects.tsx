import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { playHoverSound, playClickSound, playForgeSuccessSound } from '@/lib/sounds';

interface ForgeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  activeMetal?: boolean; // Para forçar o estado de "metal quente"
}

export function ForgeButton({ children, className, onClick, onMouseEnter, activeMetal, ...props }: ForgeButtonProps) {
  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    playHoverSound();
    if (onMouseEnter) onMouseEnter(e);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    playClickSound();
    if (onClick) onClick(e);
  };

  return (
    <motion.button
      whileHover="hover"
      whileTap="tap"
      onMouseEnter={handleMouseEnter}
      onClick={handleClick}
      className={cn(
        "relative overflow-hidden flex items-center justify-center font-mono uppercase tracking-[0.15em] text-xs transition-all duration-300",
        "bg-[#0a0a0a] text-white/80 hover:text-white border border-white/10 hover:border-orange-500/50",
        className
      )}
      {...props}
    >
      {/* Brilho interno do metal aquecido */}
      <motion.div
        variants={{
          hover: { opacity: 1, scale: 1 },
          tap: { opacity: 0.8, scale: 0.95 }
        }}
        initial={{ opacity: activeMetal ? 1 : 0, scale: 0.8 }}
        className="absolute inset-0 pointer-events-none"
      >
        {/* Glow principal */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-500/40 via-orange-900/10 to-transparent mix-blend-screen" />
        {/* Faixa de reflexo no topo */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-orange-400/80 to-transparent shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
      </motion.div>
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

interface ForgeSparkProps {
  active: boolean;
  onComplete?: () => void;
  className?: string;
}

export function ForgeSpark({ active, onComplete, className }: ForgeSparkProps) {
  useEffect(() => {
    if (active) {
      playForgeSuccessSound();
      const timer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 1200); // tempo para o som e animação terminarem
      return () => clearTimeout(timer);
    }
  }, [active, onComplete]);

  // Quantidade de faíscas
  const sparks = Array.from({ length: 16 });

  return (
    <AnimatePresence>
      {active && (
        <div className={cn("absolute inset-0 pointer-events-none flex items-center justify-center z-50 overflow-visible", className)}>
          
          {/* Explosão central de luz neon */}
          <motion.div 
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.5, 1.5, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 0.5, times: [0, 0.2, 1], ease: "easeOut" }}
            className="absolute w-40 h-40 bg-orange-500 rounded-full blur-[50px] mix-blend-screen"
          />
          
          {/* Anel de impacto (onda de choque) */}
          <motion.div 
            initial={{ scale: 0.5, opacity: 1, borderWidth: "8px" }}
            animate={{ scale: 2.5, opacity: 0, borderWidth: "1px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute w-16 h-16 rounded-full border-orange-400 mix-blend-screen"
          />

          {/* Partículas de faísca */}
          {sparks.map((_, i) => {
            const angle = (i / sparks.length) * Math.PI * 2 + (Math.random() * 0.2); // espalhamento radial
            const distance = 80 + Math.random() * 100; // distância percorrida
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;
            
            return (
              <motion.div
                key={i}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{ 
                  x: tx, 
                  y: ty + (Math.random() * 40), // Adiciona gravidade sutil (y puxa um pouco pra baixo)
                  scale: 0, 
                  opacity: 0,
                }}
                transition={{ 
                  duration: 0.5 + Math.random() * 0.4, 
                  ease: "easeOut" 
                }}
                className="absolute w-0.5 h-6 bg-gradient-to-t from-orange-400 to-transparent rounded-full origin-bottom mix-blend-screen shadow-[0_0_5px_rgba(249,115,22,1)]"
                style={{
                  transform: `rotate(${angle * (180 / Math.PI) + 90}deg)` // Aponta a partícula para fora do centro
                }}
              />
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}
