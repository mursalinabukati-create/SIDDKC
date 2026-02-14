
import React, { useState, useEffect } from 'react';
import { Layout, LogIn, Database, LogOut, ChevronRight, BarChart3, Users, Home, BookOpen, Utensils } from 'lucide-react';
import LoginForm from './components/LoginForm';
import DataEntryForm from './components/DataEntryForm';
import Dashboard from './components/Dashboard';
import { User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'entry'>('dashboard');

  useEffect(() => {
    // Check if user session exists (mock)
    const savedUser = localStorage.getItem('sidd_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('sidd_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sidd_user');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <LoginForm onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col sticky top-0 md:h-screen z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-lg">
            <Database size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">SIDD</h1>
            <p className="text-xs text-slate-400">Data Desa Terpadu</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          <button
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              view === 'dashboard' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 size={20} />
            <span className="font-medium">Dashboard</span>
          </button>
          <button
            onClick={() => setView('entry')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              view === 'entry' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Home size={20} />
            <span className="font-medium">Input Data</span>
          </button>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-xs">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user.username}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <span className="flex items-center gap-3">
              <LogOut size={18} />
              <span className="font-medium">Sign Out</span>
            </span>
            <ChevronRight size={14} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {view === 'dashboard' ? (
            <Dashboard />
          ) : (
            <DataEntryForm onSuccess={() => setView('dashboard')} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
