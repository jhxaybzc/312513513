'use client';

interface LeaderboardRow {
  rank: number;
  username: string;
  totalScore: number;
  roundsPlayed: number;
  avgDistance?: number;
}

interface LeaderboardTableProps {
  rows: LeaderboardRow[];
  currentUserId?: string;
}

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

export default function LeaderboardTable({ rows, currentUserId }: LeaderboardTableProps) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-600">
        <div className="text-4xl mb-4">📍</div>
        <p className="text-sm">No one on the leaderboard yet.</p>
        <p className="text-xs mt-1 text-slate-700">Be the first to play and claim the top spot.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.05]">
      {/* Header */}
      <div className="grid grid-cols-[2.5rem_1fr_auto_auto] gap-4 px-5 py-3 bg-slate-900/40 border-b border-white/[0.04]">
        <span className="text-[10px] text-slate-600 uppercase tracking-widest">#</span>
        <span className="text-[10px] text-slate-600 uppercase tracking-widest">Player</span>
        <span className="text-[10px] text-slate-600 uppercase tracking-widest text-right">Score</span>
        <span className="text-[10px] text-slate-600 uppercase tracking-widest text-right">Rounds</span>
      </div>

      {rows.map((row) => (
        <div
          key={row.rank}
          className={`grid grid-cols-[2.5rem_1fr_auto_auto] gap-4 px-5 py-4 border-b border-white/[0.03] last:border-0 transition-colors ${
            row.rank <= 3 ? 'bg-amber-500/[0.03]' : 'hover:bg-white/[0.02]'
          }`}
        >
          <div className="flex items-center">
            {MEDALS[row.rank] ? (
              <span className="text-base">{MEDALS[row.rank]}</span>
            ) : (
              <span className="text-sm text-slate-600 font-mono tabular-nums">{row.rank}</span>
            )}
          </div>
          <div className="flex items-center">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold mr-2.5 flex-shrink-0"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}
            >
              {(row.username || '?')[0].toUpperCase()}
            </div>
            <span className="text-sm text-slate-200 font-medium">{row.username || 'Anonymous'}</span>
          </div>
          <span className="text-sm font-mono font-semibold text-amber-400 tabular-nums text-right self-center">
            {row.totalScore.toLocaleString()}
          </span>
          <span className="text-sm text-slate-500 font-mono tabular-nums text-right self-center">
            {row.roundsPlayed}
          </span>
        </div>
      ))}
    </div>
  );
}
