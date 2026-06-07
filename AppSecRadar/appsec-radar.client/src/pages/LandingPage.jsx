import { useNavigate } from 'react-router-dom';
import { Shield, ExternalLink, ChevronRight } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#07090F] text-white flex flex-col overflow-x-hidden">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-[60px]">

        {/* Glass base */}
        <div className="absolute inset-0 bg-[#07090F]/80 backdrop-blur-2xl" />

        {/* Gradient bottom border — signature touch */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 15%, rgba(217,119,6,0.35) 50%, rgba(255,255,255,0.06) 85%, transparent 100%)',
          }}
        />

        {/* Layout */}
        <div className="relative h-full flex items-center justify-between px-6 lg:px-10">

          {/* ── LEFT: Logo ── */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Icon with glow halo */}
            <div className="relative">
              <div
                className="absolute inset-0 rounded-xl pointer-events-none"
                style={{ boxShadow: '0 0 16px rgba(217,119,6,0.55)', borderRadius: 10 }}
              />
              <div
                className="relative w-[34px] h-[34px] rounded-[10px] flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #F59E0B 0%, #B45309 100%)',
                  boxShadow: '0 2px 8px rgba(245,158,11,0.4)',
                }}
              >
                <Shield size={16} className="text-white drop-shadow" />
              </div>
            </div>

            {/* Name + badge */}
            <div className="flex items-center gap-2">
              <span
                className="font-bold tracking-tight text-white"
                style={{ fontSize: 15, letterSpacing: '-0.3px' }}
              >
                AppSec Radar
              </span>
              <span
                className="hidden sm:inline-flex items-center px-[7px] py-[2px] rounded text-[9px] font-bold uppercase tracking-[0.08em] border"
                style={{
                  background: 'rgba(217,119,6,0.12)',
                  borderColor: 'rgba(217,119,6,0.3)',
                  color: '#FBBF24',
                }}
              >
                v1.0
              </span>
            </div>
          </div>

          {/* ── CENTER: Nav links — segmented pill bar ── */}
          <div className="hidden lg:flex items-center gap-1 p-1 rounded-full border border-white/[0.07] bg-white/[0.03]">
            {[
              { label: 'Features' },
              { label: 'OWASP' },
              { label: 'Docs', href: 'https://owasp.org/www-project-top-ten/', ext: true },
              { label: 'Changelog' },
            ].map(({ label, href, ext }) => (
              <a
                key={label}
                href={href}
                target={ext ? '_blank' : undefined}
                rel={ext ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13.5px] font-medium text-white/55 hover:text-white hover:bg-white/[0.07] transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                {label}
                {ext && <ExternalLink size={11} className="opacity-50 group-hover:opacity-80 transition-opacity" />}
              </a>
            ))}
          </div>

          {/* ── RIGHT: Actions ── */}
          <div className="flex items-center gap-1.5">

            {/* Primary: Launch App */}
            <button
              onClick={() => navigate('/app')}
              className="group flex items-center gap-1.5 px-4 py-[7px] rounded-lg text-[13px] font-bold text-white transition-all duration-150 hover:-translate-y-px"
              style={{
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                boxShadow: '0 0 18px rgba(245,158,11,0.35), 0 2px 6px rgba(0,0,0,0.4)',
              }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 26px rgba(245,158,11,0.55), 0 2px 8px rgba(0,0,0,0.4)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 0 18px rgba(245,158,11,0.35), 0 2px 6px rgba(0,0,0,0.4)'}
            >
              Launch App
              <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform duration-150" />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero — full viewport ── */}
      <section
        className="relative flex flex-col items-center px-6 overflow-hidden"
        style={{ minHeight: '100vh', paddingTop: 60 }}
      >
        {/* Ambient glow orb — sits behind headline */}
        <div
          className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
          style={{
            top: '14%',
            width: 760,
            height: 380,
            background: 'radial-gradient(ellipse at center, rgba(217,119,6,0.14) 0%, transparent 68%)',
            filter: 'blur(50px)',
          }}
        />

        {/* ── Hero copy — centred, nudged slightly above the middle ── */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center flex-1 w-full max-w-5xl mx-auto pt-10 pb-40">

          {/* Eyebrow pill */}
          <div className="inline-flex items-center gap-2 border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-8 tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Application Security Analysis
          </div>

          {/* Main headline — fluid, never wider than the container */}
          <h1
            className="font-bold tracking-tight leading-[1.05] mb-6"
            style={{ fontSize: 'clamp(40px, 6.5vw, 76px)' }}
          >
            <span className="text-white">Powering the</span>
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #FDE68A 0%, #F59E0B 40%, #D97706 70%, #B45309 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              AppSec Analysis Lifecycle
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-white/50 text-lg md:text-xl max-w-xl leading-relaxed mb-9">
            Scan APIs, analyze security headers, decode JWT tokens, and generate
            OWASP reports — all without leaving your browser.
          </p>

          {/* CTA button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/app')}
              className="flex items-center gap-2 bg-white text-[#07090F] font-bold text-sm px-6 py-3 rounded-lg hover:bg-white/90 transition-all hover:-translate-y-px shadow-lg"
            >
              Start scanning
            </button>
          </div>
        </div>

      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 px-8 py-5 flex items-center justify-between">
        <p className="text-white/30 text-xs">© 2026 AppSec Radar · by Ritik Kumar</p>
        <p className="text-white/20 text-xs">v1.0.0</p>
      </footer>
    </div>
  );
}
