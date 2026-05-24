import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, Users, Map, Settings, Shield, Menu, X, Rocket, LogOut, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, userRole, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: Rocket },
    { name: 'Acervo (Livros)', path: '/admin/books', icon: BookOpen },
    { name: 'Usuários', path: '/admin/users', icon: Users },
    { name: 'Trilhas', path: '/admin/trails', icon: Map },
    { name: 'Configurações', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row font-sans text-foreground selection:bg-primary/30">
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border/40 bg-zinc-950 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <span className="font-mono text-sm uppercase tracking-widest font-bold">Comando</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 -mr-2 text-muted-foreground hover:text-foreground">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <nav className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-zinc-950/80 backdrop-blur-xl border-r border-border/40 transform transition-transform duration-300 ease-in-out flex flex-col
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        md:relative md:h-screen md:sticky md:top-0
      `}>
        <div className="p-6 hidden md:flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center border border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.2)]">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="font-mono text-sm uppercase tracking-widest font-bold text-foreground">Forjora</h1>
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">Painel Admin</p>
          </div>
        </div>

        <div className="flex-1 px-4 py-8 md:py-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group
                ${isActive 
                  ? 'bg-primary/10 text-primary font-medium border border-primary/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]' 
                  : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground border border-transparent'}
              `}
            >
              <item.icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
              {item.name}
            </NavLink>
          ))}
        </div>

        <div className="p-4 border-t border-border/40 space-y-4">
           <div className="px-2">
             <p className="text-xs font-medium truncate">{user?.displayName || user?.email}</p>
             <p className="text-[10px] uppercase font-mono tracking-widest text-primary truncate">Role: {userRole}</p>
           </div>
           
           <div className="flex flex-col gap-2">
             <Button variant="outline" className="w-full justify-start text-xs border-border/50" onClick={() => navigate('/dashboard')}>
               <BookOpen className="w-3 h-3 mr-2" /> Visão Platforma
             </Button>
             <Button variant="ghost" className="w-full justify-start text-xs text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10" onClick={handleSignOut}>
               <LogOut className="w-3 h-3 mr-2" /> Sair
             </Button>
           </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-background relative overflow-y-auto w-full">
         {/* Decorative grid background */}
         <div className="absolute inset-0 bg-[url('https://res.cloudinary.com/djp2t5kxa/image/upload/v1716183602/grid_yv3zcw.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-10 pointer-events-none sticky top-0 h-[500px]"></div>
         <div className="p-4 md:p-8 relative z-10 max-w-7xl mx-auto h-full min-h-screen">
          <Outlet />
         </div>
      </main>

      {/* Overlay for mobile */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
