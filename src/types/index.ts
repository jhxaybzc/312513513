export interface GameEvent {
  $id: string;
  category: string;
  question: string;
  hint: string;
  lat: number;
  lng: number;
  place: string;
  difficulty: string;
  date?: string;
  wikidataId: string;
}

export interface ScoreData {
  userId: string;
  eventId: string;
  distanceKm: number;
  points: number;
  timeSeconds: number;
  createdAt: string;
}

export interface DailyChallenge {
  $id: string;
  date: string;
  eventIds: string[];
}

export interface RoundResult {
  question: string;
  place: string;
  distanceKm: number;
  points: number;
  timeSeconds: number;
  eventId: string;
  hintUsed: boolean;
}

export interface LeaderboardEntry {
  userId: string;
  username?: string;
  totalScore: number;
  roundsPlayed: number;
  createdAt: string;
}

export interface UserProfile {
  $id: string;
  name: string;
  email: string;
}

export type GamePhase = 'loading' | 'playing' | 'revealing' | 'gameover';
export type LeaderboardPeriod = 'today' | 'week' | 'all';
export type CategoryColor = 'battle' | 'disaster' | 'shipwreck' | 'landmark' | 'castle';
