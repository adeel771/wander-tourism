import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Film,
  Globe,
  Map,
  Menu,
  Play,
  Search,
  X,
} from 'lucide-react';
import { ALL_DESTINATIONS, PAKISTAN_DESTINATIONS, INTERNATIONAL_DESTINATIONS } from '../data';
import { AppRoute } from '../types/travel';
import { WanderLogo } from './WanderLogo';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onReplayIntro: () => void;
}

export function Navbar({ route, onNavigate, onReplayIntro }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const go = (next: AppRoute) => {
    setMenuOpen(false);
    setSearchQuery('');
    onNavigate(next);
  };

  const navItems: { label: string; target: AppRoute; active: boolean }[] = [
    { label: 'Pakistan', target: { page: 'pakistan' }, active: route.page === 'pakistan' },
    { label: 'International', target: { page: 'international' }, active: route.page === 'international' },
    { label: 'Atlas', target: { page: 'atlas' }, active: route.page === 'atlas' },
    { label: 'Films', target: { page: 'films' }, active: route.page === 'films' },
  ];

  const filtered = searchQuery.trim()
    ? ALL_DESTINATIONS.filter(
        (d) =>
          d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.country.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8)
    : [];

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-[#8198A8]/20 bg-[#101820]/85 py-3.5 backdrop-blur-xl'
            : 'bg-gradient-to-b from-[#050f19]/60 to-transparent py-5 sm:py-6'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-14">
          {/* Brand */}
          <button
            type="button"
            onClick={() => go({ page: 'home' })}
            className="cursor-pointer transition-opacity hover:opacity-90 focus:outline-none"
            aria-label="WANDER Home"
          >
            <WanderLogo size="md" />
          </button>

          {/* Minimal Center Navigation */}
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item.target)}
                className={`group relative cursor-pointer py-1 text-xs font-medium tracking-[0.2em] uppercase transition-colors ${
                  item.active ? 'text-[#B5EF75]' : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  className={`absolute right-0 -bottom-0.5 left-0 h-px bg-[#B5EF75] transition-transform duration-300 ${
                    item.active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </button>
            ))}
          </nav>

          {/* Right Minimal Controls */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReplayIntro}
              title="Replay 3D Pakistan Introduction"
              className="hidden cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-[#050f19]/35 px-3.5 py-2 text-[11px] tracking-[0.16em] text-white/85 uppercase backdrop-blur-md transition-all hover:border-[#B5EF75] hover:text-[#B5EF75] lg:inline-flex"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>3D Intro</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="circle-nav-btn h-10 w-10 sm:h-11 sm:w-11"
            >
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Menu Overlay */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-[#0c141c]/96 backdrop-blur-2xl"
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-5 sm:px-10 sm:py-6 lg:px-14">
            <button
              type="button"
              onClick={() => go({ page: 'home' })}
              className="cursor-pointer"
            >
              <WanderLogo size="md" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="circle-nav-btn h-11 w-11"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>

          <div className="mx-auto grid w-full max-w-[1440px] flex-1 gap-12 px-6 py-8 sm:px-10 lg:grid-cols-12 lg:px-14">
            {/* Left Primary Routes & Search */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="font-mono text-[11px] tracking-[0.24em] text-[#8198A8] uppercase">
                  Navigate
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  {[
                    { label: 'Home Experience', icon: Compass, target: { page: 'home' as const } },
                    { label: 'Pakistan (16)', icon: Map, target: { page: 'pakistan' as const } },
                    { label: 'International (14)', icon: Globe, target: { page: 'international' as const } },
                    { label: 'Interactive Atlas', icon: Map, target: { page: 'atlas' as const } },
                    { label: 'Cinematic Films', icon: Film, target: { page: 'films' as const } },
                  ].map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => go(link.target)}
                      className="group flex cursor-pointer items-center justify-between border-b border-white/10 py-3.5 text-left text-2xl font-light tracking-tight text-white transition-colors hover:border-[#B5EF75]/50 hover:text-[#B5EF75] sm:text-3xl"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-5 w-5 text-[#8198A8] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B5EF75]" />
                    </button>
                  ))}
                </div>

                {/* Quick Search */}
                <div className="mt-8">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8198A8]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search any destination (e.g. Hunza, Skardu, Japan)..."
                      className="w-full rounded-full border border-[#8198A8]/30 bg-[#101820]/90 py-3 pr-4 pl-11 text-sm text-white placeholder-[#8198A8]/70 focus:border-[#B5EF75] focus:outline-none"
                    />
                  </div>
                  {filtered.length > 0 && (
                    <div className="mt-2 divide-y divide-white/10 overflow-hidden rounded-2xl border border-[#8198A8]/25 bg-[#101820]">
                      {filtered.map((dest) => (
                        <button
                          key={dest.slug}
                          type="button"
                          onClick={() => go({ page: 'destination', slug: dest.slug })}
                          className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/5"
                        >
                          <span className="text-white">{dest.name}</span>
                          <span className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                            {dest.region}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onReplayIntro();
                  }}
                  className="btn-outline-cinema px-5 py-2.5 text-xs tracking-[0.16em] uppercase"
                >
                  <Play className="h-3.5 w-3.5 text-[#B5EF75]" />
                  <span>Replay 3D Pakistan Intro</span>
                </button>
                <span className="text-xs text-[#8198A8]">
                  Departing Karachi · Lahore · Islamabad
                </span>
              </div>
            </div>

            {/* Right Destination Index */}
            <div className="grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-2 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
              <div>
                <p className="font-mono text-[11px] tracking-[0.24em] text-[#B5EF75] uppercase">
                  Pakistan Destinations
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-1.5">
                  {PAKISTAN_DESTINATIONS.map((dest) => (
                    <li key={dest.slug}>
                      <button
                        type="button"
                        onClick={() => go({ page: 'destination', slug: dest.slug })}
                        className="group flex w-full cursor-pointer items-center justify-between py-1 text-left text-sm font-light text-white/75 transition-colors hover:text-[#B5EF75]"
                      >
                        <span>{dest.name}</span>
                        <span className="font-mono text-[10px] text-[#8198A8]/70 group-hover:text-[#B5EF75]/80">
                          {dest.elevation}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono text-[11px] tracking-[0.24em] text-[#8198A8] uppercase">
                  International From Pakistan
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-1.5">
                  {INTERNATIONAL_DESTINATIONS.map((dest) => (
                    <li key={dest.slug}>
                      <button
                        type="button"
                        onClick={() => go({ page: 'destination', slug: dest.slug })}
                        className="group flex w-full cursor-pointer items-center justify-between py-1 text-left text-sm font-light text-white/75 transition-colors hover:text-[#B5EF75]"
                      >
                        <span>{dest.name}</span>
                        <span className="font-mono text-[10px] text-[#8198A8]/70 group-hover:text-[#B5EF75]/80">
                          {dest.tourDuration}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
