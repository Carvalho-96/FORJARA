import React from 'react';
import { Settings } from 'lucide-react';

export default function AdminSettings() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col items-center justify-center p-24 text-center">
      <Settings className="w-16 h-16 text-muted-foreground/30 mb-4" />
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Configurações Base</h1>
      <p className="text-muted-foreground mt-2 font-light text-sm max-w-md">As configurações globais do sistema e painel de controle Mestre serão integrados aqui em breve.</p>
    </div>
  );
}
