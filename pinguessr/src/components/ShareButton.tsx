'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { buildShareText, shareScore } from '@/lib/utils';

interface ShareButtonProps {
  totalScore: number;
  className?: string;
}

export default function ShareButton({ totalScore, className = '' }: ShareButtonProps) {
  const [done, setDone] = useState(false);

  const handle = async () => {
    await shareScore(buildShareText(totalScore));
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  };

  return (
    <button
      onClick={handle}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-300 text-sm hover:bg-slate-800 transition-all active:scale-[0.98] ${className}`}
    >
      {done ? <Check size={13} className="text-green-400" /> : <Share2 size={13} />}
      {done ? 'Copied!' : 'Share'}
    </button>
  );
}
