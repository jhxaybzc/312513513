'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { MapPin, LogOut, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import AuthModal from './AuthModal';

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  const links = [
    { href: '/play', label: 'Play' },
    { href: '/daily', label: 'Daily' },
    { href: '/leaderboard', label: 'Leaderboard' },
  ];

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-40 h-14"
        style={{
          background: 'rgba(10, 10, 15, 0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div className="h-full max-w-7xl mx-auto px-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-900/30">
              <MapPin size={14} className="text-white" />
            </div>
            <span
              className="font-bold text-base tracking-tight"
              style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#f0f0f5' }}
            >
              PinGuessr
            </span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-3.5 py-1.5 rounded-lg text-sm transition-all duration-150 ${
                  pathname === href
                    ? 'bg-amber-500/10 text-amber-400 font-medium'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Auth */}
          <div className="flex items-center gap-2">
            {loading ? (
              <div className="w-4 h-4 border-2 border-slate-700 border-t-slate-400 rounded-full animate-spin" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition-all"
                >
                  <User size={13} />
                  <span className="hidden sm:block">{user.name || user.email.split('@')[0]}</span>
                </Link>
                <button
                  onClick={signOut}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.04] transition-all"
                  title="Sign out"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-4 py-1.5 rounded-full text-sm font-medium bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-150 shadow-md shadow-amber-900/20"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}
