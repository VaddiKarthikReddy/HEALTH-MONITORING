import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit2, Check, X, Users, Sparkles } from 'lucide-react';

interface ParticipantManagerProps {
  participants: string[];
  onAddParticipants: (names: string[]) => void;
  onRemoveParticipant: (index: number) => void;
  onUpdateParticipant: (index: number, newName: string) => void;
  onClearParticipants: () => void;
  isSpinning: boolean;
}

export const ParticipantManager: React.FC<ParticipantManagerProps> = ({
  participants,
  onAddParticipants,
  onRemoveParticipant,
  onUpdateParticipant,
  onClearParticipants,
  isSpinning,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSpinning || !inputValue.trim()) return;

    // Split by commas, trim whitespaces, filter out empty strings
    const names = inputValue
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name.length > 0);

    if (names.length > 0) {
      onAddParticipants(names);
      setInputValue('');
    }
  };

  const startEditing = (index: number, name: string) => {
    if (isSpinning) return;
    setEditingIndex(index);
    setEditingValue(name);
  };

  const saveEdit = (index: number) => {
    if (!editingValue.trim()) return;
    onUpdateParticipant(index, editingValue.trim());
    setEditingIndex(null);
  };

  const cancelEditing = () => {
    setEditingIndex(null);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 flex flex-col h-[520px] shadow-xl w-full">
      {/* Title & Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5 dark:border-white/5 light:border-black/5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
            <Users size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-wide">Participants</h2>
            <p className="text-xs text-slate-400">Add names individually or comma-separated</p>
          </div>
        </div>
        
        {/* Count Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-bold border border-purple-500/20">
          <Sparkles size={12} />
          <span>{participants.length}</span>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleAdd} className="flex gap-2 mb-4">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isSpinning}
          placeholder="e.g. Alice, Bob, Charlie"
          className="glass-input flex-1 px-4 py-3 rounded-2xl text-sm placeholder:text-slate-500 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isSpinning || !inputValue.trim()}
          className="p-3 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center cursor-pointer"
        >
          <Plus size={20} />
        </button>
      </form>

      {/* Participants Scrollable List */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2">
        {participants.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2 border-2 border-dashed border-white/5 rounded-2xl p-4">
            <Users size={32} className="opacity-30" />
            <p className="text-sm text-center">List is empty.<br />Add names to populate the wheel!</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {participants.map((name, idx) => (
              <motion.div
                key={`${name}-${idx}`}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="group flex items-center justify-between p-3 rounded-2xl bg-white/3 border border-white/5 hover:border-purple-500/30 hover:bg-purple-500/5 transition-all duration-200"
              >
                {editingIndex === idx ? (
                  <div className="flex items-center gap-2 flex-1 mr-2">
                    <input
                      type="text"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      className="glass-input flex-1 px-3 py-1.5 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(idx);
                        if (e.key === 'Escape') cancelEditing();
                      }}
                    />
                    <button
                      onClick={() => saveEdit(idx)}
                      className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="p-1.5 bg-rose-600/30 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm font-medium truncate max-w-[180px]">{name}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => startEditing(idx, name)}
                        disabled={isSpinning}
                        className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-purple-400 transition-colors disabled:opacity-50 cursor-pointer"
                        title="Edit Name"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => onRemoveParticipant(idx)}
                        disabled={isSpinning}
                        className="p-1.5 hover:bg-rose-500/10 rounded-lg text-slate-400 hover:text-rose-400 transition-colors disabled:opacity-50 cursor-pointer"
                        title="Delete Participant"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Footer / Actions */}
      {participants.length > 0 && (
        <div className="pt-4 border-t border-white/5 flex justify-end">
          <button
            onClick={onClearParticipants}
            disabled={isSpinning}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-600/20 border border-rose-500/10 hover:border-rose-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Clear All</span>
          </button>
        </div>
      )}
    </div>
  );
};
