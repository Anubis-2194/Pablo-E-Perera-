/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle } from './lib/firebase';
import { ActivityDashboard } from './components/ActivityDashboard';
import { ActivityForm } from './components/ActivityForm';
import { ActivityList } from './components/ActivityList';
import { Button } from './components/ui/button';
import { LogIn, LogOut, Plus, LayoutDashboard, List as ListIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-pulse text-indigo-500 font-bold tracking-tighter">ActivaMetrics...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6 text-center">
        <div className="max-w-md w-full space-y-8 bg-white p-12 rounded-[32px] shadow-2xl shadow-slate-200 border border-slate-100">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center font-bold text-2xl text-white shadow-lg shadow-indigo-200">A</div>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">ActivaMetrics</h1>
            <p className="text-slate-500 text-sm">Ingresa para gestionar tu participación demográfica</p>
          </div>
          <Button 
            onClick={signInWithGoogle} 
            className="w-full h-14 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all duration-300 gap-3 font-semibold shadow-xl shadow-slate-900/10"
          >
            <LogIn className="w-5 h-5 text-indigo-400" />
            Continuar con Google
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0 hidden md:flex">
        <div className="p-6">
          <div className="flex items-center gap-3 text-white mb-10">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-lg">A</div>
            <span className="font-bold tracking-tight text-xl">ActivaMetrics</span>
          </div>
          
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 mb-3">Principal</div>
            <nav className="space-y-1">
              <Button variant="ghost" className="w-full justify-start gap-3 px-4 py-6 bg-slate-800 text-white rounded-xl hover:bg-slate-800 hover:text-white border-none shadow-none">
                <LayoutDashboard className="w-5 h-5 text-indigo-400" />
                Panel de Análisis
              </Button>
            </nav>
          </div>
        </div>
        
        <div className="mt-auto p-6 border-t border-slate-800">
          <div className="bg-indigo-500/10 p-4 rounded-2xl border border-indigo-500/20">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Usuario Activo</p>
            <p className="text-sm font-medium text-white truncate">{user.email}</p>
            <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => auth.signOut()}
                className="w-full mt-3 h-8 bg-slate-800 text-slate-300 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-[10px] font-bold uppercase tracking-wider"
              >
                Cerrar Sesión
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10 shrink-0">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Gestión de Datos</h1>
            <p className="text-xs text-slate-500 font-medium">Consulta detallada por periodos de tiempo</p>
          </div>
          <ActivityForm onSuccess={() => {}} />
        </header>

        <div className="p-8 space-y-8">
          <Tabs defaultValue="dashboard" className="space-y-8">
            <TabsList className="bg-slate-100 p-1 rounded-xl border border-slate-200 h-10 w-fit">
              <TabsTrigger value="dashboard" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs font-bold tracking-tight">
                VISUALIZACIÓN
              </TabsTrigger>
              <TabsTrigger value="list" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs font-bold tracking-tight">
                REGISTROS
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="mt-0 focus-visible:ring-0">
              <ActivityDashboard />
            </TabsContent>
            
            <TabsContent value="list" className="mt-0 focus-visible:ring-0">
              <ActivityList />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

