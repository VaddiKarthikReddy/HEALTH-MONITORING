import { useState, useEffect } from 'react';
import { SpinWheel } from './components/SpinWheel';
import { ParticipantManager } from './components/ParticipantManager';
import { WinnerAnnouncer } from './components/WinnerAnnouncer';
import { HistoryPanel } from './components/HistoryPanel';
import { CelebrationEffects } from './components/CelebrationEffects';
import { soundService } from './utils/sound';
import { 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Sun, 
  Moon, 
  History as HistoryIcon,
  ToggleLeft,
  ToggleRight,
  Info
} from 'lucide-react';

interface HistoryItem {
  id: string;
  name: string;
  timestamp: string;
  gameType?: 'truth' | 'dare';
  question?: string;
  answer?: string;
}

const DEFAULT_PARTICIPANTS = [
  'Alice 🦄',
  'Bob 🚀',
  'Charlie 🎨',
  'David 🍕',
  'Eve 🎸',
  'Frank 🍩',
  'Grace 🌟',
  'Henry 👾'
];

function App() {
  // --- STATE INITIALIZATION ---
  const [participants, setParticipants] = useState<string[]>(() => {
    const saved = localStorage.getItem('spin_celebrate_participants');
    return saved ? JSON.parse(saved) : DEFAULT_PARTICIPANTS;
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('spin_celebrate_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('spin_celebrate_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    // Fallback to system preference
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('spin_celebrate_muted');
    return saved !== 'true'; // sound enabled by default
  });

  const [isSpinning, setIsSpinning] = useState(false);
  const [winnerName, setWinnerName] = useState<string | null>(null);
  const [lastWinnerIndex, setLastWinnerIndex] = useState<number | null>(null);
  const [showWinnerAnnouncer, setShowWinnerAnnouncer] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [removeWinnerOnWin, setRemoveWinnerOnWin] = useState(false);

  // --- PERSISTENCE & THEME EFFECTS ---
  useEffect(() => {
    localStorage.setItem('spin_celebrate_participants', JSON.stringify(participants));
  }, [participants]);

  useEffect(() => {
    localStorage.setItem('spin_celebrate_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
      localStorage.setItem('spin_celebrate_theme', 'dark');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
      localStorage.setItem('spin_celebrate_theme', 'light');
    }
  }, [theme]);

  // --- HANDLERS ---
  const handleAddParticipants = (newNames: string[]) => {
    setParticipants((prev) => [...prev, ...newNames]);
  };

  const handleRemoveParticipant = (index: number) => {
    setParticipants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateParticipant = (index: number, newName: string) => {
    setParticipants((prev) => {
      const copy = [...prev];
      copy[index] = newName;
      return copy;
    });
  };

  const handleClearParticipants = () => {
    if (window.confirm('Are you sure you want to clear all participant names?')) {
      setParticipants([]);
    }
  };

  const handleSpinComplete = (name: string, index: number) => {
    // Set winner and trigger overlays
    setWinnerName(name);
    setLastWinnerIndex(index);
    setShowWinnerAnnouncer(true);
    setShowCelebration(true);

    // Play synthesized fanfare chord
    soundService.playWin();
  };

  const handleReset = () => {
    setShowWinnerAnnouncer(false);
    setShowCelebration(false);

    // If auto-remove is toggled, remove the winner from pool
    if (removeWinnerOnWin && lastWinnerIndex !== null) {
      setParticipants((prev) => prev.filter((_, idx) => idx !== lastWinnerIndex));
    }
    setWinnerName(null);
    setLastWinnerIndex(null);
  };

  const handleCloseAnnouncer = () => {
    // If they closed/skipped, save standard history log
    if (winnerName) {
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        name: winnerName,
        timestamp: new Date().toISOString(),
      };
      setHistory((prev) => [newHistoryItem, ...prev]);
    }
    handleReset();
  };

  const handleSaveGameResult = (gameType: 'truth' | 'dare', question: string, answer: string) => {
    // If they completed the Truth/Dare game, save detailed history log
    if (winnerName) {
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        name: winnerName,
        timestamp: new Date().toISOString(),
        gameType,
        question,
        answer,
      };
      setHistory((prev) => [newHistoryItem, ...prev]);
    }
    handleReset();
  };

  const handleToggleSound = () => {
    const newSoundState = !soundEnabled;
    setSoundEnabled(newSoundState);
    soundService.setMuted(!newSoundState);
  };

  return (
    <div className="min-h-screen w-full flex flex-col relative transition-colors duration-300">
      
      {/* Decorative Blur Blobs for premium dark mode */}
      <div className="absolute top-1/4 left-1/10 w-72 h-72 rounded-full bg-purple-600/10 dark:bg-purple-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 rounded-full bg-pink-600/10 dark:bg-pink-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-10 right-1/4 w-64 h-64 rounded-full bg-blue-600/10 dark:bg-blue-600/5 blur-[100px] pointer-events-none" />

      {/* Header Glass Navbar */}
      <header className="sticky top-0 z-30 w-full glass-panel border-b border-white/5 px-6 py-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white animate-pulse">
            <Sparkles size={22} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 dark:from-white dark:via-slate-200 dark:to-slate-400 light:from-slate-800 light:via-slate-900 light:to-black">
              Spin & Celebrate
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-purple-400">
              Lucky Draw Studio
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={handleToggleSound}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 dark:text-slate-300 light:text-slate-700 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-white/5"
            title={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 dark:text-slate-300 light:text-slate-700 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-white/5"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* History Drawer Toggle */}
          <button
            onClick={() => setHistoryOpen(true)}
            className="relative p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 dark:text-slate-300 light:text-slate-700 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-white/5"
            title="View History"
          >
            <HistoryIcon size={18} />
            {history.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-[9px] font-extrabold flex items-center justify-center text-white border border-slate-900 animate-bounce">
                {history.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Management Panel (4 cols) */}
        <section className="lg:col-span-4 w-full h-full flex flex-col justify-center order-2 lg:order-1">
          <div className="flex flex-col gap-4">
            <ParticipantManager
              participants={participants}
              onAddParticipants={handleAddParticipants}
              onRemoveParticipant={handleRemoveParticipant}
              onUpdateParticipant={handleUpdateParticipant}
              onClearParticipants={handleClearParticipants}
              isSpinning={isSpinning}
            />

            {/* Extra Settings Panel */}
            <div className="glass-panel rounded-3xl p-5 shadow-lg border border-white/5 flex items-center justify-between select-none">
              <div className="flex items-center gap-2">
                <Info size={16} className="text-purple-400" />
                <span className="text-xs font-semibold text-slate-300 dark:text-slate-300 light:text-slate-700">
                  Remove Winner after selecting
                </span>
              </div>
              <button
                onClick={() => setRemoveWinnerOnWin(prev => !prev)}
                disabled={isSpinning}
                className="text-purple-400 hover:text-purple-300 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {removeWinnerOnWin ? (
                  <ToggleRight size={38} className="text-purple-500" />
                ) : (
                  <ToggleLeft size={38} className="text-slate-600" />
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Spinning Wheel (8 cols) */}
        <section className="lg:col-span-8 w-full flex flex-col items-center justify-center order-1 lg:order-2 py-4">
          <SpinWheel
            participants={participants}
            isSpinning={isSpinning}
            setIsSpinning={setIsSpinning}
            onSpinComplete={handleSpinComplete}
            soundEnabled={soundEnabled}
            winningIndex={lastWinnerIndex}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-5 border-t border-white/5 text-[11px] font-medium text-slate-500 select-none">
        <p>Spin & Celebrate 🎉 &copy; {new Date().getFullYear()} - Designed with premium visuals.</p>
      </footer>

      {/* --- OVERLAYS & PORTALS --- */}

      {/* Collapsible History Drawer */}
      <HistoryPanel
        history={history}
        onClearHistory={() => {
          if (window.confirm('Are you sure you want to clear the entire history log?')) {
            setHistory([]);
          }
        }}
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />

      {/* Fullscreen Celebration Canvas Effects */}
      <CelebrationEffects active={showCelebration} />

      {/* Congratulations Winner Announcement Popup Modal */}
      <WinnerAnnouncer
        winnerName={winnerName}
        show={showWinnerAnnouncer}
        onClose={handleCloseAnnouncer}
        onSaveGameResult={handleSaveGameResult}
        history={history}
      />
    </div>
  );
}

export default App;
