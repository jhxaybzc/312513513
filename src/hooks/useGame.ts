'use client';

import { useState, useCallback } from 'react';
import { databases, DATABASE_ID, EVENTS_ID, SCORES_ID, ID, Query } from '@/lib/appwrite';
import { calculateDistance, calculatePoints } from '@/lib/scoring';
import { saveGuestScore } from '@/lib/utils';
import { GameEvent, RoundResult, GamePhase } from '@/types';
import { Models } from 'appwrite';

const TOTAL_ROUNDS = 5;

interface UseGameOptions {
  user: Models.User<Models.Preferences> | null;
  forcedEventIds?: string[];
}

export function useGame({ user, forcedEventIds }: UseGameOptions) {
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [currentRound, setCurrentRound] = useState(0);
  const [currentEvent, setCurrentEvent] = useState<GameEvent | null>(null);
  const [rounds, setRounds] = useState<RoundResult[]>([]);
  const [guessPin, setGuessPin] = useState<{ lat: number; lng: number } | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [eventIdCache, setEventIdCache] = useState<string[]>([]);
  const [usedEventIds, setUsedEventIds] = useState<string[]>([]);

  const fetchRandomEvent = useCallback(async (excludeIds: string[]): Promise<GameEvent> => {
    // If forced IDs given (daily challenge), use those
    if (forcedEventIds && forcedEventIds.length > 0) {
      const idx = excludeIds.length;
      const id = forcedEventIds[idx];
      const doc = await databases.getDocument(DATABASE_ID, EVENTS_ID, id);
      return doc as unknown as GameEvent;
    }

    // Get total count (cache it)
    const countResult = await databases.listDocuments(DATABASE_ID, EVENTS_ID, [Query.limit(1)]);
    const total = countResult.total;
    
    // Try up to 5 times to get a non-used event
    for (let attempt = 0; attempt < 5; attempt++) {
      const randomOffset = Math.floor(Math.random() * total);
      const result = await databases.listDocuments(DATABASE_ID, EVENTS_ID, [
        Query.limit(1),
        Query.offset(randomOffset),
      ]);
      const event = result.documents[0] as unknown as GameEvent;
      if (!excludeIds.includes(event.$id)) {
        return event;
      }
    }
    
    // Fallback: just get first available
    const result = await databases.listDocuments(DATABASE_ID, EVENTS_ID, [Query.limit(1)]);
    return result.documents[0] as unknown as GameEvent;
  }, [forcedEventIds]);

  const startGame = useCallback(async () => {
    setPhase('loading');
    setRounds([]);
    setCurrentRound(1);
    setUsedEventIds([]);
    setGuessPin(null);
    setHintUsed(false);

    const event = await fetchRandomEvent([]);
    setCurrentEvent(event);
    setUsedEventIds([event.$id]);
    setPhase('playing');
  }, [fetchRandomEvent]);

  const submitGuess = useCallback(async (elapsed: number) => {
    if (!guessPin || !currentEvent) return;

    const distanceKm = calculateDistance(guessPin.lat, guessPin.lng, currentEvent.lat, currentEvent.lng);
    const points = calculatePoints(distanceKm, elapsed, hintUsed);

    const result: RoundResult = {
      question: currentEvent.question,
      place: currentEvent.place,
      distanceKm,
      points,
      timeSeconds: elapsed,
      eventId: currentEvent.$id,
      hintUsed,
    };

    setLastResult(result);
    setRounds((prev) => [...prev, result]);
    setPhase('revealing');

    // Save score
    if (user) {
      try {
        await databases.createDocument(DATABASE_ID, SCORES_ID, ID.unique(), {
          userId: user.$id,
          eventId: currentEvent.$id,
          distanceKm: Math.round(distanceKm),
          points,
          timeSeconds: elapsed,
          createdAt: new Date().toISOString(),
        });
      } catch (e) {
        console.error('Failed to save score', e);
      }
    } else {
      saveGuestScore(result);
    }
  }, [guessPin, currentEvent, hintUsed, user]);

  const nextRound = useCallback(async () => {
    if (currentRound >= TOTAL_ROUNDS) {
      setPhase('gameover');
      return;
    }

    setPhase('loading');
    setGuessPin(null);
    setHintUsed(false);

    const nextNum = currentRound + 1;
    setCurrentRound(nextNum);

    const event = await fetchRandomEvent(usedEventIds);
    setCurrentEvent(event);
    setUsedEventIds((prev) => [...prev, event.$id]);
    setPhase('playing');
  }, [currentRound, usedEventIds, fetchRandomEvent]);

  const totalScore = rounds.reduce((acc, r) => acc + r.points, 0);

  return {
    phase,
    currentRound,
    totalRounds: TOTAL_ROUNDS,
    currentEvent,
    rounds,
    guessPin,
    hintUsed,
    lastResult,
    totalScore,
    setGuessPin,
    setHintUsed,
    startGame,
    submitGuess,
    nextRound,
  };
}
