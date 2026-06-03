'use client';

import { useEffect, useState } from 'react';
import { databases, DATABASE_ID, SCORES_ID, Query } from '@/lib/appwrite';
import { useAuth } from '@/hooks/useAuth';
import LeaderboardTable from '@/components/LeaderboardTable';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';
import { LeaderboardPeriod } from '@/types';
import { Models } from 'appwrite';

interface LeaderboardRow {
  rank: number;
  username: string;
  userId: string;
  totalScore: number;
  roundsPlayed: number;
}

async function fetchUsernameMap(userIds: string[]): Promise<Record<string, string>> {
  // Appwrite doesn't expose user list to frontend — use userId as display fallback
  // In production, store username in scores collection or use a users collection
  return Object.fromEntries(userIds.map((id) => [id, `Player_${id.slice(-4)}`]));
}

export default function LeaderboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [period, setPeriod] = useState<LeaderboardPeriod>('all');
  const [tab, setTab] = useState<'global' | 'stats'>('global');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);

  // Personal stats
  const [myStats, setMyStats] = useState<{
    gamesPlayed: number;
    avgScore: number;
    bestScore: number;
    totalScore: number;
    avgDistance: number;
  } | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const queries = [Query.orderDesc('points'), Query.limit(100)];

        if (period === 'today') {
          const start = new Date();
          start.setHours(0, 0, 0, 0);
          queries.push(Query.greaterThanEqual('createdAt', start.toISOString()));
        } else if (period === 'week') {
          const start = new Date();
          start.setDate(start.getDate() - 7);
          queries.push(Query.greaterThanEqual('createdAt', start.toISOString()));
        }

        const result = await databases.listDocuments(DATABASE_ID, SCORES_ID, queries);
        const docs = result.documents as unknown as Array<{
          userId: string;
          points: number;
          distanceKm: number;
        }>;

        // Aggregate by user
        const byUser: Record<string, { totalScore: number; rounds: number }> = {};
        for (const d of docs) {
          if (!byUser[d.userId]) byUser[d.userId] = { totalScore: 0, rounds: 0 };
          byUser[d.userId].totalScore += d.points;
          byUser[d.userId].rounds += 1;
        }

        const sorted = Object.entries(byUser)
          .sort(([, a], [, b]) => b.totalScore - a.totalScore)
          .slice(0, 50);

        const usernameMap = await fetchUsernameMap(sorted.map(([id]) => id));

        setRows(
          sorted.map(([userId, data], i) => ({
            rank: i + 1,
            username: usernameMap[userId] || `Player_${userId.slice(-4)}`,
            userId,
            totalScore: data.totalScore,
            roundsPlayed: data.rounds,
          }))
        );
      } catch (e) {
        console.error('Leaderboard fetch failed', e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [period]);

  useEffect(() => {
    if (!user) { setMyStats(null); return; }
    const load = async () => {
      try {
        const result = await databases.listDocuments(DATABASE_ID, SCORES_ID, [
          Query.equal('userId', user.$id),
          Query.limit(200),
        ]);
        const docs = result.documents as unknown as Array<{ points: number; distanceKm: number }>;
        if (docs.length === 0) { setMyStats(null); return; }
        const totalScore = docs.reduce((a, d) => a + d.points, 0);
        const avgScore = Math.round(totalScore / docs.length);
        const bestScore = Math.max(...docs.map((d) => d.points));
        const avgDistance = Math.round(docs.reduce((a, d) => a + d.distanceKm, 0) / docs.length);
        setMyStats({ gamesPlayed: docs.length, avgScore, bestScore, totalScore, avgDistance });
      } catch {}
    };
    load();
  }, [user]);

  const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'all', label: 'All Time' },
  ];

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-14">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="mb-8">
            <p className="text-xs text-slate-600 uppercase tracking-[0.2em] mb-2">Rankings</p>
            <h1 className="text-3xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Leaderboard
            </h1>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-[#12121a] rounded-xl p-1 border border-white/[0.04] w-fit">
            {(['global', 'stats'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 capitalize ${
                  tab === t ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {t === 'global' ? 'Global' : 'Your Stats'}
              </button>
            ))}
          </div>

          {tab === 'global' ? (
            <>
              {/* Period filter */}
              <div className="flex gap-2 mb-5">
                {PERIODS.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setPeriod(value)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-150 ${
                      period === value
                        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                        : 'text-slate-500 border border-transparent hover:text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="flex justify-center py-16">
                  <div className="w-6 h-6 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
                </div>
              ) : (
                <LeaderboardTable rows={rows} currentUserId={user?.$id} />
              )}
            </>
          ) : (
            <div>
              {!user ? (
                <div className="rounded-2xl p-10 text-center bg-[#12121a] border border-white/[0.04]">
                  <p className="text-slate-400 mb-1">Sign in to see your stats</p>
                  <p className="text-sm text-slate-600 mb-5">Your scores are saved when you play logged in.</p>
                  <button
                    onClick={() => setAuthOpen(true)}
                    className="px-6 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:-translate-y-0.5 active:scale-[0.98] transition-all"
                  >
                    Sign In
                  </button>
                </div>
              ) : !myStats ? (
                <div className="rounded-2xl p-10 text-center bg-[#12121a] border border-white/[0.04]">
                  <p className="text-slate-500 text-sm">No stats yet — play a round to see them here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Total Score', value: myStats.totalScore.toLocaleString() },
                    { label: 'Games Played', value: String(myStats.gamesPlayed) },
                    { label: 'Avg Score / Round', value: myStats.avgScore.toLocaleString() },
                    { label: 'Best Round', value: `${myStats.bestScore.toLocaleString()} pts` },
                    { label: 'Avg Distance', value: `${myStats.avgDistance.toLocaleString()} km` },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="bg-[#12121a] rounded-xl p-5 border border-white/[0.04]"
                    >
                      <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">{s.label}</p>
                      <p className="font-mono text-xl font-semibold text-slate-100">{s.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}
