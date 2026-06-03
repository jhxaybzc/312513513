'use client';

import { formatTime } from '@/lib/utils';

interface TimerProps {
  elapsed: number;
}

export default function Timer({ elapsed }: TimerProps) {
  const color =
    elapsed < 60
      ? 'text-slate-300'
      : elapsed < 120
      ? 'text-amber-400'
      : 'text-rose-400';

  return (
    <span className={`font-mono text-sm tabular-nums transition-colors duration-500 ${color}`}>
      {formatTime(elapsed)}
    </span>
  );
}
