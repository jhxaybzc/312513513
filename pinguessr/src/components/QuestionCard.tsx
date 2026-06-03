'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import Timer from './Timer';
import { getCategoryMeta } from '@/lib/utils';

interface QuestionCardProps {
  category: string;
  question: string;
  hint: string;
  roundNumber: number;
  totalRounds: number;
  timeElapsed: number;
  onHintToggle: (used: boolean) => void;
  hintUsed: boolean;
}

export default function QuestionCard({
  category,
  question,
  hint,
  roundNumber,
  totalRounds,
  timeElapsed,
  onHintToggle,
  hintUsed,
}: QuestionCardProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const meta = getCategoryMeta(category);

  const toggleHint = () => {
    const next = !hintOpen;
    setHintOpen(next);
    if (next && !hintUsed) {
      onHintToggle(true);
    }
  };

  return (
    <div
      className="flex flex-col h-full p-6 overflow-y-auto"
      style={{
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between mb-5">
        <CategoryBadge category={category} />
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <Timer elapsed={timeElapsed} />
          <span className="text-slate-600">·</span>
          <span className="text-slate-400 font-medium">
            Round <span className="text-slate-200">{roundNumber}</span> / {totalRounds}
          </span>
        </div>
      </div>

      {/* Question */}
      <div
        className="flex-1 mb-6"
        style={{
          borderLeft: `3px solid ${meta.color}40`,
          paddingLeft: '1rem',
        }}
      >
        <p className="text-lg leading-relaxed text-slate-100 font-light tracking-[0.01em]">
          {question}
        </p>
      </div>

      {/* Hint */}
      <div>
        <button
          onClick={toggleHint}
          className="flex items-center gap-2 text-xs text-slate-500 hover:text-amber-400 transition-colors duration-200 group mb-2"
        >
          <span className="w-4 h-4 rounded-full border border-slate-600 group-hover:border-amber-500/50 flex items-center justify-center text-[10px] transition-colors">?</span>
          <span>{hintOpen ? 'Hide hint' : 'Need a hint?'}</span>
          {hintUsed && <span className="text-rose-500/70 text-[10px]">−500 pts</span>}
          <ChevronDown
            size={12}
            className={`transition-transform duration-200 ${hintOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <div
          className={`overflow-hidden transition-all duration-300 ${
            hintOpen ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="bg-slate-900/60 rounded-lg p-3.5 border border-amber-900/20">
            <p className="text-sm text-slate-300 leading-relaxed">{hint}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
