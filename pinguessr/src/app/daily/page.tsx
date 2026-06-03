'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import QuestionCard from '@/components/QuestionCard';
import ScoreReveal from '@/components/ScoreReveal';
import GameOver from '@/components/GameOver';
import AuthModal from '@/components/AuthModal';
import { useGame } from '@/hooks/useGame';
import { useTimer } from '@/hooks/useTimer';
import { useAuth } from '@/hooks/useAuth';
import { databases, DATABASE_ID, CHALLENGES_ID, Query } from '@/lib/appwrite';
import { MapPin, Calendar } from 'lucide-react';

const MapPanel = dynamic(() => import('@/components/MapPanel'), { ssr: false });

async function getTodayChallenge(): Promise<string[] | null> {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  try {
    const result = await databases.listDocuments(DATABASE_ID, CHALLENGES_ID, [
      Query.equal('date', today),
      Query.limit(1),
    ]);
    if (result.documents.length === 0) return null;
    const doc = result.documents[0] as unknown as { eventIds: string[] };
    return doc.eventIds;
  } catch {
    return null;
  }
}

export default function DailyPage() {
  const { user, loading: authLoading } = useAuth();
  const { elapsed, start: startTimer, stop: stopTimer, reset: resetTimer } = useTimer();
  const [challengeEventIds, setChallengeEventIds] = useState<string[] | undefined>(undefined);
  const [challengeLoading, setChallengeLoading] = useState(true);
  const [noChallenge, setNoChallenge] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [questionVisible, setQuestionVisible] = useState(true);

  const game = useGame({ user, forcedEventIds: challengeEventIds });

  useEffect(() => {
    const load = async () => {
      const ids = await getTodayChallenge();
      if (!ids) {
        setNoChallenge(true);
      } else {
        setChallengeEventIds(ids);
      }
      setChallengeLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (!challengeLoading && !noChallenge && challengeEventIds) {
      game.startGame();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challengeLoading, noChallenge, challengeEventIds]);

  useEffect(() => {
    if (game.phase === 'playing') startTimer();
    else if (game.phase === 'revealing') stopTimer();
  }, [game.phase, startTimer, stopTimer]);

  const handleNextRound = async () => {
    setQuestionVisible(false);
    resetTimer();
    await game.nextRound();
    setTimeout(() => setQuestionVisible(true), 50);
  };

  const handlePlayAgain = () => {
    resetTimer();
    game.startGame();
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  if (game.phase === 'gameover') {
    return <GameOver totalScore={game.totalScore} rounds={game.rounds} onPlayAgain={handlePlayAgain} />;
  }

  return (
    <>
      <div className="flex flex-col h-screen bg-[#0a0a0f] overflow-hidden">
        <header
          className="flex-shrink-0 h-14 flex items-center justify-between px-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <MapPin size={12} className="text-white" />
            </div>
            <span className="font-bold text-sm" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              PinGuessr
            </span>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 border-l border-white/10 pl-3 ml-1">
              <Calendar size={11} />
              <span>Daily Challenge</span>
              <span className="text-slate-700">·</span>
              <span>{today}</span>
            </div>
          </div>

          {!authLoading && !user && (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="text-xs text-slate-500 hover:text-amber-400 transition-colors"
            >
              Sign in to save scores
            </button>
          )}
        </header>

        {challengeLoading || game.phase === 'loading' ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
              <p className="text-sm text-slate-600">Loading today's challenge...</p>
            </div>
          </div>
        ) : noChallenge ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-sm px-4">
              <p className="text-2xl mb-3">📍</p>
              <p className="text-slate-300 font-medium mb-2">No challenge today</p>
              <p className="text-sm text-slate-600">Today's challenge hasn't been set up yet. Check back later or play a random game.</p>
              <a
                href="/play"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:-translate-y-0.5 transition-all"
              >
                Play Random →
              </a>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden">
            <div
              className="w-[40%] min-w-[280px] max-w-[420px] flex-shrink-0 flex flex-col"
              style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}
            >
              <div className={`flex-1 transition-opacity duration-300 ${questionVisible ? 'opacity-100' : 'opacity-0'}`}>
                {game.currentEvent && (
                  <QuestionCard
                    category={game.currentEvent.category}
                    question={game.currentEvent.question}
                    hint={game.currentEvent.hint}
                    roundNumber={game.currentRound}
                    totalRounds={game.totalRounds}
                    timeElapsed={elapsed}
                    onHintToggle={game.setHintUsed}
                    hintUsed={game.hintUsed}
                  />
                )}
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <MapPanel
                onPinDrop={(lat, lng) => game.setGuessPin({ lat, lng })}
                guessPin={game.guessPin}
                answerPin={
                  game.phase === 'revealing' && game.currentEvent
                    ? { lat: game.currentEvent.lat, lng: game.currentEvent.lng }
                    : null
                }
                showAnswer={game.phase === 'revealing'}
                onSubmit={() => game.submitGuess(elapsed)}
                canSubmit={!!game.guessPin && game.phase === 'playing'}
                currentScore={game.totalScore}
              />
            </div>
          </div>
        )}

        {!authLoading && !user && !noChallenge && (
          <div
            className="flex-shrink-0 py-2 px-4 flex items-center justify-center gap-3 text-xs"
            style={{ background: 'rgba(245,158,11,0.06)', borderTop: '1px solid rgba(245,158,11,0.12)' }}
          >
            <span className="text-slate-500">Sign in to appear on the daily leaderboard.</span>
            <button onClick={() => setAuthModalOpen(true)} className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
              Sign in →
            </button>
          </div>
        )}
      </div>

      {game.phase === 'revealing' && game.lastResult && game.currentEvent && (
        <ScoreReveal
          distanceKm={game.lastResult.distanceKm}
          points={game.lastResult.points}
          maxPoints={5000}
          actualPlace={game.currentEvent.place}
          onNextRound={handleNextRound}
          isLastRound={game.currentRound >= game.totalRounds}
        />
      )}

      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
    </>
  );
}
