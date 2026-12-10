import { TouchEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Pause,
  Play,
  Snowflake,
  Sun,
} from 'lucide-react';
import { SLIDER_DESTINATIONS } from '../data';
import { AppRoute, Season } from '../types/travel';
import { getSeasonalContent, supportsWinterExperience } from '../utils/season';
import { CinematicVideo } from './CinematicVideo';
import { useReducedMotion } from '../hooks/usePreferences';

interface HeroDestinationSliderProps {
  globalSeason: Season;
  onSeasonChange: (season: Season) => void;
  onNavigate: (route: AppRoute) => void;
  onScrollToExplore: () => void;
}

const SLIDE_DURATION_MS = 8500;

export function HeroDestinationSlider({
  globalSeason,
  onSeasonChange,
  onNavigate,
  onScrollToExplore,
}: HeroDestinationSliderProps) {
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isPaused, setIsPaused] = useState(reducedMotion);
  const [progress, setProgress] = useState(0);

  const touchStartX = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const slides = SLIDER_DESTINATIONS;
  const activeDest = slides[activeIndex];
  const { season: effectiveSeason, content: activeContent, isFallback } = getSeasonalContent(
    activeDest,
    globalSeason
  );

  const goToSlide = useCallback(
    (nextIndex: number, dir?: 'next' | 'prev') => {
      const normalized = ((nextIndex % slides.length) + slides.length) % slides.length;
      setDirection(dir ?? (normalized >= activeIndex ? 'next' : 'prev'));
      setActiveIndex(normalized);
      elapsedRef.current = 0;
      setProgress(0);
    },
    [activeIndex, slides.length]
  );

  const nextSlide = useCallback(() => {
    goToSlide(activeIndex + 1, 'next');
  }, [activeIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(activeIndex - 1, 'prev');
  }, [activeIndex, goToSlide]);

  // Smooth automatic slide timer with accurate progress bar
  useEffect(() => {
    if (isPaused || reducedMotion) {
      lastFrameRef.current = null;
      return;
    }
    let rafId = 0;
    const step = (now: number) => {
      if (lastFrameRef.current !== null) {
        elapsedRef.current += now - lastFrameRef.current;
      }
      lastFrameRef.current = now;
      const pct = Math.min(elapsedRef.current / SLIDE_DURATION_MS, 1);
      setProgress(pct);

      if (pct >= 1) {
        elapsedRef.current = 0;
        setProgress(0);
        setDirection('next');
        setActiveIndex((prev) => (prev + 1) % slides.length);
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, reducedMotion, slides.length]);

  // Keyboard navigation when focused on page
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (window.scrollY > window.innerHeight * 0.65) return;
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextSlide, prevSlide]);

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 55) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  // Circular ring circumference for play/pause indicator
  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);

  return (
    <section
      aria-label="Featured Pakistani Destinations"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#101820]"
    >
      {/* Full-screen cinematic slide backgrounds with smooth horizontal translation & fade */}
      <div className="absolute inset-0">
        {slides.map((dest, idx) => {
          const isCurrent = idx === activeIndex;
          const isNeighbor =
            idx === (activeIndex + 1) % slides.length ||
            idx === (activeIndex - 1 + slides.length) % slides.length;
          const { content } = getSeasonalContent(dest, globalSeason);

          const offsetClass = isCurrent
            ? 'translate-x-0 scale-100 opacity-100 z-10'
            : direction === 'next'
            ? '-translate-x-8 scale-[1.03] opacity-0 z-0 pointer-events-none'
            : 'translate-x-8 scale-[1.03] opacity-0 z-0 pointer-events-none';

          return (
            <div
              key={`${dest.slug}-${content.heroVideo}`}
              className={`absolute inset-0 transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${offsetClass}`}
              aria-hidden={!isCurrent}
            >
              {(isCurrent || isNeighbor) && (
                <CinematicVideo
                  videoUrl={content.heroVideo}
                  posterUrl={content.heroPoster}
                  alt={`${dest.name} — ${content.atmosphereTag}`}
                  active={isCurrent}
                  priority={idx === 0}
                  paused={isPaused}
                  className="h-full w-full"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Atmospheric dark overlay (adapts gently between Summer & Winter) */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 transition-all duration-700 ${
          effectiveSeason === 'winter' ? 'cinema-overlay-winter' : 'cinema-overlay'
        }`}
      />

      {/* Spacer for fixed top navbar */}
      <div className="h-20 sm:h-24" />

      {/* Main Left-Aligned Editorial Hero Content + Right Circular Controls */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 py-10 sm:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          {/* Left-Aligned Large Travelshift Typography */}
          <div
            key={`${activeDest.slug}-${effectiveSeason}`}
            className={`max-w-2xl ${
              direction === 'next' ? 'animate-slide-next' : 'animate-slide-prev'
            }`}
          >
            {/* Eyebrow Metadata + Quick Season Pill */}
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.22em] text-[#B5EF75] uppercase">
                <MapPin className="h-3.5 w-3.5" />
                {activeDest.region}
              </span>
              <span className="h-3 w-px bg-white/30" />
              <span className="font-mono text-[11px] tracking-[0.18em] text-white/75 uppercase">
                {activeDest.elevation}
              </span>
              <span className="h-3 w-px bg-white/30" />
              <span className="font-mono text-[11px] tracking-[0.16em] text-[#a8bccb] uppercase">
                {activeContent.temperature}
              </span>
            </div>

            {/* Large Minimal Left-Aligned Title */}
            <h1 className="text-[clamp(2.85rem,6.8vw,5.9rem)] leading-[1.01] font-light tracking-[-0.03em] text-white">
              {activeDest.name}
            </h1>

            {/* Concise Atmospheric Description */}
            <p className="mt-4 max-w-xl text-base leading-relaxed font-light text-white/85 sm:text-lg">
              {activeContent.headline}
            </p>

            {/* Realistic Seasonal Availability Note if winter closed */}
            {isFallback && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#8198A8]/35 bg-[#08131d]/70 px-3.5 py-1 text-xs text-[#a8bccb] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B5EF75]" />
                Showing Summer ({activeDest.summer.monthsLabel}) — high-altitude winter access closed
              </p>
            )}

            {/* Primary CTA + Quick Season Mode Toggle */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'destination',
                    slug: activeDest.slug,
                    initialSeason: effectiveSeason,
                  })
                }
                className="btn-lime group px-7 py-3.5 text-sm tracking-wide"
              >
                <span>See This Journey</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              {/* Minimal inline Summer / Winter switcher */}
              <div
                className="inline-flex items-center rounded-full border border-white/25 bg-[#050f19]/45 p-1 backdrop-blur-md"
                role="group"
                aria-label="Preview slider season"
              >
                <button
                  type="button"
                  onClick={() => onSeasonChange('summer')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
                    globalSeason === 'summer'
                      ? 'bg-white text-[#101820]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>Summer</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSeasonChange('winter')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
                    globalSeason === 'winter'
                      ? 'bg-[#8198A8] text-[#101820]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Snowflake className="h-3.5 w-3.5" />
                  <span>
                    {activeDest.winterAvailability === 'mild-winter' ? 'Cool' : 'Winter'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Circular Animated Navigation Controls */}
          <div className="flex items-center gap-3 self-start lg:self-end">
            <span className="mr-2 hidden font-mono text-xs tracking-[0.2em] text-white/70 sm:inline">
              <strong className="font-medium text-white">
                {String(activeIndex + 1).padStart(2, '0')}
              </strong>{' '}
              / {String(slides.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous destination"
              className="circle-nav-btn h-12 w-12 sm:h-13 sm:w-13"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>

            {/* Circular Pause/Resume button with animated SVG progress ring */}
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume automatic transitions' : 'Pause automatic transitions'}
              className="circle-nav-btn h-12 w-12 sm:h-13 sm:w-13"
            >
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <circle
                  cx="24"
                  cy="24"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(181, 239, 117, 0.85)"
                  strokeWidth="1.5"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={isPaused ? ringCircumference : ringOffset}
                  strokeLinecap="round"
                />
              </svg>
              {isPaused ? (
                <Play className="ml-0.5 h-3.5 w-3.5" strokeWidth={1.8} />
              ) : (
                <Pause className="h-3.5 w-3.5" strokeWidth={1.8} />
              )}
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next destination"
              className="circle-nav-btn h-12 w-12 sm:h-13 sm:w-13"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Thin Timeline Indicators */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 pb-7 sm:px-10 lg:px-14">
        <div className="flex items-end gap-4">
          <div className="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-8 sm:gap-3">
            {slides.map((slide, idx) => {
              const isCurrent = idx === activeIndex;
              const isDone = idx < activeIndex;
              const barWidth = isCurrent ? `${Math.round(progress * 100)}%` : isDone ? '100%' : '0%';
              const winterReady = supportsWinterExperience(slide);
              return (
                <button
                  key={slide.slug}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.name}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  className="group cursor-pointer pt-2 text-left focus:outline-none"
                >
                  <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/25 transition-all group-hover:bg-white/45">
                    <div
                      className={`h-full rounded-full ${
                        isCurrent ? 'bg-[#B5EF75]' : isDone ? 'bg-white/65' : 'bg-transparent'
                      }`}
                      style={{
                        width: barWidth,
                        transition: isCurrent ? 'none' : 'width 0.4s ease',
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-1">
                    <span
                      className={`truncate text-[10px] tracking-[0.14em] uppercase transition-colors ${
                        isCurrent
                          ? 'font-medium text-white'
                          : 'text-white/50 group-hover:text-white/85'
                      }`}
                    >
                      <span className="mr-1.5 font-mono text-[#B5EF75]/90">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="hidden xl:inline">{slide.name.replace(' National Park', '')}</span>
                    </span>
                    {globalSeason === 'winter' && !winterReady && (
                      <span
                        className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-[#8198A8]/70 xl:inline-block"
                        title="Summer-only destination"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subtle circular scroll-down anchor */}
          <button
            type="button"
            onClick={onScrollToExplore}
            aria-label="Scroll to explore destinations"
            className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/70 transition-all hover:border-[#B5EF75] hover:text-[#B5EF75] md:inline-flex"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
