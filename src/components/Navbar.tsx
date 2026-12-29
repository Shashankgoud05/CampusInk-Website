import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Volume2, VolumeX, Sliders, Menu, X, Download } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GraphicsQuality } from '@/types';

const NAV_LINKS = [
  { label: 'Home', to: '/', sectionId: 'hero' },
  { label: 'Experience', to: '/#story', sectionId: 'story' },
  { label: 'How It Works', to: '/#exploded-view', sectionId: 'exploded-view' },
  { label: 'Features', to: '/features', sectionId: 'features' },
  { label: 'Compatibility', to: '/compatibility', sectionId: 'compatibility' },
  { label: 'Download', to: '/download', sectionId: 'download' },
  { label: 'FAQ', to: '/#faq', sectionId: 'faq' },
];

export const Navbar: React.FC = () => {
  const { quality, setQuality, soundEnabled, toggleSound, playClickTone } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [qualityOpen, setQualityOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent, link: (typeof NAV_LINKS)[number]) => {
    playClickTone(680);
    setMobileOpen(false);
    if (link.to.startsWith('/#')) {
      e.preventDefault();
      const id = link.to.slice(2);
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-3' : 'py-5'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary Navigation"
          className={`flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300 ${
            scrolled
              ? 'glass-panel-strong shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
              : 'bg-[#0B1020]/40 backdrop-blur-md border border-white/10'
          }`}
        >
          {/* Left: Animated Logo */}
          <Link
            to="/"
            onClick={() => playClickTone(720)}
            className="group flex items-center gap-2.5 focus:outline-none"
          >
            <img
              src="/icons/campusink-icon.png"
              alt="CampusInk"
              className="h-9 w-9 rounded-lg object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-display text-lg font-bold tracking-tight text-[#F5F7FA]">
              Campus<span className="text-[#00E5FF]">Ink</span>
            </span>
          </Link>

          {/* Center: Navigation Links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.to === location.pathname ||
                (link.to === '/' && location.pathname === '/' && !location.hash);
              return (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-white/10 text-[#00E5FF]'
                        : 'text-[#BFC8D6] hover:bg-white/5 hover:text-[#F5F7FA]'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right: Controls + CTA */}
          <div className="flex items-center gap-2">
            {/* Sound Toggle (Disabled by default) */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute UI sound' : 'Enable UI sound'}
              title={soundEnabled ? 'UI Sound: On' : 'UI Sound: Off'}
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#BFC8D6] transition hover:border-[#00E5FF]/50 hover:text-[#F5F7FA] sm:flex"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-[#00E5FF]" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Animation Quality Settings */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setQualityOpen((v) => !v)}
                aria-label="Graphics quality settings"
                title={`Graphics: ${quality}`}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs font-medium text-[#BFC8D6] transition hover:border-[#00E5FF]/50 hover:text-[#F5F7FA]"
              >
                <Sliders className="h-3.5 w-3.5 text-[#00E5FF]" />
                <span className="capitalize">{quality}</span>
              </button>
              {qualityOpen && (
                <div className="glass-panel-strong absolute right-0 mt-2 w-48 rounded-xl p-1.5 shadow-2xl">
                  {(['cinematic', 'balanced', 'performance'] as GraphicsQuality[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setQuality(mode);
                        setQualityOpen(false);
                        playClickTone(540);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium capitalize transition ${
                        quality === mode
                          ? 'bg-[#2563FF]/25 text-[#00E5FF]'
                          : 'text-[#BFC8D6] hover:bg-white/5 hover:text-[#F5F7FA]'
                      }`}
                    >
                      <span>{mode}</span>
                      {quality === mode && <span className="h-1.5 w-1.5 rounded-full bg-[#22E6A1]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Primary Download CTA */}
            <Link
              to="/download"
              onClick={() => playClickTone(760)}
              className="hidden items-center gap-2 rounded-xl bg-[#2563FF] px-4 py-2 text-xs font-semibold text-[#F5F7FA] shadow-[0_0_24px_rgba(37,99,255,0.45)] transition hover:bg-[#3B76FF] sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download App</span>
            </Link>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#F5F7FA] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="glass-panel-strong mt-2 rounded-2xl p-4 lg:hidden">
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    onClick={(e) => handleNavClick(e, link)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#F5F7FA] hover:bg-white/5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-2">
                {(['cinematic', 'balanced', 'performance'] as GraphicsQuality[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setQuality(mode)}
                    className={`rounded-lg px-2.5 py-1 text-xs capitalize ${
                      quality === mode ? 'bg-[#00E5FF]/20 text-[#00E5FF]' : 'text-[#BFC8D6]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={toggleSound}
                className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-[#BFC8D6]"
              >
                {soundEnabled ? 'Sound On' : 'Sound Off'}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
