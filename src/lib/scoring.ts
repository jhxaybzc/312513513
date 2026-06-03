export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calculatePoints(
  distanceKm: number,
  timeSeconds: number,
  hintUsed: boolean
): number {
  const maxPoints = 5000;
  const distancePenalty = Math.min(distanceKm * 2, 4500);
  const timePenalty = Math.min(timeSeconds * 0.5, 300);
  const hintPenalty = hintUsed ? 500 : 0;
  return Math.max(0, Math.round(maxPoints - distancePenalty - timePenalty - hintPenalty));
}

export function formatDistance(km: number): string {
  if (km < 1) return 'Less than 1 km';
  return `${Math.round(km).toLocaleString()} km`;
}

export function getScoreLabel(distanceKm: number): { label: string; tone: 'perfect' | 'great' | 'ok' | 'bad' } {
  if (distanceKm < 1) return { label: 'PERFECT!', tone: 'perfect' };
  if (distanceKm < 50) return { label: 'INCREDIBLE!', tone: 'perfect' };
  if (distanceKm < 200) return { label: 'So close!', tone: 'great' };
  if (distanceKm < 1000) return { label: 'Not bad.', tone: 'ok' };
  if (distanceKm < 5000) return { label: 'Keep guessing.', tone: 'bad' };
  return { label: 'Not even close...', tone: 'bad' };
}
