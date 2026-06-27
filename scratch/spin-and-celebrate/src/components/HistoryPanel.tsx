import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, X, Trophy, Clock } from 'lucide-react';

interface HistoryItem {
  id: string;
  name: string;
  timestamp: string; // ISO string
  gameType?: 'truth' | 'dare';
  question?: string;
  answer?: string;
}

interface HistoryPanelProps {
  history: HistoryItem[];
  onClearHistory: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onClearHistory,
  isOpen,
  onClose,
}) => {
  // Format the ISO timestamp to a nice readable clock format
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-45 overflow-hidden">
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
          />

          {/* Sliding Sidebar Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-sm glass-panel-heavy border-l border-white/10 p-6 flex flex-col shadow-2xl h-full select-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <History size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-wide">Winner History</h2>
                  <p className="text-xs text-slate-400">Past spin results in this session</p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* List area */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2 border-2 border-dashed border-white/5 rounded-2xl p-4">
                  <Trophy size={32} className="opacity-20" />
                  <p className="text-sm text-center">No winners yet.<br />Spin the wheel to make history!</p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {history.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: idx * 0.05, type: 'spring', stiffness: 350, damping: 25 }}
                      className="p-4.5 rounded-2xl bg-white/4 border border-white/5 flex items-start justify-between hover:border-purple-500/20 hover:bg-purple-500/5 transition-all duration-200"
                    >
                      <div className="flex flex-col gap-1 flex-1 mr-2 w-full text-left">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-amber-500/10 text-yellow-400 shrink-0">
                            <Trophy size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold truncate max-w-[140px]">{item.name}</p>
                            <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-500">
                              <Clock size={10} />
                              <span>{formatTime(item.timestamp)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Truth or Dare display */}
                        {item.gameType && item.question && (
                          <div className={`mt-3 pl-3 border-l-2 text-[11px] space-y-1 w-full text-left ${item.gameType === 'truth' ? 'border-purple-500/40' : 'border-pink-500/40'}`}>
                            <p className="font-bold text-[9px] uppercase tracking-wider">
                              <span className={item.gameType === 'truth' ? 'text-purple-400' : 'text-pink-400'}>
                                {item.gameType === 'truth' ? 'Truth' : 'Dare'}
                              </span>
                            </p>
                            <p className="text-slate-300 italic font-medium">"{item.question}"</p>
                            <p className="text-slate-400 font-semibold truncate max-w-[200px]">
                              <span className={item.gameType === 'truth' ? 'text-purple-400' : 'text-pink-400'}>➜</span> {item.answer}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {/* Rank badge */}
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-0.5 rounded-md bg-white/5 shrink-0">
                        #{history.length - idx}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Actions Footer */}
            {history.length > 0 && (
              <div className="pt-4 border-t border-white/5 mt-4">
                <button
                  onClick={onClearHistory}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold text-rose-400 hover:text-white hover:bg-rose-600/20 border border-rose-500/10 hover:border-rose-500/30 transition-all active:scale-95 cursor-pointer"
                >
                  <Trash2 size={15} />
                  <span>Clear History</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
