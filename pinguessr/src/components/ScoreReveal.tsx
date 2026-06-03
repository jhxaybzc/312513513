'use client';

import { useEffect, useState, useRef } from 'react';
import { formatDistance, getScoreLabel } from '@/lib/scoring';
import { MapPin, ChevronRight, Trophy } from 'lucide-react';

interface ScoreRevealProps {
  distanceKm: number;
  points: number;
  maxPoints: number;
  actualPlace: string;
  onNextRound: () => void;
  isLastRound: boolean;
}

function useCountUp(target: number, duration = 1500, delay = 0) {
  const [value, setValue] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    let startTime: number | null = null;
    const timeout = setTimeout(() => {
      const animate = (ts: number) => {
        if (!startTime) startTime = ts;
        const progress = Math.min((ts - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(target * eased));
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(animate);
        }
      };
      frameRef.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeout);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration, delay]);

  return value;
}

export default function ScoreReveal({
  distanceKm,
  points,
  maxPoints,
  actualPlace,
  onNextRound,
  isLastRound,
}: ScoreRevealProps) {
  const [visible, setVisible] = useState(false);
  const [pulseCta, setPulseCta] = useState(false);
  const animatedDist = useCountUp(Math.round(distanceKm), 1500, 0);
  const animatedPoints = useCountUp(points, 1500, 200);
  const { label, tone } = getScoreLabel(distanceKm);
  const isPerfect = tone === 'perfect';

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    const t = setTimeout(() => setPulseCta(true), 2000);
    return () => clearTimeout(t);
  }, []);

  const toneColors: Record<string, string> = {
    perfect: '#22c55e',
    great: '#86efac',
    ok: '#f59e0b',
    bad: '#f43f5e',
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}
    >
      {/* Confetti for high scores */}
      {isPerfect && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10px`,
                width: `${6 + Math.random() * 6}px`,
                height: `${6 + Math.random() * 6}px`,
                backgroundColor: ['#f59e0b', '#ea580c', '#22c55e', '#06b6d4', '#a855f7'][i % 5],
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${1 + Math.random()}s`,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              }}
            />
          ))}
        </div>
      )}

      <div
        className={`relative w-full max-w-md mx-4 rounded-2xl p-7 transition-all duration-300 ${
          visible ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
        }`}
        style={{
          background: 'rgba(18, 18, 26, 0.92)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        {/* Label */}
        <div className="text-center mb-6">
          <p
            className="text-3xl font-bold mb-1.5"
            style={{
              color: toneColors[tone] || '#f59e0b',
              fontFamily: "'Playfair Display', serif",
            }}
          >
            {label}
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
            <MapPin size={13} />
            <span>{actualPlace}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-slate-900/60 rounded-xl p-4 text-center border border-white/[0.04]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Distance</p>
            <p className="font-mono text-2xl font-bold text-slate-100 tabular-nums">
              {distanceKm < 1 ? '<1' : animatedDist.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">km away</p>
          </div>
          <div className="bg-slate-900/60 rounded-xl p-4 text-center border border-white/[0.04]">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1.5">Points</p>
            <p
              className="font-mono text-2xl font-bold tabular-nums"
              style={{ color: '#f59e0b' }}
            >
              +{animatedPoints.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">of {maxPoints.toLocaleString()}</p>
          </div>
        </div>

        {/* Points bar */}
        <div className="mb-6">
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 delay-300"
              style={{
                width: `${(points / maxPoints) * 100}%`,
                background: 'linear-gradient(90deg, #f59e0b, #ea580c)',
              }}
            />
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={onNextRound}
          className={`w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:-translate-y-0.5 active:scale-[0.98] shadow-lg shadow-amber-900/30 ${
            pulseCta ? 'animate-pulse-subtle' : ''
          }`}
        >
          {isLastRound ? (
            <>
              <Trophy size={15} />
              See Final Results
            </>
          ) : (
            <>
              Next Round
              <ChevronRight size={15} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
