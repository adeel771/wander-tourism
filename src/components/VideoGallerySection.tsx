import { useEffect, useState } from 'react';
import { ArrowRight, Play, Snowflake, Sun, X } from 'lucide-react';
import { TRAVEL_FILMS } from '../data';
import { AppRoute, TravelFilm } from '../types/travel';

interface VideoGallerySectionProps {
  onNavigate: (route: AppRoute) => void;
  limit?: number;
  showAllFilters?: boolean;
}

const FILM_CATEGORIES = [
  'All',
  'Drone Aerials',
  'Lakes & Waterfalls',
  'Winter & Snowfall',
  'Trekking & Camping',
  'Heritage & Culture',
  'Resorts & Coasts',
] as const;

export function VideoGallerySection({
  onNavigate,
  limit,
  showAllFilters = true,
}: VideoGallerySectionProps) {
  const [category, setCategory] = useState<string>('All');
  const [seasonFilter, setSeasonFilter] = useState<'all' | 'summer' | 'winter'>('all');
  const [activeFilm, setActiveFilm] = useState<TravelFilm | null>(null);

  const filtered = TRAVEL_FILMS.filter((film) => {
    const matchesCat = category === 'All' || film.category === category;
    const matchesSeason = seasonFilter === 'all' || film.season === seasonFilter;
    return matchesCat && matchesSeason;
  });

  const visible = limit ? filtered.slice(0, limit) : filtered;

  useEffect(() => {
    if (!activeFilm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveFilm(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeFilm]);

  return (
    <div>
      {showAllFilters && (
        <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {FILM_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs transition-all ${
                  category === cat
                    ? 'border-[#B5EF75] bg-[#B5EF75] font-medium text-[#101820]'
                    : 'border-[#8198A8]/25 bg-[#131f2a]/70 text-white/75 hover:border-white/45 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="inline-flex shrink-0 items-center self-start rounded-full border border-[#8198A8]/25 bg-[#131f2a]/80 p-1 text-xs">
            {(['all', 'summer', 'winter'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeasonFilter(s)}
                className={`cursor-pointer rounded-full px-3 py-1 capitalize transition-all ${
                  seasonFilter === s
                    ? 'bg-white text-[#101820] font-medium'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#8198A8]/20 bg-[#14202b]/60 p-10 text-center text-sm text-[#8198A8]">
          No films match that filter combination.{' '}
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSeasonFilter('all');
            }}
            className="cursor-pointer text-[#B5EF75] underline underline-offset-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((film) => (
            <button
              key={film.id}
              type="button"
              onClick={() => setActiveFilm(film)}
              className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-[#8198A8]/20 bg-[#0d1720] text-left transition-all duration-500 hover:border-[#B5EF75]/55"
            >
              <img
                src={film.posterUrl}
                alt={film.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-106"
              />
              <div className="cinema-card-overlay absolute inset-0" />

              {/* Top badges */}
              <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/18 bg-[#050f19]/65 px-2.5 py-1 text-[10px] tracking-[0.14em] text-white/90 uppercase backdrop-blur-md">
                  {film.season === 'winter' ? (
                    <Snowflake className="h-3 w-3 text-[#a8bccb]" />
                  ) : (
                    <Sun className="h-3 w-3 text-[#B5EF75]" />
                  )}
                  {film.category}
                </span>
                <span className="rounded-full bg-[#050f19]/70 px-2.5 py-0.5 font-mono text-[10px] text-white/85 backdrop-blur-md">
                  {film.duration}
                </span>
              </div>

              {/* Center circular play control */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/35 bg-[#050f19]/50 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#B5EF75] group-hover:bg-[#B5EF75] group-hover:text-[#101820]">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </div>

              {/* Bottom title */}
              <div className="absolute right-4 bottom-4 left-4">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#B5EF75] uppercase">
                  {film.destinationName}
                </p>
                <h3 className="mt-0.5 text-lg font-light text-white">{film.title}</h3>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Cinema Theater Modal */}
      {activeFilm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFilm.title}
          onClick={() => setActiveFilm(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#050c13]/94 p-4 backdrop-blur-xl sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl overflow-hidden rounded-2xl border border-[#8198A8]/30 bg-[#0d1720] shadow-2xl"
          >
            <div className="relative aspect-video w-full bg-black">
              <video
                src={activeFilm.videoUrl}
                poster={activeFilm.posterUrl}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveFilm(null)}
                aria-label="Close video player"
                className="circle-nav-btn absolute top-4 right-4 h-10 w-10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#B5EF75] uppercase">
                  {activeFilm.destinationName} · {activeFilm.category} · {activeFilm.season}
                </p>
                <h3 className="mt-1 text-xl font-light text-white sm:text-2xl">
                  {activeFilm.title}
                </h3>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#8198A8] sm:text-sm">
                  {activeFilm.description}
                </p>
                <p className="mt-2 font-mono text-[10px] text-white/45">
                  Licensed Footage: {activeFilm.creator}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const targetSlug = activeFilm.destinationSlug;
                  const targetSeason = activeFilm.season;
                  setActiveFilm(null);
                  onNavigate({
                    page: 'destination',
                    slug: targetSlug,
                    initialSeason: targetSeason,
                  });
                }}
                className="btn-lime shrink-0 px-6 py-3 text-xs tracking-wide sm:text-sm"
              >
                <span>See This Journey</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
