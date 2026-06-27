import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, HelpCircle, Flame, Check, ArrowLeft } from 'lucide-react';
import { TRUTH_QUESTIONS, DARE_QUESTIONS } from '../utils/questions';

interface HistoryItem {
  id: string;
  name: string;
  timestamp: string;
  gameType?: 'truth' | 'dare';
  question?: string;
  answer?: string;
}

interface WinnerAnnouncerProps {
  winnerName: string | null;
  show: boolean;
  onClose: () => void;
  onSaveGameResult: (gameType: 'truth' | 'dare', question: string, answer: string) => void;
  history: HistoryItem[];
}

export const WinnerAnnouncer: React.FC<WinnerAnnouncerProps> = ({
  winnerName,
  show,
  onClose,
  onSaveGameResult,
  history,
}) => {
  const [phase, setPhase] = useState<'announce' | 'choice' | 'countdown' | 'answer'>('announce');
  const [gameType, setGameType] = useState<'truth' | 'dare' | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  // Reset states when modal is opened
  useEffect(() => {
    if (show) {
      setPhase('announce');
      setGameType(null);
      setChoices([]);
      setQuestion('');
      setAnswer('');
    }
  }, [show]);

  // Handle countdown timer (displays question for exactly 2 seconds)
  useEffect(() => {
    if (phase === 'countdown') {
      const timer = setTimeout(() => {
        setPhase('answer');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Find the latest choice this winner selected in this session to enforce alternating rule
  const getLastChoice = () => {
    if (!winnerName || !history) return null;
    const pastItem = history.find(item => item.name === winnerName && item.gameType);
    return pastItem ? pastItem.gameType : null;
  };

  const lastChoice = getLastChoice();

  const handleSelectFate = (type: 'truth' | 'dare') => {
    // If they chose this last time, block them (alternating option rule)
    if (lastChoice === type) return;

    setGameType(type);
    const pool = type === 'truth' ? TRUTH_QUESTIONS : DARE_QUESTIONS;
    
    // Pick 5 random unique questions from pool
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selectedChoices = shuffled.slice(0, 5);
    
    setChoices(selectedChoices);
    setPhase('choice');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameType || !question) return;
    const finalAnswer = answer.trim() || 'Completed!';
    onSaveGameResult(gameType, question, finalAnswer);
  };

  return (
    <AnimatePresence>
      {show && winnerName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          {/* Backdrop click to close */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Modal Card */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 30 }}
            animate={{ 
              scale: 1, 
              opacity: 1, 
              y: 0,
              transition: { type: 'spring', duration: 0.6, bounce: 0.3 }
            }}
            exit={{ scale: 0.85, opacity: 0, y: 30, transition: { duration: 0.2 } }}
            className="glass-panel-heavy rounded-[32px] p-6 md:p-8 max-w-md w-full text-center relative overflow-hidden flex flex-col items-center select-none"
          >
            {/* Absolute close button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer z-10"
              title="Close & Skip"
            >
              <X size={16} />
            </button>

            {/* Glowing background blobs */}
            <div className="absolute -top-24 w-48 h-48 rounded-full bg-purple-500/20 blur-[60px] pointer-events-none" />
            <div className="absolute -bottom-24 w-48 h-48 rounded-full bg-pink-500/20 blur-[60px] pointer-events-none" />

            {/* HEADER ANNOUNCEMENT */}
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              className="relative p-4 rounded-full bg-gradient-to-br from-yellow-400/20 to-amber-500/10 border border-yellow-500/30 text-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.15)] mb-3"
            >
              <Trophy size={30} className="animate-pulse" />
            </motion.div>

            <p className="text-yellow-400 font-bold uppercase tracking-[0.2em] text-[10px]">
              🎉 Congratulations! 🎉
            </p>

            {/* Winner Name Banner */}
            <div className="mt-2 mb-4 px-5 py-2 rounded-xl bg-white/4 border border-white/5 w-full flex items-center justify-center">
              <span className="text-lg md:text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-400 to-purple-400 tracking-wide break-all leading-tight">
                {winnerName}
              </span>
            </div>

            {/* PHASES RENDER */}
            <AnimatePresence mode="wait">
              {phase === 'announce' && (
                <motion.div
                  key="announce"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full flex flex-col items-center"
                >
                  <h3 className="text-xs font-semibold text-slate-350 mb-3">
                    Choose Truth or Dare to continue:
                  </h3>
                  
                  <div className="flex gap-4 w-full">
                    {/* Truth Button */}
                    <button
                      onClick={() => handleSelectFate('truth')}
                      disabled={lastChoice === 'truth'}
                      className={`flex-1 py-3.5 rounded-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-650 hover:from-purple-500 hover:to-indigo-500 text-white flex items-center justify-center gap-1.5 transition-all text-xs uppercase tracking-wider border border-white/10 shadow-lg
                        ${lastChoice === 'truth' ? 'opacity-30 cursor-not-allowed hover:scale-100 shadow-none' : 'cursor-pointer hover:scale-105 active:scale-95'}
                      `}
                    >
                      <HelpCircle size={14} />
                      <span>Truth</span>
                    </button>

                    {/* Dare Button */}
                    <button
                      onClick={() => handleSelectFate('dare')}
                      disabled={lastChoice === 'dare'}
                      className={`flex-1 py-3.5 rounded-2xl font-bold bg-gradient-to-r from-pink-650 to-orange-500 hover:from-pink-500 hover:to-orange-400 text-white flex items-center justify-center gap-1.5 transition-all text-xs uppercase tracking-wider border border-white/10 shadow-lg
                        ${lastChoice === 'dare' ? 'opacity-30 cursor-not-allowed hover:scale-100 shadow-none' : 'cursor-pointer hover:scale-105 active:scale-95'}
                      `}
                    >
                      <Flame size={14} />
                      <span>Dare</span>
                    </button>
                  </div>

                  {/* Warning message if choice is blocked */}
                  {lastChoice && (
                    <p className="mt-4 text-[9px] text-pink-500 font-bold tracking-wider uppercase bg-pink-500/5 border border-pink-500/10 px-3 py-1.5 rounded-xl">
                      ⚠️ You chose {lastChoice} last time. Select {lastChoice === 'truth' ? 'Dare' : 'Truth'}!
                    </p>
                  )}

                  <button
                    onClick={onClose}
                    className="mt-5 text-[9px] font-bold text-slate-500 hover:text-slate-400 transition-colors uppercase tracking-widest cursor-pointer"
                  >
                    Skip & Spin Again
                  </button>
                </motion.div>
              )}

              {phase === 'choice' && (
                <motion.div
                  key="choice"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="w-full flex flex-col items-center"
                >
                  <span className={`text-[9px] font-extrabold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full mb-3 ${gameType === 'truth' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-pink-500/10 text-pink-400 border border-pink-500/20'}`}>
                    {gameType === 'truth' ? 'Select a Truth' : 'Select a Dare'}
                  </span>

                  <h3 className="text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-wider">
                    Select exactly one question:
                  </h3>

                  <div className="w-full space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {choices.map((choiceText, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setQuestion(choiceText);
                          setPhase('countdown');
                        }}
                        className="w-full text-left p-3 rounded-xl bg-white/4 border border-white/5 hover:border-purple-500/40 hover:bg-purple-500/5 transition-all text-xs text-white leading-relaxed cursor-pointer font-medium hover:scale-[1.01] active:scale-[0.99] flex items-center gap-3 group"
                      >
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 ${gameType === 'truth' ? 'bg-purple-500/20 text-purple-400' : 'bg-pink-500/20 text-pink-400'} group-hover:scale-115 transition-transform`}>
                          {index + 1}
                        </span>
                        <span className="flex-1 text-[11px]">{choiceText}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setPhase('announce')}
                    className="mt-4 text-[9px] font-bold text-slate-500 hover:text-slate-400 transition-colors uppercase tracking-widest flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft size={10} />
                    <span>Go Back</span>
                  </button>
                </motion.div>
              )}

              {phase === 'countdown' && (
                <motion.div
                  key="countdown"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full flex flex-col items-center"
                >
                  <span className={`text-[9px] font-extrabold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full mb-3 ${gameType === 'truth' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-pink-500/10 text-pink-400 border border-pink-500/20'}`}>
                    {gameType === 'truth' ? 'Selected Truth' : 'Selected Dare'}
                  </span>

                  <div className="w-full min-h-[90px] flex items-center justify-center py-2 px-1">
                    <p className="text-base md:text-lg font-bold text-white tracking-wide italic leading-snug break-words w-full">
                      "{question}"
                    </p>
                  </div>
                  
                  {/* Visual 2s countdown shrinking bar */}
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mt-6 border border-white/5">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: 2, ease: "linear" }}
                      className={`h-full ${gameType === 'truth' ? 'bg-gradient-to-r from-purple-500 to-indigo-500' : 'bg-gradient-to-r from-pink-500 to-orange-500'}`}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 font-medium">Displaying question for 2s...</p>
                </motion.div>
              )}

              {phase === 'answer' && (
                <motion.div
                  key="answer"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full flex flex-col items-center"
                >
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md mb-2 ${gameType === 'truth' ? 'bg-purple-500/10 text-purple-400' : 'bg-pink-500/10 text-pink-400'}`}>
                    {gameType === 'truth' ? 'Truth Question' : 'Dare Prompt'}
                  </span>
                  
                  <p className="text-sm font-semibold text-slate-300 italic mb-4 max-w-full break-words px-2">
                    "{question}"
                  </p>

                  <form onSubmit={handleSubmit} className="w-full flex flex-col items-center border-t border-white/5 pt-4">
                    <label className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest text-left w-full">
                      Type response below:
                    </label>
                    <input
                      type="text"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder={gameType === 'truth' ? "Write your answer here..." : "e.g. Completed! / Failed..."}
                      className="glass-input w-full px-4 py-3 rounded-2xl text-sm focus:outline-none mb-4"
                      autoFocus
                      required
                    />
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white rounded-full font-bold shadow-lg shadow-purple-500/25 flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all text-xs uppercase tracking-wider border border-white/10"
                    >
                      <Check size={14} />
                      <span>Save & Close</span>
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
