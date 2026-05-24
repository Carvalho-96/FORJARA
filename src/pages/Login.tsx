import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'motion/react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Logo } from '@/components/Logo';

export default function Login() {
  const navigate = useNavigate();
  const { signInWithEmail, signInWithGoogle, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmail(email, password);
      toast.success('Acesso autorizado.');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error('Credenciais inválidas. Tente novamente.');
    }
  };
  
  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      toast.success('Acesso autorizado via Google.');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error('Erro ao entrar com Google.');
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      toast.error('Insira seu e-mail para recuperar a senha.');
      return;
    }
    try {
      await resetPassword(email);
      toast.success('E-mail de recuperação enviado!');
    } catch (err: any) {
      toast.error('Erro ao enviar e-mail. Verifique se o e-mail está correto.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="absolute top-6 left-6 flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo className="w-5 h-5 text-foreground" />
          <span className="font-bold tracking-widest text-lg text-foreground">FORJORA</span>
        </Link>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        <div className="flex flex-col space-y-2 text-center mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Bem-vindo de volta</h1>
          <p className="text-sm text-muted-foreground font-light">
            Digite suas credenciais para acessar seu sistema.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="email">
              E-mail
            </label>
            <Input 
              id="email" 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com" 
              className="h-11 bg-secondary/50 border-border/50 focus-visible:ring-primary focus-visible:border-primary text-foreground placeholder:text-muted-foreground/60 transition-all font-mono text-sm"
              required 
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="password">
                Senha
              </label>
              <button type="button" onClick={handleResetPassword} className="text-xs text-muted-foreground hover:text-foreground hover:underline transition-colors">
                Esqueceu a senha?
              </button>
            </div>
            <Input 
              id="password" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="h-11 bg-secondary/50 border-border/50 focus-visible:ring-primary focus-visible:border-primary text-foreground placeholder:text-muted-foreground/60 transition-all font-mono text-sm"
              required 
            />
          </div>
          
          <Button type="submit" className="w-full h-11 bg-foreground text-background hover:bg-foreground/90 font-medium rounded-md mt-2">
            Acessar Sistema
          </Button>
          
          <div className="relative flex items-center justify-center my-4">
            <div className="absolute border-t border-border/50 w-full"></div>
            <span className="relative bg-background px-2 text-xs text-muted-foreground font-light">ou</span>
          </div>

          <Button type="button" onClick={handleGoogleLogin} variant="outline" className="w-full h-11 font-medium rounded-md border-border/50 bg-secondary/30 hover:bg-secondary">
            Entrar com Google
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground font-light">
          Ainda não tem acesso?{' '}
          <Link to="/register" className="text-foreground hover:underline underline-offset-4 font-medium">
            Solicitar acesso
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
