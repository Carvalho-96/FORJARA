import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Logo } from '@/components/Logo';
import { Send, Terminal } from 'lucide-react';
import { ForgeButton, ForgeSpark } from '@/components/ForgeEffects';

type Message = {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  isComponent?: boolean;
};

export default function Register() {
  const navigate = useNavigate();
  const { registerWithEmail } = useAuth();
  
  const [messages, setMessages] = useState<Message[]>([
    { id: 'start', sender: 'ai', text: 'Iniciando protocolo de forja.' },
    { id: 'q1', sender: 'ai', text: 'Quais são os 3 pilares da sua vida que você deseja forjar hoje? (ex: Liderança, Saúde, Foco)' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ pillars: '', book: '', minutes: '' });
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sparkActive, setSparkActive] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, step]);

  const generateInitiateProfile = (data: { pillars: string, book: string, minutes: string }) => {
    return [
      `[ ANÁLISE CONCLUÍDA ]\nPerfil de Iniciado parametrizado com sucesso.`,
      `DIRETRIZES DE FORJA:\n• Vetor de Foco: ${data.pillars}\n• Janela Tática: ${data.minutes} minutos/dia`,
      `MISSÃO #1 (EXECUÇÃO IMEDIATA):\nExtraia a estratégia central de "${data.book}" e implemente UMA ação prática nas próximas 24h.`
    ].join('\n\n');
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    if (step === 0) {
      setAnswers(prev => ({ ...prev, pillars: inputValue }));
      setStep(1);
      setTimeout(() => {
        setMessages(prev => [...prev, { id: 'q2', sender: 'ai', text: 'Qual foi o último livro que você leu, mas sentiu que não aplicou o que aprendeu?' }]);
      }, 600);
    } else if (step === 1) {
      setAnswers(prev => ({ ...prev, book: inputValue }));
      setStep(2);
      setTimeout(() => {
        setMessages(prev => [...prev, { id: 'q3', sender: 'ai', text: 'Quantos minutos por dia você está disposto a dedicar para transformar teoria em prática?' }]);
      }, 600);
    } else if (step === 2) {
      setAnswers(prev => ({ ...prev, minutes: inputValue }));
      setStep(3);
      
      setTimeout(() => {
        setMessages(prev => [...prev, { id: 'generating', sender: 'ai', text: 'Compilando seu DNA de execução...' }]);
      }, 400);

      setTimeout(() => {
        const finalProfile = generateInitiateProfile({ ...answers, minutes: inputValue });
        setMessages(prev => [
          ...prev.filter(m => m.id !== 'generating'),
          { id: 'profile', sender: 'ai', text: finalProfile }
        ]);
        
        setTimeout(() => {
           setMessages(prev => [...prev, { id: 'q4', sender: 'ai', text: 'Para blindar este plano e iniciar a forja, precisamos de suas credenciais base.', isComponent: true }]);
           setStep(4);
        }, 1500);
      }, 2000);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerWithEmail(email, password, name);
      toast.success('Forjamento iniciado com sucesso.');
      setSparkActive(true);
      // Wait for spark to finish! Then navigate.
      setTimeout(() => {
        navigate('/dashboard');
      }, 1200);
    } catch (err: any) {
      toast.error('Erro ao acessar a forja. Verifique as informações.');
    }
  };

  return (
    <div className="min-h-screen bg-[#020202] flex flex-col font-mono text-xs sm:text-sm selection:bg-orange-500/30 overflow-hidden text-white/90">
      <div className="absolute top-6 left-6 flex items-center gap-2 z-10">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo className="w-6 h-6 text-orange-500" />
          <span className="font-bold tracking-[0.25em] text-xs text-white">FORJORA</span>
        </Link>
      </div>

      <div className="absolute top-0 w-full h-1/2 bg-gradient-to-b from-orange-900/10 to-transparent pointer-events-none opacity-50 blur-3xl" />

      <main className="flex-1 overflow-y-auto w-full max-w-2xl mx-auto px-4 py-24 pb-32 flex flex-col gap-6 relative z-10 scrollbar-none">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={`flex w-full ${msg.sender === 'ai' ? 'justify-start' : 'justify-end'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded shrink-0 bg-white/5 border border-white/10 flex items-center justify-center mr-3 mt-1 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <Terminal className="w-4 h-4 text-orange-500" strokeWidth={2} />
                </div>
              )}
              
              <div className={`max-w-[85%] ${msg.sender === 'ai' ? 'text-white/80' : 'text-orange-100 bg-orange-500/10 border border-orange-500/30 px-4 py-3 rounded-br-sm'}`}>
                 {msg.sender === 'ai' ? (
                   <div className="whitespace-pre-wrap leading-relaxed">
                     {msg.text}
                     {msg.isComponent && step >= 4 && (
                       <motion.div 
                         initial={{ opacity: 0, height: 0 }}
                         animate={{ opacity: 1, height: 'auto' }}
                         className="mt-6 p-5 border border-white/10 bg-white/[0.02] backdrop-blur-md rounded-none w-full max-w-sm ml-0"
                       >
                         <form onSubmit={handleRegister} className="space-y-4">
                           <div className="space-y-1">
                             <label className="text-[10px] uppercase tracking-widest text-white/40" htmlFor="name">Designação (Nome)</label>
                             <Input 
                               id="name" type="text" value={name} onChange={e => setName(e.target.value)} required 
                               className="h-10 bg-black/50 border-white/10 focus-visible:ring-1 focus-visible:ring-orange-500 text-white placeholder:text-white/20 rounded-none text-xs"
                             />
                           </div>
                           <div className="space-y-1">
                             <label className="text-[10px] uppercase tracking-widest text-white/40" htmlFor="email">Ponto de Contato (E-mail)</label>
                             <Input 
                               id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required 
                               className="h-10 bg-black/50 border-white/10 focus-visible:ring-1 focus-visible:ring-orange-500 text-white placeholder:text-white/20 rounded-none text-xs"
                             />
                           </div>
                           <div className="space-y-1">
                             <label className="text-[10px] uppercase tracking-widest text-white/40" htmlFor="password">Chave de Acesso (Senha)</label>
                             <Input 
                               id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required 
                               className="h-10 bg-black/50 border-white/10 focus-visible:ring-1 focus-visible:ring-orange-500 text-white placeholder:text-white/20 rounded-none text-xs"
                             />
                           </div>
                           <ForgeButton type="submit" activeMetal className="w-full h-12 bg-white text-black hover:bg-orange-500 hover:text-white rounded-none uppercase tracking-[0.2em] text-[10px] mt-4 transition-all duration-300">
                             Finalizar Inicialização
                           </ForgeButton>

                           <div className="text-center mt-4">
                              <Link to="/login" className="text-[10px] text-white/40 hover:text-white transition-colors underline-offset-4 tracking-widest uppercase">
                                Já tem credenciais? Iniciar Sessão
                              </Link>
                           </div>
                         </form>
                       </motion.div>
                     )}
                   </div>
                 ) : (
                   <div className="leading-relaxed font-light">{msg.text}</div>
                 )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </main>

      <ForgeSpark active={sparkActive} />

      {step < 3 && (
        <div className="fixed bottom-0 left-0 w-full p-4 bg-gradient-to-t from-[#020202] via-[#020202] to-transparent pb-6 z-20">
          <div className="max-w-2xl mx-auto relative flex items-center">
            <span className="absolute left-4 text-orange-500 font-bold opacity-60">{'>'}</span>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Digite sua resposta..."
              className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/30 h-14 pl-10 pr-14 outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all font-mono"
              autoFocus
            />
            <button 
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="absolute right-3 w-8 h-8 flex items-center justify-center text-white/50 hover:text-orange-500 disabled:opacity-30 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

