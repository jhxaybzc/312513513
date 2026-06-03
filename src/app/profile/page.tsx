'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';
import { useAuth } from '@/hooks/useAuth';
import { databases, DATABASE_ID, SCORES_ID, Query } from '@/lib/appwrite';
import { formatDistance } from '@/lib/scoring';
import { User, LogOut, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface ScoreDoc {
  $id: string;
  eventId: string;
  distanceKm: number;
  points: number;
  timeSeconds: number;
  createdAt: string;
}

export default function ProfilePage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [scores, setScores] = useState<ScoreDoc[]>([]);
  const [scoresLoading, setScoresLoading] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) setAuthOpen(true);
  }, [loading, user]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setScoresLoading(true);
      try {
        const result = await databases.listDocuments(DATABASE_ID, SCORES_ID, [
          Query.equal('userId', user.$id),
          Query.orderDesc('createdAt'),
          Query.limit(50),
        ]);
        setScores(result.documents as unknown as ScoreDoc[]);
      } catch {}
      setScoresLoading(false);
    };
    load();
  }, [user]);

  const totalScore = scores.reduce((a, s) => a + s.points, 0);
  const avgScore = scores.length > 0 ? Math.round(totalScore / scores.length) : 0;
  const bestScore = scores.length > 0 ? Math.max(...scores.map((s) => s.points)) : 0;
  const avgDist = scores.length > 0 ? Math.round(scores.reduce((a, s) => a + s.distanceKm, 0) / scores.length) : 0;

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-14">
        <div className="max-w-2xl mx-auto px-4 py-12">
          {!user ? (
            <div className="text-center py-16">
              <p className="text-slate-400 mb-4">Sign in to view your profile.</p>
              <button
                onClick={() => setAuthOpen(true)}
                className="px-6 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:-translate-y-0.5 transition-all"
              >
                Sign In
              </button>
            </div>
          ) : (
            <>
              {/* Profile header */}
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold"
                    style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}
                  >
                    {(user.name || user.email)[0].toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {user.name || 'Unnamed Player'}
                    </h1>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] transition-all"
                >
                  <LogOut size={13} />
                  Sign out
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                {[
                  { label: 'Total Score', value: totalScore.toLocaleString() },
                  { label: 'Rounds Played', value: String(scores.length) },
                  { label: 'Best Round', value: `${bestScore.toLocaleString()} pts` },
                  { label: 'Avg Distance', value: `${avgDist.toLocaleString()} km` },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="bg-[#12121a] rounded-xl p-4 border border-white/[0.04]"
                  >
                    <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-1.5">{s.label}</p>
                    <p className="font-mono font-semibold text-slate-100">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Recent scores */}
              <div>
                <p className="text-xs text-slate-600 uppercase tracking-widest mb-4">Recent Games</p>
                {scoresLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="w-5 h-5 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
                  </div>
                ) : scores.length === 0 ? (
                  <div className="rounded-xl bg-[#12121a] border border-white/[0.04] p-8 text-center">
                    <p className="text-slate-500 text-sm">No games yet — start playing to see your history here.</p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#12121a] border border-white/[0.04] overflow-hidden">
                    {scores.slice(0, 20).map((score) => {
                      const date = new Date(score.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric',
                      });
                      return (
                        <div
                          key={score.$id}
                          className="border-b border-white/[0.03] last:border-0"
                        >
                          <div className="px-5 py-3.5 flex items-center gap-4">
                            <span className="text-xs text-slate-600 w-14 flex-shrink-0">{date}</span>
                            <span className="flex-1 text-sm text-slate-400 font-mono text-xs truncate">
                              {score.eventId}
                            </span>
                            <span className="text-xs text-slate-500 tabular-nums">
                              {formatDistance(score.distanceKm)}
                            </span>
                            <span className="text-sm font-mono font-semibold tabular-nums" style={{ color: '#f59e0b' }}>
                              +{score.points.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}
