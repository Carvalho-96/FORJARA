import React from 'react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className={cn("w-6 h-6", className)}
    >
       {/* Bigorna Minimalista */}
       <path d="M4 18h16v2H4z" fill="currentColor" stroke="none" />
       <path d="M8 14h8v4H8z" />
       <path d="M6 14C6 11 11 10 11 10s-5-1-5-4h12c0 3-5 4-5 4s5 1 5 4v4H6v-4z" stroke="none" fill="currentColor" opacity="0.2" />
       
       {/* Folha/Lâmina Forjada */}
       <path d="M12 2L15 8L12 14L9 8L12 2Z" fill="currentColor" stroke="none"/>
       {/* Faisca Neon */}
       <circle cx="16" cy="6" r="1" fill="currentColor" stroke="none" />
       <circle cx="8" cy="4" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
