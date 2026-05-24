import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Shield, Zap, Target, ArrowUpRight, Lock, Flame } from 'lucide-react';
import { ForgeButton } from '@/components/ForgeEffects';

const GUILDS_MOCK = [
  { id: 1, name: 'ORDEM ESTOICA', rank: 1, syncScore: 12450, members: 12, maxMembers: 20 },
  { id: 2, name: 'SISTEMA 1', rank: 2, syncScore: 9800, members: 8, maxMembers: 10 },
  { id: 3, name: 'DEEP WORKERS', rank: 3, syncScore: 8400, members: 15, maxMembers: 20 },
  { id: 4, name: 'MINDSET MARCIAL', rank: 4, syncScore: 7100, members: 5, maxMembers: 5 },
];

const GUILD_MISSIONS = [
  {
    id: 1,
    title: 'OPERAÇÃO: JEJUM DE DOPAMINA',
    description: 'Protocolo de 24h sem redes sociais. Todos os membros devem confirmar a execução.',
    participants: 8,
    required: 10,
    rewardSync: 1500,
    deadline: '12h 45m',
    status: 'active'
  },
  {
    id: 2,
    title: 'FORJA COLETIVA: BLOCO DE 90 MIN',
    description: 'Toda a guilda deve realizar uma sessão de trabalho focado de 90 minutos usando a técnica Pomodoro estruturada.',
    participants: 12,
    required: 12,
    rewardSync: 2200,
    deadline: 'Concluída',
    status: 'completed'
  }
];

export default function Guilds() {
  const [activeTab, setActiveTab] = useState<'ranking' | 'missions'>('ranking');

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-[0.1em] text-white uppercase flex items-center gap-3">
            <Shield className="w-8 h-8 text-orange-500" />
            Guildas de Conhecimento
          </h1>
          <p className="text-sm text-white/50 font-mono mt-2 max-w-xl">
            Sinergia Operacional. Quando a Forja é coletiva, o impacto multiplica. Junte-se a uma guilda, sincronize execuções táticas e domine o Ranking Sincronizado.
          </p>
        </div>
        <ForgeButton className="px-6 h-12 uppercase tracking-widest text-[10px]">
          Fundar Guilda <Lock className="w-3 h-3 ml-2 opacity-50" />
        </ForgeButton>
      </div>

      {/* Mechanics Explanation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-white/5 bg-black/50 p-6">
        <div className="space-y-2">
          <h3 className="text-orange-500 font-mono text-xs uppercase tracking-widest flex items-center gap-2">
            <Zap className="w-4 h-4" /> Pontuação de Sincronia
          </h3>
          <p className="text-white/60 text-xs leading-relaxed">
            O XP de guilda não é uma mera soma. Ações simultâneas geram Sincronia. Se 5 membros completarem a mesma missão no mesmo dia, o Multiplicador Sinergético triplica a pontuação.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-orange-500 font-mono text-xs uppercase tracking-widest flex items-center gap-2">
            <Target className="w-4 h-4" /> Missões Coletivas
          </h3>
          <p className="text-white/60 text-xs leading-relaxed">
            Missões semanais que exigem taxa de adesão mínima. Se a guilda não atingir a cota de participantes executando a tarefa tática, a recompensa é anulada.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-orange-500 font-mono text-xs uppercase tracking-widest flex items-center gap-2">
            <Flame className="w-4 h-4" /> Tolerância Zero
          </h3>
          <p className="text-white/60 text-xs leading-relaxed">
            Guildas inativas degradam naturalmente. A retenção da guilda é baseada em ação constante. Membros estáticos prejudicam a pontuação global.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-4">
        <button
          onClick={() => setActiveTab('ranking')}
          className={`font-mono text-xs uppercase tracking-widest pb-2 border-b-2 transition-colors ${
            activeTab === 'ranking' ? 'border-orange-500 text-white' : 'border-transparent text-white/40 hover:text-white/70'
          }`}
        >
          Ranking Global
        </button>
        <button
          onClick={() => setActiveTab('missions')}
          className={`font-mono text-xs uppercase tracking-widest pb-2 border-b-2 transition-colors ${
            activeTab === 'missions' ? 'border-orange-500 text-white' : 'border-transparent text-white/40 hover:text-white/70'
          }`}
        >
          Painel de Missões
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'ranking' && (
          <motion.div
            key="ranking"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {GUILDS_MOCK.map((guild) => (
              <div key={guild.id} className="flex items-center gap-4 bg-white/[0.02] border border-white/5 p-4 hover:border-orange-500/30 transition-colors group">
                <div className="w-12 h-12 flex items-center justify-center border border-white/10 text-xl font-bold text-white/40 group-hover:text-orange-500 group-hover:border-orange-500/50 transition-colors">
                  {guild.rank}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold tracking-widest uppercase text-white">{guild.name}</h3>
                  <p className="text-xs font-mono text-white/40 mt-1 flex items-center gap-4">
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {guild.members}/{guild.maxMembers} FORJADORES</span>
                    <span className="text-orange-500/70">RANK TIER {guild.rank <= 3 ? 'ALPHA' : 'BETA'}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs uppercase tracking-widest text-white/40 mb-1">Score Sincronizado</p>
                  <p className="text-xl font-mono text-orange-500 font-bold tracking-wider">{guild.syncScore}</p>
                </div>
                <div className="ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="w-10 h-10 border border-white/10 flex items-center justify-center hover:bg-orange-500 hover:text-black hover:border-orange-500 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {activeTab === 'missions' && (
          <motion.div
            key="missions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {GUILD_MISSIONS.map((mission) => (
              <div key={mission.id} className="bg-white/[0.02] border border-white/10 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-sm font-bold tracking-widest uppercase text-white flex-1 pr-4">{mission.title}</h3>
                    {mission.status === 'completed' ? (
                      <span className="text-[10px] font-mono tracking-widest text-black bg-orange-500 px-2 py-1 uppercase font-bold">Concluída</span>
                    ) : (
                      <span className="text-[10px] font-mono tracking-widest text-orange-500 border border-orange-500/50 px-2 py-1 uppercase animate-pulse">Em Andamento</span>
                    )}
                  </div>
                  <p className="text-xs text-white/60 leading-relaxed mb-6 h-12">
                    {mission.description}
                  </p>
                  <div className="space-y-4 mb-6">
                    <div>
                      <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest text-white/40 mb-2">
                        <span>Adesão Tática</span>
                        <span>{mission.participants} / {mission.required} Membros</span>
                      </div>
                      <div className="h-1 bg-white/10 w-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-500 transition-all duration-1000"
                          style={{ width: `${(mission.participants / mission.required) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                  <div className="text-left">
                    <p className="text-[9px] font-mono uppercase tracking-widest text-white/40">Recompensa Sync</p>
                    <p className="text-sm font-mono text-orange-500 font-bold">+{mission.rewardSync} XP</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-mono uppercase tracking-widest text-white/40">Tempo Restante</p>
                    <p className="text-sm font-mono text-white/80">{mission.deadline}</p>
                  </div>
                </div>

                {mission.status !== 'completed' && (
                  <ForgeButton className="w-full mt-6 h-10 text-[10px] bg-white/5 hover:bg-orange-500 border-white/10">
                    Confirmar Execução Individual
                  </ForgeButton>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
