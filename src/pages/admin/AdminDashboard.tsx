import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, count } from 'firebase/firestore';
import { BookOpen, Users, Compass, FileText, CheckCircle2 } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    publishedBooks: 0,
    totalUsers: 0,
    totalSessions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const booksSnap = await getDocs(collection(db, 'library_books'));
        const totalBooks = booksSnap.size;
        let publishedBooks = 0;
        booksSnap.forEach(doc => {
          if (doc.data().isPublished) publishedBooks++;
        });

        const usersSnap = await getDocs(collection(db, 'users'));
        const totalUsers = usersSnap.size;

        const sessionsSnap = await getDocs(collection(db, 'reading_sessions'));
        const totalSessions = sessionsSnap.size;

        setStats({ totalBooks, publishedBooks, totalUsers, totalSessions });
      } catch (error) {
        console.error("Error loading stats:", error);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
         <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
         <p className="text-muted-foreground mt-1 font-light text-sm">Visão geral do ecossistema FORJORA.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
             <Card key={i} className="bg-secondary/10 border-border/40 shadow-none h-32 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Total no Acervo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono group-hover:scale-105 transition-transform duration-300 origin-left">{stats.totalBooks}</div>
              <BookOpen className="w-24 h-24 absolute -bottom-6 -right-6 text-primary/5 -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-emerald-500">Livros Publicados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono group-hover:scale-105 transition-transform duration-300 origin-left">{stats.publishedBooks}</div>
              <CheckCircle2 className="w-24 h-24 absolute -bottom-6 -right-6 text-emerald-500/5 -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Usuários Totais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono group-hover:scale-105 transition-transform duration-300 origin-left">{stats.totalUsers}</div>
              <Users className="w-24 h-24 absolute -bottom-6 -right-6 text-blue-500/5 -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Sessões de Leitura</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono group-hover:scale-105 transition-transform duration-300 origin-left">{stats.totalSessions}</div>
              <FileText className="w-24 h-24 absolute -bottom-6 -right-6 text-amber-500/5 -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
            </CardContent>
          </Card>

        </div>
      )}
    </div>
  );
}
