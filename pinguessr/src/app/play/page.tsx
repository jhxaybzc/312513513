'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import QuestionCard from '@/components/QuestionCard';
import ScoreReveal from '@/components/ScoreReveal';
import GameOver from '@/components/GameOver';
import AuthModal from '@/components/AuthModal';
import { useGame } from '@/hooks/useGame';
import { useTimer } from '@/hooks/useTimer';
import { useAuth } from '@/hooks/useAuth';
import { MapPin } from 'lucide-react';

// Dynamic import to avoid SSR issues with Mapbox
const MapPanel = dynamic(() => import('@/components/MapPanel'), { ssr: false });

export default function PlayPage() {
  const { user, loading: authLoading } = useAuth();
  const { elapsed, start: startTimer, stop: stopTimer, reset: resetTimer } = useTimer();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [questionVisible, setQuestionVisible] = useState(true);
  const prevPhase = useRef<string>('');

  const game = useGame({ user });

  // Start game on mount
  useEffect(() => {
    game.startGame();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Manage timer with game phase
  useEffect(() => {
    if (game.phase === 'playing') {
      if (prevPhase.current !== 'playing') {
        startTimer();
      }
    } else if (game.phase === 'revealing') {
      stopTimer();
    }
    prevPhase.current = game.phase;
  }, [game.phase, startTimer, stopTimer]);

  const handlePinDrop = (lat: number, lng: number) => {
    game.setGuessPin({ lat, lng });
  };

  const handleSubmit = () => {
    game.submitGuess(elapsed);
  };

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

  if (game.phase === 'gameover') {
    return <GameOver totalScore={game.totalScore} rounds={game.rounds} onPlayAgain={handlePlayAgain} />;
  }

  const isLoading = game.phase === 'loading' || !game.currentEvent;

  return (
    <>
      <div className="flex flex-col h-screen bg-[#0a0a0f] overflow-hidden">
        {/* Top bar */}
        <header
          className="flex-shrink-0 h-14 flex items-center justify-between px-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <MapPin size={12} className="text-white" />
            </div>
            <span
              className="font-bold text-sm"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              PinGuessr
            </span>
          </div>

          <div className="flex items-center gap-4">
            {!authLoading && !user && (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="text-xs text-slate-500 hover:text-amber-400 transition-colors"
              >
                Sign in to save scores
              </button>
            )}
            {!authLoading && user && (
              <span className="text-xs text-slate-500">{user.name || user.email.split('@')[0]}</span>
            )}
          </div>
        </header>

        {/* Game layout */}
        <div className="flex-1 flex overflow-hidden">
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
                <p className="text-sm text-slate-600">Loading event...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Question panel */}
              <div
                className="w-[40%] min-w-[280px] max-w-[420px] flex-shrink-0 overflow-hidden flex flex-col"
                style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}
              >
                <div
                  className={`flex-1 transition-opacity duration-300 ${questionVisible ? 'opacity-100' : 'opacity-0'}`}
                >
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

              {/* Map panel */}
              <div className="flex-1 overflow-hidden">
                <MapPanel
                  onPinDrop={handlePinDrop}
                  guessPin={game.guessPin}
                  answerPin={
                    game.phase === 'revealing' && game.currentEvent
                      ? { lat: game.currentEvent.lat, lng: game.currentEvent.lng }
                      : null
                  }
                  showAnswer={game.phase === 'revealing'}
                  onSubmit={handleSubmit}
                  canSubmit={!!game.guessPin && game.phase === 'playing'}
                  currentScore={game.totalScore}
                />
              </div>
            </>
          )}
        </div>

        {/* Guest banner */}
        {!authLoading && !user && (
          <div
            className="flex-shrink-0 py-2 px-4 flex items-center justify-center gap-3 text-xs"
            style={{ background: 'rgba(245,158,11,0.06)', borderTop: '1px solid rgba(245,158,11,0.12)' }}
          >
            <span className="text-slate-500">Playing as guest — scores won't be saved.</span>
            <button
              onClick={() => setAuthModalOpen(true)}
              className="text-amber-400 hover:text-amber-300 font-medium transition-colors"
            >
              Sign in to save →
            </button>
          </div>
        )}
      </div>

      {/* Score reveal overlay */}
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
