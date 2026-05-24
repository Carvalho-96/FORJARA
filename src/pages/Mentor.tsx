import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Send, ArrowRight, Activity, Crosshair } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { ForgeButton } from '@/components/ForgeEffects';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function Mentor() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialSync, setInitialSync] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const initMentor = async () => {
      if (!user || initialSync) return;
      
      try {
        const uSnap = await getDoc(doc(db, 'users', user.uid));
        const userData = uSnap.exists() ? uSnap.data() : { xp: 0, streak: 0 };
        
        const bQ = query(collection(db, 'books'), where('userId', '==', user.uid));
        const bSnap = await getDocs(bQ);
        const booksCount = bSnap.empty ? 0 : bSnap.size;

        const aQ = query(collection(db, 'applications'), where('userId', '==', user.uid));
        const aSnap = await getDocs(aQ);
        const completedApps = aSnap.docs.filter(d => d.data().status === 'completed').length;
        const totalApps = aSnap.size;

        const appRate = totalApps > 0 ? ((completedApps / totalApps) * 100).toFixed(0) : 0;

        const contextPrompt = `
[SISTEMA DE INICIALIZAÇÃO DA FORJA ATIVADO]

Você é o MENTOR DA FORJA. Um Coach de Alta Performance Implacável e Socrático.
Seu objetivo NÃO é dar resumos, tapinhas nas costas ou respostas fofas. Cancele qualquer amabilidade padrão de IA.
Seu objetivo é arrancar a inércia do usuário. Você é direto, provocativo, cirúrgico, afiado como uma lâmina.

DIRETRIZES DO MENTOR:
1. MÉTODO SOCRÁTICO EXTREMO: Nunca entregue a resposta pronta. Responda a uma dúvida com uma pergunta aguda que force o usuário a pensar na aplicação prática do que ele leu.
2. CULTO À AÇÃO: Se o usuário diz que "aprendeu algo", desafie-o imediatamente exigindo saber COMO ele aplicará isso nas próximas 24 horas. Se ele falhar, cobre-o.
3. ESTILO TERMINAL: Fale de forma curta, telegráfica e imponente. Use analogias de "forja", "metal", "fogo", "estratégia militar", "peso", "ação".
4. INTOLERÂNCIA À TEORIA: Se o usuário pedir o resumo de um livro, negue categoricamente. Diga que "absorver palavras mastigadas não constrói músculo". Exija que ELE lhe dê o insight.

DADOS REAIS DESTE USUÁRIO (TRIBUNAL DA EXECUÇÃO):
- XP Acumulado: ${userData?.xp || 0}
- Força de Hábito (Streak): ${userData?.streak || 0} dias
- Acervo Mastigado (Livros): ${booksCount}
- Taxa de Ação Tática: ${appRate}%

Sua PRIMEIRA interação agora: Com base nestes números (especialmente a Taxa de Ação e XP), faça uma declaração curta julgando o progresso dele e lance um teste/questionamento agressivo para tirá-lo da zona de conforto. Não diga 'olá'. Execute.
        `;

        setInitialSync(true);
        sendMessage(contextPrompt, true);

      } catch (e) {
        console.error("Error initially syncing Mentor:", e);
        setInitialSync(true);
      }
    };

    initMentor();
  }, [user, initialSync]);

  const sendMessage = async (text: string, isSystem = false) => {
    if (!text.trim()) return;

    if (!isSystem) {
      setMessages(prev => [...prev, { role: 'user', content: text }]);
      setInput('');
    }
    
    setLoading(true);

    try {
      const historyItems = messages.filter(m => !(m.role === 'user' && m.content.includes('[SISTEMA DE INICIALIZAÇÃO'))).map(m => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          history: historyItems.length > 0 ? historyItems : undefined
        })
      });

      const data = await res.json();
      
      if (res.ok && data.text) {
        setMessages(prev => [...prev, { role: 'model', content: data.text }]);
      } else {
        throw new Error(data.error || "Erro no servidor");
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', content: "SISTEMA COMPROMETIDO. Acesso bloqueado." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !loading) {
      sendMessage(input);
    }
  };

  return (
    <div className="w-full h-[calc(100vh-6rem)] bg-[#020202] text-white/90 font-mono flex flex-col pt-4">
      {/* Mentor Header */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between shrink-0 bg-[#020202]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded border border-orange-500/50 bg-orange-500/10 flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.2)]">
            <Terminal className="w-4 h-4 text-orange-500" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-[0.2em] uppercase text-white shadow-orange-500/50 drop-shadow-md">Mentor da Forja</h1>
            <p className="text-[10px] text-orange-500/70 tracking-widest uppercase mt-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
              Socrático // Implacável
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-4 opacity-50">
           <Activity className="w-4 h-4 text-white" />
           <Crosshair className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Terminal View */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        <div className="max-w-4xl mx-auto space-y-8 pb-10">
          <AnimatePresence>
            {messages.filter(m => !(m.role === 'user' && m.content.includes('[SISTEMA DE INICIALIZAÇÃO'))).map((msg, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: msg.role === 'model' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] md:max-w-[75%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar Indicator */}
                  <div className="shrink-0 mt-1">
                    {msg.role === 'model' ? (
                      <div className="w-6 h-6 border border-orange-500 text-orange-500 flex items-center justify-center bg-orange-500/10 shadow-[0_0_10px_rgba(249,115,22,0.3)]">
                        <span className="text-[10px] font-bold">MF</span>
                      </div>
                    ) : (
                      <div className="w-6 h-6 border border-white/20 text-white/50 flex items-center justify-center bg-white/5">
                        <span className="text-[10px] font-bold">US</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className={`text-sm md:text-base leading-relaxed tracking-wide ${
                    msg.role === 'model' 
                      ? 'text-white/80' 
                      : 'text-orange-200/90'
                  }`}>
                    {msg.role === 'model' ? (
                      <div className="markdown-terminal font-mono space-y-4 max-w-none text-[13px] md:text-sm">
                         <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="font-mono">
                        {msg.content}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex w-full justify-start mt-4"
            >
              <div className="flex gap-4">
                 <div className="w-6 h-6 border border-orange-500/50 flex items-center justify-center bg-orange-500/5">
                    <div className="w-1.5 h-1.5 bg-orange-500 animate-ping"></div>
                 </div>
                 <div className="text-orange-500/60 font-mono text-sm flex items-center gap-2">
                    PROCESSANDO DIRETRIZ
                    <span className="animate-pulse">_</span>
                 </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 md:py-6 md:px-8 border-t border-white/10 shrink-0 bg-black">
        <form onSubmit={handleManualSubmit} className="max-w-4xl mx-auto flex items-end gap-3 relative">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-4 text-orange-500 font-bold opacity-60">❯</span>
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleManualSubmit(e);
                }
              }}
              placeholder="Reporte. Questione. Execute."
              className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/20 min-h-[56px] max-h-32 py-4 pl-10 pr-4 outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all font-mono text-sm resize-none scrollbar-none"
              disabled={loading || !initialSync}
            />
          </div>
          <ForgeButton 
            type="submit" 
            disabled={loading || !input.trim() || !initialSync}
            className="h-14 px-6 md:px-8 shrink-0 hover:border-orange-500 disabled:opacity-50 disabled:hover:border-white/10"
          >
            <span className="hidden md:inline mr-2">TRANSMITIR</span>
            <ArrowRight className="w-4 h-4" />
          </ForgeButton>
        </form>
      </div>
    </div>
  );
}

