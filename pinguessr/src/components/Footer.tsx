import Link from 'next/link';
import { MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.05] py-8 px-4">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
            <MapPin size={10} className="text-white" />
          </div>
          <span className="text-sm text-slate-500">PinGuessr</span>
        </div>
        <p className="text-xs text-slate-700 text-center">
          Built with <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer" className="hover:text-slate-500 transition-colors">Wikidata</a>
          {' '}+{' '}
          <a href="https://www.mapbox.com" target="_blank" rel="noopener noreferrer" className="hover:text-slate-500 transition-colors">Mapbox</a>
        </p>
        <div className="flex items-center gap-4">
          {[
            { href: '/play', label: 'Play' },
            { href: '/daily', label: 'Daily' },
            { href: '/leaderboard', label: 'Leaderboard' },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-xs text-slate-600 hover:text-slate-400 transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
