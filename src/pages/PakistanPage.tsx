import { useState } from 'react';
import { Search, Snowflake, Sparkles, Sun } from 'lucide-react';
import { PAKISTAN_DESTINATIONS } from '../data';
import { AppRoute, Season, WinterAvailability } from '../types/travel';
import { getCurrentMonthName } from '../utils/season';
import { CinematicVideo } from '../components/CinematicVideo';
import { DestinationCard } from '../components/DestinationCard';

interface PakistanPageProps {
  onNavigate: (route: AppRoute) => void;
}

const REGIONS = [
  'All Regions',
  'Gilgit-Baltistan',
  'Khyber Pakhtunkhwa',
  'Azad Kashmir',
  'Punjab',
  'Sindh',
  'Balochistan',
] as const;

const SEASON_FILTERS: { id: 'all' | WinterAvailability; label: string }[] = [
  { id: 'all', label: 'All Climates (16)' },
  { id: 'snow', label: 'Summer & Snow Winter (8)' },
  { id: 'closed-winter', label: 'High-Altitude Summer Only (5)' },
  { id: 'mild-winter', label: 'Mild Winter Heritage/Coast (3)' },
];

export function PakistanPage({ onNavigate }: PakistanPageProps) {
  const [region, setRegion] = useState<string>('All Regions');
  const [availability, setAvailability] = useState<'all' | WinterAvailability>('all');
  const [seasonMode, setSeasonMode] = useState<'auto' | Season>('auto');
  const [query, setQuery] = useState('');

  const monthName = getCurrentMonthName();

  const filtered = PAKISTAN_DESTINATIONS.filter((d) => {
    const matchRegion = region === 'All Regions' || d.region === region;
    const matchAvail = availability === 'all' || d.winterAvailability === availability;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q) ||
      d.subtitle.toLowerCase().includes(q);
    return matchRegion && matchAvail && matchQuery;
  });

  return (
    <div className="min-h-screen bg-[#101820] text-white">
      {/* Cinematic Header */}
      <section className="relative flex min-h-[58svh] items-end overflow-hidden pb-14 pt-32">
        <CinematicVideo
          videoUrl={
            seasonMode === 'winter'
              ? 'https://videos.pexels.com/video-files/19366692/19366692-uhd_3840_2160_30fps.mp4'
              : 'https://videos.pexels.com/video-files/19523199/19523199-uhd_3840_2160_25fps.mp4'
          }
          posterUrl={
            seasonMode === 'winter'
              ? 'https://images.pexels.com/photos/35302566/pexels-photo-35302566.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200'
              : 'https://images.pexels.com/photos/15793176/pexels-photo-15793176.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200'
          }
          alt="Pakistan Mountains and Valleys"
          priority
          className="absolute inset-0 h-full w-full"
        />
        <div className="cinema-overlay absolute inset-0" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
            16 Curated Destinations · North to South
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-light tracking-[-0.03em] text-white sm:text-6xl">
            Pakistan <span className="font-serif italic text-[#8198A8]">Experiences</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed font-light text-white/80 sm:text-lg">
            From the 4,693-meter frontier of Khunjerab Pass and glacial lakes of Hunza &amp; Skardu
            to Mughal Lahore, ancient Mohenjo-Daro, and Gwadar’s turquoise Arabian Sea coast.
          </p>
        </div>
      </section>

      {/* Filters & All 16 Cards */}
      <section className="mx-auto max-w-[1440px] px-6 py-12 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-5 border-b border-[#8198A8]/20 pb-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            {/* Search */}
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8198A8]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Hunza, Skardu, Swat, Deosai, Lahore..."
                className="w-full rounded-full border border-[#8198A8]/30 bg-[#14202b] py-2.5 pr-4 pl-11 text-sm text-white placeholder-[#8198A8]/70 focus:border-[#B5EF75] focus:outline-none"
              />
            </div>

            {/* Seasonal visual switcher */}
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

          {/* Regions row */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs transition-all ${
                  region === r
                    ? 'border-[#B5EF75] bg-[#B5EF75]/15 font-medium text-[#B5EF75]'
                    : 'border-[#8198A8]/25 bg-[#131f2a] text-white/75 hover:border-white/40 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Availability row */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {SEASON_FILTERS.map((sf) => (
              <button
                key={sf.id}
                type="button"
                onClick={() => setAvailability(sf.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] tracking-wider uppercase transition-all ${
                  availability === sf.id
                    ? 'bg-white/15 text-white'
                    : 'text-[#8198A8] hover:text-white'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 font-mono text-[11px] tracking-[0.18em] text-[#8198A8] uppercase">
          Showing {filtered.length} of {PAKISTAN_DESTINATIONS.length} destinations
        </p>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#8198A8]/20 bg-[#14202b]/60 p-12 text-center text-sm text-[#8198A8]">
            No destinations match your filters.{' '}
            <button
              type="button"
              onClick={() => {
                setRegion('All Regions');
                setAvailability('all');
                setQuery('');
              }}
              className="cursor-pointer text-[#B5EF75] underline underline-offset-4"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((dest) => (
              <DestinationCard
                key={dest.slug}
                destination={dest}
                seasonMode={seasonMode}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
