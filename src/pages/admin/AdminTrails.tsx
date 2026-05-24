import React from 'react';
import { Map } from 'lucide-react';

export default function AdminTrails() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col items-center justify-center p-24 text-center">
      <Map className="w-16 h-16 text-muted-foreground/30 mb-4" />
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Gerenciador de Trilhas</h1>
      <p className="text-muted-foreground mt-2 font-light text-sm max-w-md">O gerenciador de trilhas de aprendizado está em desenvolvimento e será liberado na próxima grande atualização da plataforma.</p>
    </div>
  );
}
