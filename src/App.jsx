import React, { useState } from 'react';
import { KanbanBoard } from './components/KanbanBoard';
import { ThemeToggle } from './components/ui/ThemeToggle';
import { UserProfile } from './components/UserProfile';
import { useUserStore } from './store/useUserStore';
import { useBoardStore } from './store/useBoardStore';
import { Search, User, BarChart2, Loader2 } from 'lucide-react';
import { StatsModal } from './components/StatsModal';
import { Button } from './components/ui/Button';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const { user } = useUserStore();
  const { isLoaded } = useBoardStore();

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#f5f5f7] flex-col gap-4">
        <div className="relative">
          <div className="bg-black rounded-2xl w-14 h-14 flex items-center justify-center text-white text-2xl font-bold shadow-xl">
            K
          </div>
          <Loader2 className="absolute -bottom-1 -right-1 h-5 w-5 text-blue-500 animate-spin" />
        </div>
        <p className="text-slate-500 text-sm font-medium animate-pulse">Connexion au serveur...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-[#f5f5f7] overflow-hidden font-sans text-slate-900 transition-colors duration-200 selection:bg-blue-500/20">

      {/* Header */}
      <header className="flex h-14 items-center gap-4 bg-white/70 px-6 backdrop-blur-xl sticky top-0 z-20 w-full shrink-0 border-b border-slate-200/50 transition-all">
        <div className="flex items-center gap-3">
          <div className="bg-black rounded-lg w-8 h-8 flex items-center justify-center text-white font-semibold shadow-md transform hover:scale-105 transition-transform duration-300">
            K
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900 hidden sm:block">Kanban</h1>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md ml-4 mr-auto">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Rechercher des cartes..."
              className="h-9 w-full rounded-lg border-none bg-slate-100/80 text-sm pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all placeholder:text-slate-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowStats(true)}
            className="text-slate-500 hover:text-slate-900"
          >
            <BarChart2 size={18} />
          </Button>

          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-slate-100 transition-all group"
          >
            <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 hidden sm:block">
              {user.name}
            </span>
            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <User size={16} className="text-slate-500" />
              )}
            </div>
          </button>
        </div>
      </header>

      {/* Main Board Area */}
      <main className="flex-1 overflow-hidden p-6 z-10 relative">
        <KanbanBoard searchQuery={searchQuery} />
      </main>

      {/* Profile Modal */}
      <UserProfile isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      {showStats && <StatsModal onClose={() => setShowStats(false)} />}
    </div>
  );
}

export default App;
