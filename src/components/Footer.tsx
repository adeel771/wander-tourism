import { ArrowUpRight, Plane, Play } from 'lucide-react';
import { AppRoute } from '../types/travel';
import { WanderLogo } from './WanderLogo';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  onReplayIntro: () => void;
}

export function Footer({ onNavigate, onReplayIntro }: FooterProps) {
  return (
    <footer className="border-t border-[#8198A8]/20 bg-[#0b1218] text-white">
      <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <WanderLogo size="md" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed font-light text-[#8198A8]">
              Cinematic travel experiences across Pakistan’s Karakoram, Himalayas, historic cities,
              and coastal horizons — plus curated international journeys departing directly from
              Pakistan.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onReplayIntro}
                className="btn-outline-cinema px-4 py-2 text-xs tracking-[0.15em] uppercase"
              >
                <Play className="h-3 w-3 text-[#B5EF75]" />
                <span>Replay 3D Intro</span>
              </button>
            </div>
          </div>

          {/* Pakistan Links */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-[#B5EF75] uppercase">
              Iconic Pakistan
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-light text-white/75">
              {[
                ['Hunza Valley', 'hunza-valley'],
                ['Skardu', 'skardu'],
                ['Fairy Meadows', 'fairy-meadows'],
                ['Swat Valley', 'swat-valley'],
                ['Neelum Valley', 'neelum-valley'],
                ['Deosai National Park', 'deosai-national-park'],
                ['Lahore & Gwadar', 'lahore'],
              ].map(([name, slug]) => (
                <li key={slug}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'destination', slug })}
                    className="cursor-pointer transition-colors hover:text-[#B5EF75]"
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Global Links */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-[#8198A8] uppercase">
              International Tours
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-light text-white/75">
              {[
                ['Türkiye (Istanbul & Cappadocia)', 'turkiye'],
                ['Switzerland (Zermatt & Alps)', 'switzerland'],
                ['Dubai & UAE', 'dubai'],
                ['Azerbaijan (Baku & Shahdag)', 'azerbaijan'],
                ['Maldives & Thailand', 'maldives'],
                ['Japan & China', 'japan'],
                ['Italy, France & UK', 'italy'],
              ].map(([name, slug]) => (
                <li key={slug}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'destination', slug })}
                    className="cursor-pointer transition-colors hover:text-[#B5EF75]"
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Departure Hubs */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-[#8198A8] uppercase">
              Departure Hubs
            </h3>
            <ul className="mt-4 space-y-3 text-sm font-light text-white/80">
              {['Karachi (KHI)', 'Lahore (LHE)', 'Islamabad (ISB)'].map((hub) => (
                <li key={hub} className="flex items-center gap-2">
                  <Plane className="h-3.5 w-3.5 text-[#B5EF75]" />
                  <span>{hub}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'international' })}
              className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-xs tracking-wider text-[#B5EF75] uppercase transition-opacity hover:opacity-80"
            >
              <span>All Global Routes</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs font-light text-[#8198A8] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} WANDER Travel Experiences. Crafted for extraordinary journeys.</p>
          <p className="text-[11px] text-[#8198A8]/80">
            Travel photography &amp; footage sourced from licensed Pexels creators.
          </p>
        </div>
      </div>
    </footer>
  );
}
