import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookMarked, Target, TrendingUp, UserCircle, LogOut, Users, Menu, X, Fingerprint, Crosshair, Network, BrainCircuit, Shield, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { initializeBooksSeed } from '@/data/booksSeed';
import { Logo } from '@/components/Logo';

export default function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      initializeBooksSeed();
    }
  }, [isAdmin]);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    await signOut();
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Quartel-General', href: '/dashboard' },
    { icon: BookMarked, label: 'Biblioteca', href: '/dashboard/library' },
    { icon: Target, label: 'Execução', href: '/dashboard/execution' },
    { icon: Crosshair, label: 'Missões Reais', href: '/dashboard/missions' },
    { icon: Cpu, label: 'Forge Processor', href: '/dashboard/forge' },
    { icon: Shield, label: 'Guildas', href: '/dashboard/guilds' },
    { icon: TrendingUp, label: 'Progresso', href: '/dashboard/progress' },
    { icon: Fingerprint, label: 'Evolution DNA', href: '/dashboard/dna' },
    { icon: Network, label: 'Memória Evolutiva', href: '/dashboard/memory' },
    { icon: Users, label: 'Comunidade', href: '/dashboard/social' },
    { icon: BrainCircuit, label: 'Espelho Cognitivo', href: '/dashboard/mentor' },
  ];

  const SidebarContent = () => (
    <>
      <div className="h-16 flex items-center px-6 border-b border-border/40 shrink-0">
        <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2">
          <Logo className="w-5 h-5 text-foreground" />
          <span className="font-bold tracking-widest text-lg text-foreground">FORJORA</span>
        </Link>
      </div>
      
      <div className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
        <p className="px-2 text-xs font-medium text-muted-foreground mb-2 tracking-wider">SISTEMA</p>
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "flex items-center gap-3 px-2 py-2.5 rounded-md text-sm font-medium transition-colors border border-transparent",
                isActive 
                  ? "bg-secondary text-foreground border-border/50 shadow-sm" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          )
        })}
        {isAdmin && (
           <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "flex items-center gap-3 px-2 py-2.5 mt-8 rounded-md text-sm font-bold transition-colors border border-transparent",
                location.pathname.includes('/admin') 
                  ? "bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-sm" 
                  : "text-rose-500/70 hover:bg-rose-500/10 hover:text-rose-500"
              )}
            >
              <span className="w-4 h-4 flex items-center justify-center font-mono text-[9px] font-bold border border-current rounded-sm">AD</span>
              Painel Admin
            </Link>
        )}
      </div>

      <div className="p-4 border-t border-border/40 shrink-0">
        <div className="flex flex-col gap-1">
          <Link
            to={user ? `/dashboard/profile/${user.uid}` : "/dashboard"}
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-2 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors"
          >
            <UserCircle className="w-4 h-4" />
            Meu Perfil
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-2 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex selection:bg-white/10">
      {/* Desktop Sidebar */}
      <aside className="w-64 border-r border-border/40 bg-card/30 hidden md:flex flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-64 bg-card border-r border-border/40 z-50 transform transition-transform duration-300 md:hidden flex flex-col",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile Header */}
        <header className="h-16 md:hidden border-b border-border/40 flex items-center px-4 justify-between bg-card/30 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="text-muted-foreground hover:text-foreground p-1">
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2">
              <Logo className="w-4 h-4 text-foreground" />
              <span className="font-bold tracking-widest text-md text-foreground">FORJORA</span>
            </Link>
          </div>
          <button onClick={handleLogout} className="text-muted-foreground hover:text-foreground p-1">
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-y-auto w-full p-4 md:p-8 scroll-smooth">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
