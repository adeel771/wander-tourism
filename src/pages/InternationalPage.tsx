import { useState } from 'react';
import { Plane, Snowflake, Sparkles, Sun } from 'lucide-react';
import { INTERNATIONAL_DESTINATIONS, PAKISTAN_HUBS } from '../data';
import { AppRoute, DepartureCity, Season } from '../types/travel';
import { getCurrentMonthName } from '../utils/season';
import { CinematicVideo } from '../components/CinematicVideo';
import { DestinationCard } from '../components/DestinationCard';
import { GlobalRoutesMap } from '../components/GlobalRoutesMap';

interface InternationalPageProps {
  onNavigate: (route: AppRoute) => void;
}

const REGIONS = ['All Regions', 'Middle East', 'Europe & Eurasia', 'Asia', 'Tropical Islands'] as const;

export function InternationalPage({ onNavigate }: InternationalPageProps) {
  const [departureCity, setDepartureCity] = useState<DepartureCity>('Karachi');
  const [region, setRegion] = useState<string>('All Regions');
  const [seasonMode, setSeasonMode] = useState<'auto' | Season>('auto');

  const monthName = getCurrentMonthName();

  const filtered =
    region === 'All Regions'
      ? INTERNATIONAL_DESTINATIONS
      : INTERNATIONAL_DESTINATIONS.filter((d) => d.region === region);

  return (
    <div className="min-h-screen bg-[#101820] text-white">
      {/* Cinematic Hero */}
      <section className="relative flex min-h-[60svh] items-end overflow-hidden pb-14 pt-32">
        <CinematicVideo
          videoUrl={
            seasonMode === 'winter'
              ? 'https://videos.pexels.com/video-files/17519597/17519597-uhd_3840_2160_60fps.mp4'
              : 'https://videos.pexels.com/video-files/17720041/17720041-hd_1920_1080_60fps.mp4'
          }
          posterUrl={
            seasonMode === 'winter'
              ? 'https://images.pexels.com/photos/10600551/pexels-photo-10600551.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200'
              : 'https://images.pexels.com/photos/30370450/pexels-photo-30370450.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200'
          }
          alt="International Tours departing from Pakistan"
          priority
          className="absolute inset-0 h-full w-full"
        />
        <div className="cinema-overlay absolute inset-0" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
            Departing From Karachi · Lahore · Islamabad
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-light tracking-[-0.03em] text-white sm:text-6xl">
            International <span className="font-serif italic text-[#8198A8]">Journeys</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed font-light text-white/85 sm:text-lg">
            14 curated global destinations crafted for Pakistani travelers — complete with direct
            and one-stop departures, realistic seasonal experiences, and visa guidance.
          </p>

          {/* Departure Hub Bar */}
          <div className="mt-7 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/25 bg-[#050f19]/60 p-1.5 backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 pl-3 pr-1 font-mono text-[10px] tracking-[0.18em] text-[#a8bccb] uppercase">
              <Plane className="h-3.5 w-3.5 text-[#B5EF75]" />
              Departing:
            </span>
            {PAKISTAN_HUBS.map((h) => (
              <button
                key={h.city}
                type="button"
                onClick={() => setDepartureCity(h.city)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  departureCity === h.city
                    ? 'bg-[#B5EF75] text-[#101820]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {h.city} ({h.code})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Global Flight Network Map */}
      <section className="mx-auto max-w-[1440px] px-6 pt-14 sm:px-10 lg:px-14">
        <GlobalRoutesMap
          departureCity={departureCity}
          onDepartureChange={setDepartureCity}
          onNavigate={onNavigate}
        />
      </section>

      {/* All 14 International Destinations */}
      <section className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-4 border-b border-[#8198A8]/20 pb-7 lg:flex-row lg:items-center">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs transition-all ${
                  region === r
                    ? 'border-[#B5EF75] bg-[#B5EF75]/15 font-medium text-[#B5EF75]'
                    : 'border-[#8198A8]/25 bg-[#131f2a] text-white/75 hover:border-white/40 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center self-start rounded-full border border-[#8198A8]/30 bg-[#14202b] p-1 text-xs">
            <button
              type="button"
              onClick={() => setSeasonMode('auto')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
                seasonMode === 'auto' ? 'bg-[#B5EF75] text-[#101820]' : 'text-white/75 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Auto ({monthName.slice(0, 3)})
            </button>
            <button
              type="button"
              onClick={() => setSeasonMode('summer')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
                seasonMode === 'summer' ? 'bg-white text-[#101820]' : 'text-white/75 hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Summer
            </button>
            <button
              type="button"
              onClick={() => setSeasonMode('winter')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
                seasonMode === 'winter' ? 'bg-[#8198A8] text-[#101820]' : 'text-white/75 hover:text-white'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              Winter
            </button>
          </div>
        </div>

        <p className="mt-6 font-mono text-[11px] tracking-[0.18em] text-[#8198A8] uppercase">
          Showing {filtered.length} destinations · Flight times from {departureCity}
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <DestinationCard
              key={dest.slug}
              destination={dest}
              seasonMode={seasonMode}
              departureCity={departureCity}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
