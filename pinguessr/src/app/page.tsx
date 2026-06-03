import Link from 'next/link';
import { MapPin, Globe, Target } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const EXAMPLE_EVENTS = [
  { category: 'Battle', title: 'Battle of Agincourt', year: '1415', color: '#f43f5e', icon: '⚔️' },
  { category: 'Shipwreck', title: 'RMS Titanic Sinking', year: '1912', color: '#06b6d4', icon: '⚓' },
  { category: 'Disaster', title: 'Eruption of Krakatoa', year: '1883', color: '#f97316', icon: '🌋' },
  { category: 'Landmark', title: 'Colosseum Completion', year: '80 AD', color: '#a855f7', icon: '🏛️' },
  { category: 'Castle', title: 'Siege of Carcassonne', year: '1209', color: '#b45309', icon: '🏰' },
];

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative min-h-screen flex items-center justify-center px-4 pt-14 overflow-hidden">
          {/* Background grid */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                radial-gradient(ellipse 80% 60% at 50% -10%, rgba(245, 158, 11, 0.08) 0%, transparent 60%),
                linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
              `,
              backgroundSize: 'auto, 60px 60px, 60px 60px',
            }}
          />

          <div className="relative text-center max-w-3xl mx-auto">
            {/* Globe icon */}
            <div className="flex justify-center mb-10 animate-globe-in">
              <div className="relative animate-breathe">
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center shadow-2xl"
                  style={{
                    background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                    boxShadow: '0 20px 60px rgba(245, 158, 11, 0.35)',
                  }}
                >
                  <MapPin size={40} className="text-white" strokeWidth={1.5} />
                </div>
                <div
                  className="absolute -inset-3 rounded-3xl opacity-20 blur-xl"
                  style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }}
                />
              </div>
            </div>

            {/* Headline */}
            <h1
              className="text-5xl sm:text-6xl md:text-7xl font-bold leading-tight mb-5 animate-fade-up animate-fade-up-1"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Drop a pin.
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg, #fbbf24 0%, #ea580c 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Test your knowledge.
              </span>
            </h1>

            <p
              className="text-lg text-slate-400 max-w-xl mx-auto leading-relaxed mb-10 animate-fade-up animate-fade-up-2"
              style={{ fontFamily: 'inherit' }}
            >
              93,000+ real events. One world map. How well do you know history?
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center animate-fade-up animate-fade-up-3">
              <Link
                href="/play"
                className="px-8 py-3.5 rounded-full font-semibold text-base text-white transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98] shadow-xl"
                style={{
                  background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                  boxShadow: '0 8px 30px rgba(245,158,11,0.3)',
                }}
              >
                Play Now
              </Link>
              <Link
                href="/daily"
                className="px-8 py-3.5 rounded-full font-semibold text-base text-slate-300 border border-slate-700 hover:bg-slate-800/80 transition-all duration-150 active:scale-[0.98]"
              >
                Today's Challenge
              </Link>
            </div>

            {/* How to play scroll anchor */}
            <p className="mt-8 text-xs text-slate-600 animate-fade-up animate-fade-up-4">
              <a href="#how" className="hover:text-slate-400 transition-colors">
                How to play ↓
              </a>
            </p>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="py-24 px-4">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs text-slate-600 uppercase tracking-[0.2em] text-center mb-12">
              How it works
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  icon: <Globe size={22} strokeWidth={1.5} className="text-amber-400" />,
                  title: 'Read the clue',
                  desc: 'You get a text description of a real historical event — a battle, disaster, shipwreck, landmark. No images, just words.',
                },
                {
                  step: '02',
                  icon: <MapPin size={22} strokeWidth={1.5} className="text-amber-400" />,
                  title: 'Drop your pin',
                  desc: 'Click on the world map where you think it happened. Drag to adjust. Take your time — or race the clock.',
                },
                {
                  step: '03',
                  icon: <Target size={22} strokeWidth={1.5} className="text-amber-400" />,
                  title: 'See how close',
                  desc: 'Your score is based on distance. The closer your guess, the more points. Sub-50km guesses earn a perfect rating.',
                },
              ].map(({ step, icon, title, desc }) => (
                <div
                  key={step}
                  className="rounded-2xl p-6 relative overflow-hidden"
                  style={{
                    background: '#12121a',
                    border: '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <div
                    className="absolute top-0 right-0 text-8xl font-black leading-none select-none pointer-events-none"
                    style={{
                      color: 'rgba(245,158,11,0.04)',
                      fontFamily: "'Playfair Display', serif",
                      transform: 'translate(10px, -10px)',
                    }}
                  >
                    {step}
                  </div>
                  <div className="mb-4">{icon}</div>
                  <h3 className="font-semibold text-slate-100 mb-2">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Category showcase */}
        <section className="py-16 px-4 border-t border-white/[0.04]">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs text-slate-600 uppercase tracking-[0.2em] text-center mb-10">
              Event categories
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              {EXAMPLE_EVENTS.map((e) => (
                <div
                  key={e.title}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl"
                  style={{
                    background: '#12121a',
                    border: `1px solid ${e.color}25`,
                  }}
                >
                  <span>{e.icon}</span>
                  <div>
                    <p
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: e.color }}
                    >
                      {e.category}
                    </p>
                    <p className="text-sm text-slate-300">{e.title}</p>
                  </div>
                  <span className="text-xs text-slate-600 ml-1">{e.year}</span>
                </div>
              ))}
            </div>

            <div className="text-center mt-14">
              <Link
                href="/play"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98] shadow-xl"
                style={{
                  background: 'linear-gradient(135deg, #f59e0b, #ea580c)',
                  boxShadow: '0 8px 30px rgba(245,158,11,0.25)',
                }}
              >
                Start Playing
                <MapPin size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
