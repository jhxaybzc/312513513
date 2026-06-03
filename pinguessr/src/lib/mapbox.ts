let cachedToken: string | null = null;

export async function getMapboxToken(): Promise<string> {
  if (cachedToken) return cachedToken;

  const url = process.env.NEXT_PUBLIC_MAPBOX_TOKEN_URL;
  if (!url) throw new Error('Mapbox token URL not configured');

  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch Mapbox token');

  const { token } = await res.json();
  cachedToken = token;
  return token;
}

export function clearMapboxToken() {
  cachedToken = null;
}
