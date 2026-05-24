import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface StarNode {
  id: string;
  title: string;
  xp: number; 
  category: string;
  tasksCompleted: number;
  totalTasks: number;
}

interface ConstellationProps {
  nodes: StarNode[];
  connections: { source: string; target: string }[];
  className?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  lideranca: '#f97316', // Orange-500
  saude: '#22c55e', // Green-500
  foco: '#0ea5e9', // Sky blue
  estrategia: '#8b5cf6', // Violet
  default: '#f97316',
};

export function Constellation({ nodes, connections, className }: ConstellationProps) {
  // Generate stable spiral coordinates (0 to 1000)
  const layout = useMemo(() => {
    return nodes.map((node, i) => {
      const goldenRatio = 1.61803398875;
      const angle = i * Math.PI * 2 * goldenRatio;
      
      const maxRadiusIndex = Math.max(nodes.length, 1);
      const normalizedRadius = Math.sqrt((i + 1) / (maxRadiusIndex + 1)); // 0 to <1
      const radius = normalizedRadius * 380; // max ~380 so it stays within 500 center (120 padding)
      
      const x = 500 + (radius * Math.cos(angle));
      const y = 500 + (radius * Math.sin(angle));

      const catKey = node.category.toLowerCase().replace('ç', 'c').replace('ã', 'a');
      const color = CATEGORY_COLORS[catKey] || CATEGORY_COLORS.default;

      return {
        ...node,
        x,
        y,
        color
      };
    });
  }, [nodes]);

  const getLinkCoords = (sourceId: string, targetId: string) => {
    const s = layout.find(n => n.id === sourceId);
    const t = layout.find(n => n.id === targetId);
    if (s && t) {
      return { x1: s.x, y1: s.y, x2: t.x, y2: t.y, colorSource: s.color, colorTarget: t.color };
    }
    return null;
  };

  return (
    <div className={cn("relative w-full aspect-video md:aspect-[21/9] bg-[#020202] rounded-none md:rounded-md overflow-hidden border border-white/5", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/[0.04] via-[#020202] to-[#020202] pointer-events-none" />
      
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          {connections.map((conn, idx) => {
             const coords = getLinkCoords(conn.source, conn.target);
             if (!coords) return null;
             return (
               <linearGradient key={`grad-${idx}`} id={`grad-${idx}`} x1={coords.x1} y1={coords.y1} x2={coords.x2} y2={coords.y2} gradientUnits="userSpaceOnUse">
                 <stop offset="0%" stopColor={coords.colorSource} stopOpacity="0.8" />
                 <stop offset="100%" stopColor={coords.colorTarget} stopOpacity="0.8" />
               </linearGradient>
             )
          })}
        </defs>

        {/* Ambient background stars */}
        {Array.from({ length: 150 }).map((_, i) => (
          <circle 
            key={`bgstar-${i}`} 
            cx={Math.random() * 1000} 
            cy={Math.random() * 1000} 
            r={1 + Math.random() * 1.2} 
            fill="#ffffff" 
            opacity={Math.random() * 0.3} 
          />
        ))}

        {/* Links */}
        {connections.map((conn, idx) => {
          const coords = getLinkCoords(conn.source, conn.target);
          if (!coords) return null;
          
          return (
            <motion.line 
              key={`link-${idx}`}
              x1={coords.x1} y1={coords.y1}
              x2={coords.x2} y2={coords.y2}
              stroke={`url(#grad-${idx})`}
              strokeWidth="2"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.2 }}
              transition={{ duration: 1.5, delay: idx * 0.2 }}
            />
          );
        })}

        {/* Nodes */}
        {layout.map((node, idx) => {
          const completionRate = node.totalTasks > 0 ? node.tasksCompleted / node.totalTasks : 0;
          
          // XP (0 - 1000+) scales the star
          const baseSize = 4;
          const sizeInfo = baseSize + (node.xp / 100); 
          const size = Math.min(sizeInfo, 18); // max core size
          
          const maxGlow = size * 5;
          const glowSize = size * 1.5 + (completionRate * (maxGlow - size * 1.5));

          return (
            <motion.g 
              key={node.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: idx * 0.1, type: "spring" }}
              className="group cursor-crosshair"
            >
              {/* Interaction hit area */}
              <circle cx={node.x} cy={node.y} r={Math.max(40, size * 2.5)} fill="transparent" />
              
              {/* Glow Aura */}
              <circle 
                cx={node.x} 
                cy={node.y} 
                r={glowSize} 
                fill={node.color} 
                opacity={0.15 + (completionRate * 0.2)}
                className="pointer-events-none transition-all duration-700 ease-out group-hover:opacity-50 group-hover:r-[glowSize*1.2]"
                style={{ filter: "blur(12px)" }}
              />
              
              {/* Brighter inner glow */}
              <circle 
                cx={node.x} 
                cy={node.y} 
                r={glowSize * 0.5} 
                fill={node.color} 
                opacity={0.3}
                className="pointer-events-none transition-all duration-300 ease-out group-hover:scale-150"
                style={{ filter: "blur(6px)" }}
              />

              {/* Core Star */}
              <circle 
                cx={node.x} 
                cy={node.y} 
                r={size} 
                fill="#ffffff" 
                className="pointer-events-none transition-transform duration-300 group-hover:scale-125 shadow-[0_0_15px_rgba(255,255,255,1)]"
              />

              {/* Tooltip (SVG Group shown on hover) */}
              <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <rect 
                  x={node.x + 20} 
                  y={node.y - 80} 
                  width="300" 
                  height="90" 
                  rx="4" 
                  fill="#000000" 
                  fillOpacity="0.9" 
                  stroke={node.color} 
                  strokeWidth="1" 
                  strokeOpacity="0.5"
                />
                <text x={node.x + 35} y={node.y - 45} fill="#ffffff" fontSize="18" fontWeight="600" fontFamily="sans-serif" textAnchor="start">
                  {node.title.substring(0, 25)}{node.title.length > 25 ? '...' : ''}
                </text>
                <text x={node.x + 35} y={node.y - 20} fill={node.color} fontSize="14" fontFamily="monospace" letterSpacing="1">
                  XP: {node.xp} | AÇÃO: {Math.round(completionRate * 100)}%
                </text>
              </g>
            </motion.g>
          );
        })}
      </svg>
      <div className="absolute top-4 left-4 pointer-events-none">
        <h3 className="text-white/80 font-mono text-xs uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
          Constelação de Conhecimento
        </h3>
      </div>
    </div>
  );
}
