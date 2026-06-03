import { RoundResult } from '@/types';

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export const CATEGORY_META: Record<string, { color: string; icon: string; label: string }> = {
  battle: { color: '#f43f5e', icon: '⚔️', label: 'Battle' },
  disaster: { color: '#f97316', icon: '🌋', label: 'Disaster' },
  shipwreck: { color: '#06b6d4', icon: '⚓', label: 'Shipwreck' },
  landmark: { color: '#a855f7', icon: '🏛️', label: 'Landmark' },
  castle: { color: '#b45309', icon: '🏰', label: 'Castle' },
  default: { color: '#f59e0b', icon: '📍', label: 'Event' },
};

export function getCategoryMeta(category: string) {
  return CATEGORY_META[category.toLowerCase()] || CATEGORY_META.default;
}

export function buildShareText(totalScore: number): string {
  return `I scored ${totalScore.toLocaleString()} on PinGuessr! 🌍\nCan you beat me?\nhttps://pinguessr.com`;
}

export async function shareScore(text: string): Promise<void> {
  if (navigator.share) {
    await navigator.share({ text });
  } else {
    await navigator.clipboard.writeText(text);
  }
}

export const GUEST_SCORES_KEY = 'pinguessr_guest_scores';

export function saveGuestScore(round: RoundResult): void {
  const existing = getGuestScores();
  existing.push(round);
  localStorage.setItem(GUEST_SCORES_KEY, JSON.stringify(existing));
}

export function getGuestScores(): RoundResult[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(GUEST_SCORES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function clearGuestScores(): void {
  localStorage.removeItem(GUEST_SCORES_KEY);
}
