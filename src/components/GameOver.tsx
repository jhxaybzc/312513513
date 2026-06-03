'use client';

import { useEffect, useState, useRef } from 'react';
import { RoundResult } from '@/types';
import { formatDistance } from '@/lib/scoring';
import { buildShareText, shareScore } from '@/lib/utils';
import { ChevronDown, ChevronUp, Share2, RotateCcw, MapPin } from 'lucide-react';

interface GameOverProps {
  totalScore: number;
  rounds: RoundResult[];
  onPlayAgain: () => void;
}

function useCountUp(target: number, duration = 2000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    const animate = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target, duration]);

  return value;
}

export default function GameOver({ totalScore, rounds, onPlayAgain }: GameOverProps) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const animated = useCountUp(totalScore);

  const handleShare = async () => {
    await shareScore(buildShareText(totalScore));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const avg = rounds.length > 0 ? Math.round(rounds.reduce((a, r) => a + r.distanceKm, 0) / rounds.length) : 0;
  const bestRound = rounds.reduce((best, r) => (r.points > best.points ? r : best), rounds[0]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-xs text-slate-500 uppercase tracking-[0.2em] mb-3">Game Over</p>
          <div
            className="text-7xl font-black tabular-nums mb-2"
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              background: 'linear-gradient(135deg, #fbbf24, #ea580c)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {animated.toLocaleString()}
          </div>
          <p className="text-slate-500 text-sm">total points</p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Avg distance', value: `${avg.toLocaleString()} km` },
            { label: 'Rounds', value: String(rounds.length) },
            { label: 'Best round', value: bestRound ? `${bestRound.points.toLocaleString()} pts` : '—' },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-[#12121a] rounded-xl p-3.5 text-center border border-white/[0.04]"
            >
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">{s.label}</p>
              <p className="font-mono font-semibold text-slate-100">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Round breakdown */}
        <div className="bg-[#12121a] rounded-2xl border border-white/[0.04] overflow-hidden mb-6">
          <p className="px-5 py-3.5 text-xs text-slate-500 uppercase tracking-widest border-b border-white/[0.04]">
            Round Breakdown
          </p>
          {rounds.map((r, i) => (
            <div key={i} className="border-b border-white/[0.04] last:border-0">
              <button
                className="w-full px-5 py-4 flex items-center gap-3 hover:bg-white/[0.02] transition-colors text-left"
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <span className="text-xs text-slate-600 font-mono w-4">{i + 1}</span>
                <span className="flex-1 text-sm text-slate-300 truncate">{r.place}</span>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {formatDistance(r.distanceKm)}
                </span>
                <span
                  className="text-xs font-mono font-semibold tabular-nums ml-2"
                  style={{ color: '#f59e0b' }}
                >
                  +{r.points.toLocaleString()}
                </span>
                {expanded === i ? (
                  <ChevronUp size={13} className="text-slate-600 ml-1" />
                ) : (
                  <ChevronDown size={13} className="text-slate-600 ml-1" />
                )}
              </button>
              {expanded === i && (
                <div className="px-5 pb-4 pt-0">
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{r.question}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleShare}
            className="flex-1 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 border border-slate-700 text-slate-300 hover:bg-slate-800 transition-all duration-150 active:scale-[0.98]"
          >
            <Share2 size={14} />
            {copied ? 'Copied!' : 'Share Score'}
          </button>
          <button
            onClick={onPlayAgain}
            className="flex-1 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-900/30 hover:-translate-y-0.5 transition-all duration-150 active:scale-[0.98]"
          >
            <RotateCcw size={14} />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
