import { ArrowUpRight, Plane, Snowflake, Sun, Wind } from 'lucide-react';
import { AppRoute, DepartureCity, Destination, Season } from '../types/travel';
import {
  formatPKR,
  getRecommendedSeason,
  getSeasonalBadgeLabel,
  getSeasonalContent,
  supportsWinterExperience,
} from '../utils/season';

interface DestinationCardProps {
  destination: Destination;
  seasonMode: 'auto' | Season;
  onNavigate: (route: AppRoute) => void;
  departureCity?: DepartureCity;
  aspectClass?: string;
}

export function DestinationCard({
  destination,
  seasonMode,
  onNavigate,
  departureCity,
  aspectClass = 'aspect-[16/11]',
}: DestinationCardProps) {
  const targetSeason: Season =
    seasonMode === 'auto' ? getRecommendedSeason(destination) : seasonMode;
  const { season: activeSeason, content, isFallback } = getSeasonalContent(
    destination,
    targetSeason
  );

  const selectedRoute =
    departureCity && destination.transport.departures
      ? destination.transport.departures.find((r) => r.city === departureCity)
      : undefined;

  const hasWinter = supportsWinterExperience(destination);

  return (
    <button
      type="button"
      onClick={() =>
        onNavigate({
          page: 'destination',
          slug: destination.slug,
          initialSeason: activeSeason,
        })
      }
      className={`group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-[#8198A8]/20 bg-[#14202b] text-left transition-all duration-500 hover:border-[#B5EF75]/55 hover:shadow-[0_24px_60px_-22px_rgba(5,15,25,0.85)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B5EF75] ${aspectClass}`}
    >
      {/* Background photograph with smooth seasonal crossfade */}
      <img
        key={content.heroPoster}
        src={content.heroPoster}
        alt={`${destination.name} — ${content.label}`}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-106"
      />

      {/* Dark atmospheric gradient overlay */}
      <div className="cinema-card-overlay absolute inset-0 transition-opacity duration-500" />

      {/* Top row: minimal seasonal badge + circular arrow */}
      <div className="absolute top-4 right-4 left-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#07111a]/65 px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-white/90 uppercase backdrop-blur-md">
          {activeSeason === 'winter' && destination.winterAvailability === 'snow' ? (
            <Snowflake className="h-3 w-3 text-[#a8bccb]" />
          ) : activeSeason === 'winter' && destination.winterAvailability === 'mild-winter' ? (
            <Wind className="h-3 w-3 text-[#B5EF75]" />
          ) : (
            <Sun className="h-3 w-3 text-[#B5EF75]" />
          )}
          {isFallback
            ? destination.winterAvailability === 'tropical'
              ? 'Tropical Only'
              : `Summer Only`
            : hasWinter
            ? `${content.label} · ${content.temperature}`
            : getSeasonalBadgeLabel(destination)}
        </span>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#07111a]/50 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#B5EF75] group-hover:bg-[#B5EF75] group-hover:text-[#101820]">
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>

      {/* Bottom content */}
      <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#B5EF75] uppercase">
          <span>{destination.scope === 'pakistan' ? destination.region : destination.country}</span>
          <span className="text-white/30">·</span>
          <span className="text-white/75">{destination.tourDuration}</span>
        </div>

        <h3 className="mt-1.5 text-2xl font-light tracking-tight text-white transition-colors group-hover:text-[#B5EF75] sm:text-[1.65rem]">
          {destination.name}
        </h3>

        <p className="mt-1 line-clamp-1 text-xs font-light text-white/75 sm:text-sm">
          {destination.subtitle}
        </p>

        {/* Subtle bottom footer bar */}
        <div className="mt-3.5 flex items-center justify-between border-t border-white/12 pt-3 text-[11px] text-[#a8bccb]">
          {selectedRoute ? (
            <span className="inline-flex items-center gap-1.5 text-white/85">
              <Plane className="h-3 w-3 text-[#B5EF75]" />
              From {selectedRoute.city} · {selectedRoute.flightDuration}
            </span>
          ) : (
            <span className="font-mono text-[10px] tracking-wider uppercase">
              {destination.elevation}
            </span>
          )}
          <span className="font-mono text-[11px] text-white/90">
            From {formatPKR(destination.startingPricePKR)}
          </span>
        </div>
      </div>
    </button>
  );
}
