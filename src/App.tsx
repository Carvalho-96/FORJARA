import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import DashboardLayout from '@/layouts/DashboardLayout';
import AdminLayout from '@/layouts/AdminLayout';
import Guilds from '@/pages/Guilds';
import Dashboard from '@/pages/Dashboard';
import Library from '@/pages/Library';
import BookDetail from '@/pages/BookDetail';
import Progress from '@/pages/Progress';
import Execution from '@/pages/Execution';
import Mentor from '@/pages/Mentor';
import Social from '@/pages/Social';
import Profile from '@/pages/Profile';
import Dna from '@/pages/Dna';
import Missions from '@/pages/Missions';
import Session from '@/pages/Session';
import Memory from '@/pages/Memory';
import Reader from '@/pages/Reader';
import ForgeProcessor from '@/pages/ForgeProcessor';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminBooks from '@/pages/admin/AdminBooks';
import AdminBookDetail from '@/pages/admin/AdminBookDetail';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminTrails from '@/pages/admin/AdminTrails';
import AdminSettings from '@/pages/admin/AdminSettings';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeOrchestrator } from '@/contexts/ThemeContext';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-foreground tracking-widest text-sm font-mono uppercase">Carregando sistema...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-foreground tracking-widest text-sm font-mono uppercase">Verificando Credenciais...</div>;
  }
  
  if (!user || !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  return (
    <ThemeOrchestrator>
      <AuthProvider>
        <Toaster theme="dark" position="top-right" toastOptions={{ className: 'bg-card border-border/50 text-foreground font-mono text-xs uppercase tracking-widest' }} />
        <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/dashboard" element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="library" element={<Library />} />
            <Route path="book/:id" element={<BookDetail />} />
            <Route path="read/:id" element={<Reader />} />
            <Route path="session/:bookId" element={<Session />} />
            <Route path="progress" element={<Progress />} />
            <Route path="execution" element={<Execution />} />
            <Route path="missions" element={<Missions />} />
            <Route path="mentor" element={<Mentor />} />
            <Route path="social" element={<Social />} />
            <Route path="guilds" element={<Guilds />} />
            <Route path="forge" element={<ForgeProcessor />} />
            <Route path="dna" element={<Dna />} />
            <Route path="memory" element={<Memory />} />
            <Route path="profile/:id" element={<Profile />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>

          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="books" element={<AdminBooks />} />
            <Route path="books/:id" element={<AdminBookDetail />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="trails" element={<AdminTrails />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Router>
      </AuthProvider>
    </ThemeOrchestrator>
  );
}
