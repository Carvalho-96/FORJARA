import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronRight, BookOpen, Target, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from '@/components/Logo';
import { ForgeButton } from '@/components/ForgeEffects';

export default function Landing() {
  // Smooth scroll logic inside component
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#020202] text-white/90 font-sans selection:bg-orange-500/30 overflow-x-hidden">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-orange-600/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-orange-900/10 blur-[150px] rounded-full mix-blend-screen" />
      </div>

      {/* Elite Navbar */}
      <nav className="fixed top-0 w-full flex items-center justify-between px-6 md:px-12 py-6 z-50 bg-[#020202]/50 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-3">
          <Logo className="w-6 h-6 text-orange-500 drop-shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
          <span className="font-bold tracking-[0.25em] text-sm text-white">FORJORA</span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-[11px] uppercase tracking-widest font-mono text-white/50">
          <button onClick={() => scrollTo('method')} className="hover:text-orange-400 transition-colors">O Método</button>
          <button onClick={() => scrollTo('benefits')} className="hover:text-orange-400 transition-colors">Benefícios</button>
          <button onClick={() => scrollTo('manifesto')} className="hover:text-orange-400 transition-colors">Manifesto</button>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-[11px] uppercase tracking-widest font-mono text-white/50 hover:text-white transition-colors">
            Login
          </Link>
          <Link to="/register">
            <Button className="h-9 px-6 rounded-none bg-white text-black hover:bg-orange-500 hover:text-white transition-all duration-300 font-mono text-[10px] uppercase tracking-widest border border-transparent hover:border-orange-400 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)]">
              Iniciar Forja
            </Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 z-10 w-full pt-32">
        {/* Kinetic Hero */}
        <section className="min-h-[85vh] flex flex-col items-center justify-center text-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 border border-orange-500/20 bg-orange-500/5 text-[10px] uppercase font-mono tracking-widest text-orange-400 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
              Sistema de Evolução Pessoal v2.0
            </div>
            
            <h1 className="text-6xl md:text-8xl lg:text-[9rem] font-bold tracking-tighter leading-[0.9] text-white">
              CONHECIMENTO <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-red-500 italic font-medium pr-4">NÃO BASTA.</span>
            </h1>
            
            <p className="mt-8 text-lg text-white/40 max-w-2xl font-light leading-relaxed tracking-wide">
              Transforme consumo passivo em execução inabalável. Uma plataforma que forja inteligência através de ação cirúrgica e mensuração implacável.
            </p>

            <motion.div 
               className="mt-12 flex flex-col sm:flex-row gap-6 items-center"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.4, duration: 0.8 }}
            >
              <Link to="/register">
                <Button className="h-14 px-10 rounded-none bg-orange-500 text-white hover:bg-orange-600 transition-all font-mono text-xs uppercase tracking-[0.2em] shadow-[0_0_40px_rgba(249,115,22,0.3)] hover:shadow-[0_0_60px_rgba(249,115,22,0.5)] border border-orange-400/50 hover:scale-105 active:scale-95">
                  Forjar Resultados
                  <ChevronRight className="w-4 h-4 ml-3 opacity-70" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* Manifesto Section */}
        <section id="manifesto" className="py-32 px-6 bg-gradient-to-b from-transparent to-black/80 relative">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              <h2 className="text-[10px] uppercase font-mono tracking-[0.3em] text-orange-500 mb-6 drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]">O Manifesto</h2>
              <p className="text-3xl md:text-5xl font-light leading-[1.3] text-white/80 tracking-tight">
                Ler muito e não executar nada é o <br className="hidden md:block"/>
                <span className="text-white font-medium italic">cemitério da inteligência.</span>
              </p>
              <p className="mt-8 text-white/40 text-lg max-w-2xl mx-auto font-light leading-relaxed">
                A era da informação criou obesidade mental. Acumulamos insights e filosofias sem cicatrizes de batalha. FORJORA nasce para cortar a gordura. Nós destilamos ideias e martelamos a realidade até o conhecimento virar músculo.
              </p>
            </motion.div>
          </div>
        </section>

        {/* The Method */}
        <section id="method" className="py-32 px-6 relative">
           <div className="max-w-7xl mx-auto">
             <motion.div
               initial={{ opacity: 0 }}
               whileInView={{ opacity: 1 }}
               viewport={{ once: true }}
               className="mb-20 text-center md:text-left"
             >
                <h2 className="text-4xl md:text-6xl font-bold tracking-tighter">A FORJA DE ATOS</h2>
                <p className="text-white/40 mt-4 text-lg max-w-xl">Como convertemos a teoria bruta em planos de ação irrefutáveis em menos de 24 horas.</p>
             </motion.div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    step: "01",
                    title: "Extração Cirúrgica",
                    desc: "Registre princípios-chave durante a leitura. Nossa IA mapeia o DNA do livro e isola apenas o que pode ser acionado, descartando o ruído."
                  },
                  {
                    step: "02",
                    title: "Plano de 24 Horas",
                    desc: "Teoria não sobrevive à gaveta. O sistema força a criação de uma macro-tarefa tática que deve ser executada nas primeiras 24h após a leitura."
                  },
                  {
                    step: "03",
                    title: "Batismo de Execução",
                    desc: "Volte para a arena. Registre a taxa de sucesso. Aumente seu XP. Se você não agir, o insight apodrece no arsenal."
                  }
                ].map((item, i) => (
                  <motion.div 
                    key={item.step}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.2, duration: 0.8 }}
                    className="p-8 border border-white/5 bg-white/[0.02] backdrop-blur-lg hover:bg-white/[0.04] transition-colors group"
                  >
                     <div className="text-orange-500 font-mono text-sm tracking-widest mb-6 opacity-60 group-hover:opacity-100 transition-opacity">{item.step} //</div>
                     <h3 className="text-2xl font-medium mb-4 text-white/90">{item.title}</h3>
                     <p className="text-white/40 leading-relaxed font-light">{item.desc}</p>
                  </motion.div>
                ))}
             </div>
           </div>
        </section>

        {/* Benefits Glassmorphism */}
        <section id="benefits" className="py-32 px-6 border-t border-white/5 relative bg-gradient-to-t from-black to-transparent">
           <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
              <div className="flex-1 w-full space-y-8">
                 {[
                   { icon: Target, title: "Evolução Mensurável", desc: "Gamificação sombria que expõe a sua taxa de ação real versus o seu consumo passivo." },
                   { icon: BookOpen, title: "Retenção Inabalável", desc: "Revisão espaçada focada em gatilhos comportamentais, não memorização inútil." },
                   { icon: TrendingUp, title: "Execução sem Atrito", desc: "Sem setups complexos. Da teoria à prática em cliques, forçando o compromisso tático." }
                 ].map((benefit, i) => (
                   <motion.div 
                      key={benefit.title}
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.15, duration: 0.6 }}
                      className="flex gap-6 items-start"
                   >
                     <div className="w-12 h-12 rounded border border-orange-500/30 flex items-center justify-center shrink-0 bg-orange-500/10 shadow-[inset_0_0_15px_rgba(249,115,22,0.1)]">
                       <benefit.icon className="w-5 h-5 text-orange-500" strokeWidth={1.5} />
                     </div>
                     <div>
                       <h4 className="text-xl font-medium text-white/90 mb-2">{benefit.title}</h4>
                       <p className="text-white/40 font-light">{benefit.desc}</p>
                     </div>
                   </motion.div>
                 ))}
              </div>
              <div className="flex-1 w-full flex justify-center relative">
                 {/* Visual Abstract representation of the anvil / system */}
                 <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                    className="relative w-full aspect-square max-w-md rounded-full border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent flex items-center justify-center overflow-hidden"
                 >
                    <div className="absolute inset-0 bg-orange-500/5 mix-blend-overlay"></div>
                    <Logo className="w-32 h-32 text-orange-500/80 drop-shadow-[0_0_50px_rgba(249,115,22,0.4)]" />
                 </motion.div>
              </div>
           </div>
        </section>
      </main>

      <footer className="py-12 border-t border-white/5 text-center mt-32 z-10 relative">
        <Logo className="w-8 h-8 text-white/20 mx-auto mb-6" />
        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
          © {new Date().getFullYear()} FORJORA. Aço, Fogo e Execução.
        </p>
      </footer>
    </div>
  );
}
