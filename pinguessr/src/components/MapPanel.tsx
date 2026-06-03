'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Map, { Marker, Source, Layer, MapRef } from 'react-map-gl';
import { getMapboxToken } from '@/lib/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

interface MapPanelProps {
  onPinDrop: (lat: number, lng: number) => void;
  guessPin: { lat: number; lng: number } | null;
  answerPin: { lat: number; lng: number } | null;
  showAnswer: boolean;
  onSubmit: () => void;
  canSubmit: boolean;
  currentScore?: number;
}

const INITIAL_VIEW = { latitude: 20, longitude: 0, zoom: 1.2 };

export default function MapPanel({
  onPinDrop,
  guessPin,
  answerPin,
  showAnswer,
  onSubmit,
  canSubmit,
  currentScore = 0,
}: MapPanelProps) {
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState(false);
  const [shakeMap, setShakeMap] = useState(false);
  const mapRef = useRef<MapRef>(null);
  const mapStyle = process.env.NEXT_PUBLIC_MAPBOX_STYLE || 'mapbox://styles/mapbox/dark-v11';

  useEffect(() => {
    getMapboxToken()
      .then(setToken)
      .catch(() => setTokenError(true));
  }, []);

  // Auto-zoom to fit both pins when answer is shown
  useEffect(() => {
    if (showAnswer && guessPin && answerPin && mapRef.current) {
      const map = mapRef.current.getMap();
      const bounds: [[number, number], [number, number]] = [
        [Math.min(guessPin.lng, answerPin.lng) - 5, Math.min(guessPin.lat, answerPin.lat) - 5],
        [Math.max(guessPin.lng, answerPin.lng) + 5, Math.max(guessPin.lat, answerPin.lat) + 5],
      ];
      map.fitBounds(bounds, { padding: 80, duration: 1200, essential: true });
    }
  }, [showAnswer, guessPin, answerPin]);

  const handleMapClick = useCallback(
    (e: { lngLat: { lat: number; lng: number } }) => {
      if (showAnswer) return;
      onPinDrop(e.lngLat.lat, e.lngLat.lng);
    },
    [showAnswer, onPinDrop]
  );

  const handleSubmitClick = () => {
    if (!canSubmit) {
      setShakeMap(true);
      setTimeout(() => setShakeMap(false), 500);
      return;
    }
    onSubmit();
  };

  const dashedLine = guessPin && answerPin && showAnswer
    ? {
        type: 'Feature' as const,
        geometry: {
          type: 'LineString' as const,
          coordinates: [
            [guessPin.lng, guessPin.lat],
            [answerPin.lng, answerPin.lat],
          ],
        },
        properties: {},
      }
    : null;

  if (tokenError) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#0d0d14] text-slate-400 gap-4">
        <p className="text-sm">Map unavailable. Check your connection.</p>
        <button
          onClick={() => { setTokenError(false); getMapboxToken().then(setToken).catch(() => setTokenError(true)); }}
          className="text-xs px-4 py-2 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0d0d14]">
        <div className="w-5 h-5 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col h-full ${shakeMap ? 'animate-shake' : ''}`}>
      <div className="flex-1 relative">
        <Map
          ref={mapRef}
          mapboxAccessToken={token}
          initialViewState={INITIAL_VIEW}
          style={{ width: '100%', height: '100%' }}
          mapStyle={mapStyle}
          onClick={handleMapClick}
          cursor={showAnswer ? 'default' : 'crosshair'}
          attributionControl={false}
        >
          {/* Guess pin */}
          {guessPin && (
            <Marker latitude={guessPin.lat} longitude={guessPin.lng} anchor="bottom">
              <div className="pin-guess animate-pin-drop">
                <svg width="28" height="38" viewBox="0 0 28 38" fill="none">
                  <defs>
                    <radialGradient id="guessGrad" cx="40%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#fbbf24" />
                      <stop offset="100%" stopColor="#ea580c" />
                    </radialGradient>
                  </defs>
                  <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 24 14 24s14-14.667 14-24C28 6.268 21.732 0 14 0z" fill="url(#guessGrad)" />
                  <circle cx="14" cy="14" r="5" fill="rgba(255,255,255,0.4)" />
                  <ellipse cx="14" cy="35" rx="5" ry="2" fill="rgba(0,0,0,0.3)" />
                </svg>
              </div>
            </Marker>
          )}

          {/* Answer pin */}
          {answerPin && showAnswer && (
            <Marker latitude={answerPin.lat} longitude={answerPin.lng} anchor="bottom">
              <div className="animate-pin-drop">
                <svg width="28" height="38" viewBox="0 0 28 38" fill="none">
                  <defs>
                    <radialGradient id="answerGrad" cx="40%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#86efac" />
                      <stop offset="100%" stopColor="#16a34a" />
                    </radialGradient>
                  </defs>
                  <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 24 14 24s14-14.667 14-24C28 6.268 21.732 0 14 0z" fill="url(#answerGrad)" />
                  <circle cx="14" cy="14" r="5" fill="rgba(255,255,255,0.4)" />
                  <ellipse cx="14" cy="35" rx="5" ry="2" fill="rgba(0,0,0,0.3)" />
                </svg>
              </div>
            </Marker>
          )}

          {/* Dashed line */}
          {dashedLine && (
            <Source id="line" type="geojson" data={dashedLine}>
              <Layer
                id="line-layer"
                type="line"
                paint={{
                  'line-color': '#f59e0b',
                  'line-width': 2,
                  'line-dasharray': [4, 3],
                  'line-opacity': 0.7,
                }}
              />
            </Source>
          )}
        </Map>

        {/* No pin hint overlay */}
        {!guessPin && !showAnswer && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 text-xs text-slate-400">
              Click anywhere to drop your pin
            </div>
          </div>
        )}

        {/* Score display */}
        <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-0.5">Score</p>
          <p className="font-mono text-sm font-semibold text-amber-400">{currentScore.toLocaleString()}</p>
        </div>
      </div>

      {/* Submit button */}
      <div className="p-4 bg-[#0d0d14] border-t border-white/[0.05]">
        <button
          onClick={handleSubmitClick}
          disabled={!canSubmit}
          className={`w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-150 ${
            canSubmit
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-900/30 hover:-translate-y-0.5 hover:shadow-amber-900/50 active:scale-[0.98]'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {canSubmit ? 'Submit Guess' : 'Drop a pin to guess'}
        </button>
      </div>
    </div>
  );
}
