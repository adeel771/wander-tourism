import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Calendar,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Mountain,
  Plane,
  Sparkles,
  Thermometer,
  X,
} from 'lucide-react';
import { ALL_DESTINATIONS, getDestinationBySlug, PAKISTAN_HUBS } from '../data';
import { AppRoute, DepartureCity, Destination, Season } from '../types/travel';
import {
  formatPKR,
  formatUSD,
  getCurrentMonth,
  getCurrentMonthName,
  getMonthStatusLabel,
  getRecommendedSeason,
  getSeasonalContent,
  MONTH_SHORT,
  supportsWinterExperience,
} from '../utils/season';
import { CinematicVideo } from '../components/CinematicVideo';
import { SeasonToggle } from '../components/SeasonToggle';
import { SeasonComparison } from '../components/SeasonComparison';
import { DestinationLocationMap } from '../components/DestinationLocationMap';
import { DestinationCard } from '../components/DestinationCard';
import { BookingModal } from '../components/BookingModal';
import { ScrollReveal } from '../components/ScrollReveal';

interface DestinationDetailPageProps {
  slug: string;
  initialSeason?: Season;
  onNavigate: (route: AppRoute) => void;
}

export function DestinationDetailPage({
  slug,
  initialSeason,
  onNavigate,
}: DestinationDetailPageProps) {
  const destination = getDestinationBySlug(slug) ?? ALL_DESTINATIONS[0];
  const recommendedSeason = getRecommendedSeason(destination);
  const winterSupported = supportsWinterExperience(destination);
  const currentMonth = getCurrentMonth();
  const currentMonthName = getCurrentMonthName();

  const [season, setSeason] = useState<Season>(() => {
    if (initialSeason === 'winter' && winterSupported) return 'winter';
    if (initialSeason === 'summer') return 'summer';
    return recommendedSeason;
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showUnavailableNotice, setShowUnavailableNotice] = useState(false);
  const [selectedDeparture, setSelectedDeparture] = useState<DepartureCity>('Islamabad');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Sync season when navigating between different destination pages
  useEffect(() => {
    const nextRec = getRecommendedSeason(destination);
    const canWinter = supportsWinterExperience(destination);
    if (initialSeason === 'winter' && canWinter) {
      setSeason('winter');
    } else if (initialSeason === 'summer') {
      setSeason('summer');
    } else {
      setSeason(nextRec);
    }
    setShowUnavailableNotice(false);
    setLightboxIdx(null);
  }, [destination, initialSeason]);

  const handleSeasonSwitch = (next: Season) => {
    if (next === 'winter' && !winterSupported) {
      setShowUnavailableNotice(true);
      return;
    }
    if (next === season) return;
    setShowUnavailableNotice(false);
    setIsTransitioning(true);
    window.setTimeout(() => {
      setSeason(next);
      setLightboxIdx(null);
      window.setTimeout(() => setIsTransitioning(false), 60);
    }, 180);
  };

  const { season: activeSeason, content } = getSeasonalContent(destination, season);
  const gallery = content.gallery;

  // Keyboard shortcuts for photo lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % gallery.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + gallery.length) % gallery.length));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, gallery.length]);

  const related = destination.relatedSlugs
    .map((s) => getDestinationBySlug(s))
    .filter((d): d is Destination => Boolean(d));

  const winterAlternatives = (destination.winterAlternatives ?? [])
    .map((s) => getDestinationBySlug(s))
    .filter((d): d is Destination => Boolean(d));

  const isWinterTheme = activeSeason === 'winter' && destination.winterAvailability === 'snow';
  const currentMonthStatus = destination.monthlyStatus[currentMonth - 1];

  return (
    <div
      className={`min-h-screen text-white transition-colors duration-700 ${
        isWinterTheme ? 'bg-[#0e1924]' : 'bg-[#101820]'
      }`}
    >
      {/* 1. Full-Screen Cinematic Destination Hero */}
      <section className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden">
        {/* Dynamic Seasonal Video Background with smooth crossfade */}
        <div
          key={`${destination.slug}-${activeSeason}`}
          className={`absolute inset-0 transition-opacity duration-700 ${
            isTransitioning ? 'opacity-45' : 'opacity-100'
          }`}
        >
          <CinematicVideo
            videoUrl={content.heroVideo}
            posterUrl={content.heroPoster}
            alt={`${destination.name} — ${content.label} experience`}
            priority
            className="h-full w-full"
          />
        </div>

        {/* Atmospheric dark transparent overlay */}
        <div
          className={`pointer-events-none absolute inset-0 transition-all duration-700 ${
            isWinterTheme ? 'cinema-overlay-winter' : 'cinema-overlay'
          }`}
        />

        {/* Top padding under fixed Navbar */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-24 sm:px-10 sm:pt-28 lg:px-14">
          <button
            type="button"
            onClick={() =>
              onNavigate({
                page: destination.scope === 'pakistan' ? 'pakistan' : 'international',
              })
            }
            className="inline-flex cursor-pointer items-center gap-2 text-xs tracking-[0.18em] text-white/80 uppercase transition-colors hover:text-[#B5EF75]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>
              {destination.scope === 'pakistan' ? 'All Pakistan' : 'International Tours'}
            </span>
          </button>

          <span className="hidden items-center gap-2 rounded-full border border-white/18 bg-[#050f19]/55 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-white/85 uppercase backdrop-blur-md sm:inline-flex">
            <Sparkles className="h-3 w-3 text-[#B5EF75]" />
            {winterSupported
              ? `${
                  recommendedSeason === 'winter'
                    ? destination.winter?.label ?? 'Winter'
                    : destination.summer.label
                } Recommended for ${currentMonthName}`
              : destination.winterAvailability === 'closed-winter'
              ? `Open ${destination.summer.monthsLabel} · Closed in Winter`
              : `Tropical Year-Round Climate`}
          </span>
        </div>

        {/* Main Left-Aligned Title + Animated Season Toggle */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-12 sm:px-10 lg:px-14">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div
              key={`hero-copy-${destination.slug}-${activeSeason}`}
              className={`max-w-3xl transition-all duration-500 ${
                isTransitioning ? 'translate-y-2 opacity-0' : 'animate-fade-up opacity-100'
              }`}
            >
              <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase">
                <span className="inline-flex items-center gap-1.5 text-[#B5EF75]">
                  <MapPin className="h-3.5 w-3.5" />
                  {destination.scope === 'pakistan'
                    ? `${destination.region}, Pakistan`
                    : `${destination.country} · From Pakistan`}
                </span>
                <span className="h-3 w-px bg-white/30" />
                <span className="text-white/80">{content.atmosphereTag}</span>
              </div>

              <h1 className="text-[clamp(2.9rem,6.8vw,5.8rem)] leading-[1.01] font-light tracking-[-0.03em] text-white">
                {destination.name}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed font-light text-white/85 sm:text-xl">
                {content.headline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setBookingOpen(true)}
                  className="btn-lime group px-7 py-3.5 text-sm tracking-wide"
                >
                  <span>Book Your Journey</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>

                <SeasonToggle
                  season={activeSeason}
                  onChange={handleSeasonSwitch}
                  winterAvailability={destination.winterAvailability}
                  summerLabel={destination.summer.label}
                  winterLabel={destination.winter?.label}
                  recommendedSeason={recommendedSeason}
                  onUnavailableClick={() => setShowUnavailableNotice((v) => !v)}
                />
              </div>

              {/* Inline notice when user clicks a locked winter pill */}
              {showUnavailableNotice && !winterSupported && (
                <div className="mt-4 max-w-xl rounded-2xl border border-[#8198A8]/35 bg-[#0a141e]/90 p-4 text-xs leading-relaxed text-[#a8bccb] backdrop-blur-md">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B5EF75]" />
                    <div>
                      <p>{destination.seasonalNotice}</p>
                      {winterAlternatives.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <span className="text-[11px] text-white/80">Open in winter:</span>
                          {winterAlternatives.map((alt) => (
                            <button
                              key={alt.slug}
                              type="button"
                              onClick={() =>
                                onNavigate({
                                  page: 'destination',
                                  slug: alt.slug,
                                  initialSeason: 'winter',
                                })
                              }
                              className="cursor-pointer rounded-full border border-[#B5EF75]/40 bg-[#B5EF75]/12 px-2.5 py-0.5 text-[11px] text-[#B5EF75] hover:bg-[#B5EF75] hover:text-[#101820]"
                            >
                              {alt.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Thin Hero Metrics Bar */}
        <div className="relative z-10 border-t border-white/15 bg-[#07111a]/45 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-4 px-6 py-4 sm:grid-cols-4 sm:px-10 lg:px-14">
            <div className="flex items-center gap-3">
              <Mountain className="h-4 w-4 shrink-0 text-[#B5EF75]" />
              <div>
                <p className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                  Elevation
                </p>
                <p className="text-sm font-medium text-white">{destination.elevation}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Thermometer className="h-4 w-4 shrink-0 text-[#B5EF75]" />
              <div>
                <p className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                  {content.label} Temp
                </p>
                <p className="text-sm font-medium text-white">{content.temperature}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 shrink-0 text-[#B5EF75]" />
              <div>
                <p className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                  Tour Duration
                </p>
                <p className="text-sm font-medium text-white">{destination.tourDuration}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 shrink-0 text-[#B5EF75]" />
              <div>
                <p className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                  Starting From
                </p>
                <p className="font-mono text-sm font-medium text-white">
                  {formatPKR(destination.startingPricePKR)}{' '}
                  <span className="text-xs text-[#8198A8]">
                    ({formatUSD(destination.startingPriceUSD)})
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Editorial Content Container (animates gently when switching season) */}
      <div
        className={`mx-auto max-w-[1440px] space-y-20 px-6 py-16 transition-opacity duration-500 sm:space-y-24 sm:px-10 sm:py-24 lg:px-14 ${
          isTransitioning ? 'opacity-30' : 'opacity-100'
        }`}
      >
        {/* 2. Seasonal Overview, Highlights & 12-Month Availability Bar */}
        <section className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#B5EF75] uppercase">
                {content.label} Experience · {content.monthsLabel}
              </p>
            </div>

            <h2 className="mt-3 text-3xl leading-tight font-light tracking-[-0.02em] text-white sm:text-4xl">
              {destination.subtitle}
            </h2>

            <p className="mt-5 text-base leading-relaxed font-light text-white/85">
              {content.description}
            </p>

            <blockquote className="mt-6 border-l-2 border-[#B5EF75] pl-5 font-serif text-xl italic text-[#a8bccb]">
              “{content.storyNote}”
            </blockquote>

            {/* Travel Highlights */}
            <div className="mt-10">
              <h3 className="font-mono text-[11px] tracking-[0.22em] text-[#8198A8] uppercase">
                Travel Highlights
              </h3>
              <ul className="mt-4 space-y-3">
                {destination.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm font-light text-white/85">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B5EF75]/15 text-[#B5EF75]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Panel: Best Time & Seasonal Availability Calendar */}
          <div className="space-y-6 lg:col-span-5">
            <div className="wander-glass rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[11px] tracking-[0.22em] text-[#B5EF75] uppercase">
                  Seasonal Availability
                </h3>
                <span className="font-mono text-[10px] text-white/70">
                  {currentMonthName}:{' '}
                  <strong className="text-white">{getMonthStatusLabel(currentMonthStatus)}</strong>
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#a8bccb]">
                {destination.seasonalNotice}
              </p>

              {/* 12-Month Timeline Grid */}
              <div className="mt-5 grid grid-cols-6 gap-2 sm:grid-cols-12 lg:grid-cols-6">
                {MONTH_SHORT.map((m, idx) => {
                  const status = destination.monthlyStatus[idx];
                  const isNow = idx + 1 === currentMonth;
                  const barColor =
                    status === 'peak'
                      ? 'bg-[#B5EF75]'
                      : status === 'good'
                      ? 'bg-[#8198A8]'
                      : status === 'shoulder'
                      ? 'bg-white/30'
                      : 'bg-white/10';
                  return (
                    <div
                      key={m}
                      title={`${m}: ${getMonthStatusLabel(status)}`}
                      className={`rounded-lg border p-2 text-center ${
                        isNow
                          ? 'border-[#B5EF75] bg-[#B5EF75]/10'
                          : 'border-white/10 bg-[#0b151e]/70'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] ${
                          status === 'closed' ? 'text-white/35 line-through' : 'text-white/90'
                        }`}
                      >
                        {m}
                      </span>
                      <span className={`mt-1.5 block h-1 w-full rounded-full ${barColor}`} />
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] text-[#8198A8]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-[#B5EF75]" /> Peak
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-[#8198A8]" /> Ideal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-white/30" /> Shoulder
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-3 rounded-full bg-white/10" /> Closed
                </span>
              </div>

              {/* Open Winter Alternatives for Summer-Only High Peaks */}
              {winterAlternatives.length > 0 && (
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                    Recommended Winter Alternatives
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {winterAlternatives.map((alt) => (
                      <button
                        key={alt.slug}
                        type="button"
                        onClick={() =>
                          onNavigate({
                            page: 'destination',
                            slug: alt.slug,
                            initialSeason: 'winter',
                          })
                        }
                        className="cursor-pointer rounded-full border border-[#8198A8]/35 px-3 py-1 text-xs text-white/85 transition-colors hover:border-[#B5EF75] hover:text-[#B5EF75]"
                      >
                        {alt.name} (Winter) →
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#8198A8]/20 bg-[#14202b]/70 p-6 text-sm">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#8198A8] uppercase">
                Best Time to Visit
              </p>
              <p className="mt-1.5 font-light text-white">{destination.bestTimeToVisit}</p>

              <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-[#8198A8] uppercase">
                {content.label} Packing Note
              </p>
              <p className="mt-1.5 text-xs leading-relaxed font-light text-[#a8bccb]">
                {content.packingTip}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Seasonal Photo Gallery (Updates cleanly with Summer/Winter toggle) */}
        <section>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#B5EF75] uppercase">
                {content.label} Photography
              </p>
              <h2 className="mt-2 text-3xl font-light tracking-[-0.02em] text-white sm:text-4xl">
                Visual Gallery
              </h2>
            </div>

            {winterSupported && (
              <SeasonToggle
                season={activeSeason}
                onChange={handleSeasonSwitch}
                winterAvailability={destination.winterAvailability}
                summerLabel={destination.summer.label}
                winterLabel={destination.winter?.label}
                compact
              />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((photo, idx) => (
              <button
                key={photo.url}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl border border-[#8198A8]/20 bg-[#0b141c] text-left ${
                  idx === 0 && gallery.length >= 4 ? 'sm:col-span-2 aspect-[16/9]' : 'aspect-[16/11]'
                }`}
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="cinema-card-overlay absolute inset-0 opacity-80 transition-opacity group-hover:opacity-95" />
                <div className="absolute right-4 bottom-4 left-4">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#B5EF75] uppercase">
                    {photo.location}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs font-light text-white/90 sm:text-sm">
                    {photo.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Seasonal Video Film & Interactive Comparison (if dual season) */}
        <section className="space-y-12">
          <div className="overflow-hidden rounded-2xl border border-[#8198A8]/25 bg-[#0b141c]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#B5EF75] uppercase">
                  {content.label} Travel Film
                </p>
                <h3 className="mt-0.5 text-lg font-light text-white">
                  {content.secondaryVideoTitle ?? `${destination.name} — ${content.label} Reel`}
                </h3>
              </div>
              <span className="font-mono text-[10px] text-[#8198A8]">
                Autoplay Muted · Loop · HD/4K MP4
              </span>
            </div>
            <div className="aspect-[21/9] w-full min-h-[240px]">
              <CinematicVideo
                key={content.secondaryVideo ?? content.heroVideo}
                videoUrl={content.secondaryVideo ?? content.heroVideo}
                posterUrl={content.secondaryVideoPoster ?? content.heroPoster}
                alt={`${destination.name} ${content.label} video reel`}
                className="h-full w-full"
              />
            </div>
          </div>

          {winterSupported && destination.winter && (
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-[#8198A8] uppercase">
                    Interactive Split Comparison
                  </p>
                  <h3 className="mt-1 text-2xl font-light text-white">
                    {destination.summer.label} vs. {destination.winter.label} in {destination.name}
                  </h3>
                </div>
              </div>
              <SeasonComparison
                fixedDestination={destination}
                onNavigate={onNavigate}
                compactHeader
              />
            </div>
          )}
        </section>

        {/* 5. Dynamic Seasonal Activities */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#B5EF75] uppercase">
                Curated Experiences · {content.label}
              </p>
              <h2 className="mt-2 text-3xl font-light tracking-[-0.02em] text-white sm:text-4xl">
                Available {content.label} Activities
              </h2>
            </div>
            {winterSupported && (
              <SeasonToggle
                season={activeSeason}
                onChange={handleSeasonSwitch}
                winterAvailability={destination.winterAvailability}
                summerLabel={destination.summer.label}
                winterLabel={destination.winter?.label}
                compact
              />
            )}
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.activities.map((act, idx) => (
              <div
                key={act.title}
                className="rounded-2xl border border-[#8198A8]/20 bg-[#14202b]/65 p-6 transition-colors hover:border-[#B5EF75]/45"
              >
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
                  <span className="text-[#B5EF75]">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="text-[#8198A8]">
                    {act.duration} · {act.level}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-medium text-white">{act.title}</h3>
                <p className="mt-2 text-sm leading-relaxed font-light text-[#a8bccb]">
                  {act.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Curated Itinerary + Accommodations + Transportation */}
        <section className="grid gap-10 lg:grid-cols-12">
          {/* Day-by-Day Itinerary */}
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] tracking-[0.24em] text-[#B5EF75] uppercase">
              Suggested Route · {destination.tourDuration}
            </p>
            <h2 className="mt-2 text-3xl font-light text-white">Journey Outline</h2>
            <div className="mt-7 space-y-4">
              {destination.itinerary.map((step) => (
                <div
                  key={step.day}
                  className="rounded-2xl border border-[#8198A8]/20 bg-[#131f2a]/70 p-5"
                >
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#B5EF75] uppercase">
                    {step.day}
                  </p>
                  <h3 className="mt-1 text-base font-medium text-white">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed font-light text-[#a8bccb] sm:text-sm">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Accommodation & Transportation */}
          <div className="space-y-8 lg:col-span-6">
            <div>
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#8198A8] uppercase">
                Where You Stay
              </p>
              <h2 className="mt-2 text-3xl font-light text-white">Accommodation</h2>
              <div className="mt-6 space-y-3.5">
                {destination.accommodations.map((stay) => (
                  <div
                    key={stay.name}
                    className="flex items-start gap-4 rounded-2xl border border-[#8198A8]/20 bg-[#131f2a]/70 p-4.5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0c1620] text-[#B5EF75]">
                      <BedDouble className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-medium text-white">{stay.name}</h3>
                        <span className="rounded-full border border-[#8198A8]/30 px-2 py-0.5 font-mono text-[9px] tracking-wider text-[#B5EF75] uppercase">
                          {stay.tier}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] text-[#8198A8]">{stay.location}</p>
                      <p className="mt-1 text-xs font-light text-white/75">{stay.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#8198A8] uppercase">
                Getting There
              </p>
              <h2 className="mt-2 text-3xl font-light text-white">Transportation</h2>
              <div className="mt-6 space-y-4 rounded-2xl border border-[#8198A8]/20 bg-[#131f2a]/70 p-6 text-sm">
                <div className="flex items-start gap-3">
                  <Plane className="mt-0.5 h-4 w-4 shrink-0 text-[#B5EF75]" />
                  <div>
                    <p className="font-medium text-white">By Air</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#a8bccb]">
                      {destination.transport.byAir}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 border-t border-white/10 pt-4">
                  <Car className="mt-0.5 h-4 w-4 shrink-0 text-[#B5EF75]" />
                  <div>
                    <p className="font-medium text-white">By Road &amp; Local Transfers</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#a8bccb]">
                      {destination.transport.byRoad} {destination.transport.localTravel}
                    </p>
                  </div>
                </div>

                {/* International departures table from Karachi / Lahore / Islamabad */}
                {destination.transport.departures && (
                  <div className="border-t border-white/10 pt-4">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#B5EF75] uppercase">
                      Departures From Pakistan
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      {destination.transport.departures.map((dep) => {
                        const isSelected = dep.city === selectedDeparture;
                        return (
                          <button
                            key={dep.city}
                            type="button"
                            onClick={() => setSelectedDeparture(dep.city)}
                            className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                              isSelected
                                ? 'border-[#B5EF75] bg-[#B5EF75]/12'
                                : 'border-white/10 bg-[#0c1620] hover:border-white/30'
                            }`}
                          >
                            <p className="text-xs font-medium text-white">
                              {dep.city} ({dep.airportCode})
                            </p>
                            <p className="mt-1 font-mono text-xs text-[#B5EF75]">
                              {dep.flightDuration}
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#8198A8]">
                              {dep.routing} · {dep.frequency}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {destination.transport.visaNote && (
                  <p className="rounded-xl border border-[#8198A8]/20 bg-[#0b151e] px-3.5 py-2.5 text-xs text-[#a8bccb]">
                    <strong className="text-white">Visa Support:</strong>{' '}
                    {destination.transport.visaNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Interactive Location Map */}
        <section>
          <p className="font-mono text-[11px] tracking-[0.24em] text-[#B5EF75] uppercase">
            Coordinates &amp; Route
          </p>
          <h2 className="mt-2 mb-6 text-3xl font-light text-white sm:text-4xl">
            Interactive Location Map
          </h2>
          <DestinationLocationMap
            destination={destination}
            onNavigate={onNavigate}
            selectedDeparture={selectedDeparture}
            onSelectDeparture={setSelectedDeparture}
          />
          {destination.scope === 'pakistan' && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#8198A8]">
              <span>Switch gateway city:</span>
              {PAKISTAN_HUBS.map((h) => (
                <button
                  key={h.city}
                  type="button"
                  onClick={() => setSelectedDeparture(h.city)}
                  className={`cursor-pointer rounded-full border px-3 py-1 transition-colors ${
                    selectedDeparture === h.city
                      ? 'border-[#B5EF75] text-[#B5EF75]'
                      : 'border-white/15 text-white/70 hover:text-white'
                  }`}
                >
                  {h.city}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 8. Book Your Journey Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-[#8198A8]/25 bg-[#13202b] p-8 sm:p-12 lg:p-14">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url(${content.heroPoster})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0d1720] via-[#0d1720]/90 to-[#0d1720]/60" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#B5EF75] uppercase">
                Tailored {content.label} Expedition
              </p>
              <h2 className="mt-2 text-3xl font-light text-white sm:text-4xl">
                Ready to experience {destination.name}?
              </h2>
              <p className="mt-3 text-sm leading-relaxed font-light text-[#a8bccb]">
                Plan a private or small-group {destination.tourDuration.toLowerCase()} journey with
                curated stays, trusted local guides, and seamless departures from Karachi, Lahore,
                or Islamabad.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="btn-lime group px-8 py-4 text-sm tracking-wide"
              >
                <span>Book Your Journey</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'atlas' })}
                className="btn-outline-cinema px-6 py-4 text-sm"
              >
                <Compass className="h-4 w-4 text-[#B5EF75]" />
                <span>Explore Atlas</span>
              </button>
            </div>
          </div>
        </section>

        {/* 9. Related Destinations */}
        {related.length > 0 && (
          <section>
            <ScrollReveal>
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#8198A8] uppercase">
                Continue Exploring
              </p>
              <h2 className="mt-2 mb-8 text-3xl font-light text-white sm:text-4xl">
                Related Destinations
              </h2>
            </ScrollReveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((rel) => (
                <DestinationCard
                  key={rel.slug}
                  destination={rel}
                  seasonMode={activeSeason}
                  departureCity={rel.scope === 'international' ? selectedDeparture : undefined}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Photo Gallery Lightbox Modal */}
      {lightboxIdx !== null && gallery[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photograph viewer"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[92] flex items-center justify-center bg-[#050c13]/95 p-4 backdrop-blur-xl sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close gallery viewer"
            className="circle-nav-btn fixed top-5 right-5 z-10 h-11 w-11"
          >
            <X className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
            }}
            aria-label="Previous photograph"
            className="circle-nav-btn fixed top-1/2 left-4 z-10 h-11 w-11 -translate-y-1/2 sm:left-8"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl space-y-4"
          >
            <img
              src={gallery[lightboxIdx].url}
              alt={gallery[lightboxIdx].caption}
              className="max-h-[76vh] w-auto rounded-2xl border border-white/15 object-contain shadow-2xl"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
              <div>
                <p className="font-medium text-white">{gallery[lightboxIdx].caption}</p>
                <p className="mt-0.5 font-mono text-[10px] text-[#8198A8]">
                  {gallery[lightboxIdx].location} · Photo: {gallery[lightboxIdx].credit}
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#B5EF75]">
                {String(lightboxIdx + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % gallery.length);
            }}
            aria-label="Next photograph"
            className="circle-nav-btn fixed top-1/2 right-4 z-10 h-11 w-11 -translate-y-1/2 sm:right-8"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Booking Inquiry Slide-Over Drawer */}
      {bookingOpen && (
        <BookingModal
          destination={destination}
          season={activeSeason}
          defaultDeparture={selectedDeparture}
          onClose={() => setBookingOpen(false)}
        />
      )}
    </div>
  );
}
