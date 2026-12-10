import { useRef, useState } from 'react';
import { ArrowRight, MoveHorizontal, Snowflake, Sun } from 'lucide-react';
import { ALL_DESTINATIONS } from '../data';
import { AppRoute, Destination } from '../types/travel';

interface SeasonComparisonProps {
  onNavigate: (route: AppRoute) => void;
  fixedDestination?: Destination;
  compactHeader?: boolean;
}

const SHOWCASE_SLUGS = [
  'hunza-valley',
  'skardu',
  'swat-valley',
  'neelum-valley',
  'murree',
  'turkiye',
  'japan',
];

export function SeasonComparison({
  onNavigate,
  fixedDestination,
  compactHeader = false,
}: SeasonComparisonProps) {
  const candidates = fixedDestination
    ? [fixedDestination]
    : SHOWCASE_SLUGS.map((s) => ALL_DESTINATIONS.find((d) => d.slug === s)).filter(
        (d): d is Destination => Boolean(d && d.winter)
      );

  const [selectedSlug, setSelectedSlug] = useState(candidates[0]?.slug ?? 'hunza-valley');
  const [splitPct, setSplitPct] = useState(52);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const active =
    fixedDestination ??
    candidates.find((c) => c.slug === selectedSlug) ??
    candidates[0];

  if (!active || !active.winter) return null;

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(6, Math.min(94, raw)));
  };

  return (
    <div>
      {!compactHeader && (
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
              Two Worlds · One Destination
            </p>
            <h2 className="mt-3 text-3xl font-light tracking-[-0.02em] text-white sm:text-5xl">
              Summer vs. Winter <span className="font-serif italic text-[#8198A8]">Transformation</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed font-light text-[#8198A8] sm:text-base">
              Drag the horizon slider to witness how green alpine valleys, glacial lakes, and
              heritage towns transform completely with the changing seasons.
            </p>
          </div>

          {!fixedDestination && (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {candidates.map((dest) => {
                const isSelected = dest.slug === active.slug;
                return (
                  <button
                    key={dest.slug}
                    type="button"
                    onClick={() => {
                      setSelectedSlug(dest.slug);
                      setSplitPct(50);
                    }}
                    className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                      isSelected
                        ? 'border-[#B5EF75] bg-[#B5EF75] text-[#101820]'
                        : 'border-[#8198A8]/30 bg-[#14202b]/70 text-white/75 hover:border-white/45 hover:text-white'
                    }`}
                  >
                    {dest.name.replace(' Valley', '')}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Interactive Split-Screen Image Comparison */}
      <div
        ref={frameRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="group relative aspect-[16/10] w-full cursor-ew-resize overflow-hidden rounded-2xl border border-[#8198A8]/25 bg-[#0c141c] select-none sm:aspect-[21/10]"
      >
        {/* Base Layer: Winter (Right side) */}
        <img
          src={active.winter.heroPoster}
          alt={`${active.name} in ${active.winter.label}`}
          draggable={false}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050f19]/80 via-transparent to-[#050f19]/25" />

        {/* Clipped Overlay Layer: Summer (Left side) */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <img
            src={active.summer.heroPoster}
            alt={`${active.name} in ${active.summer.label}`}
            draggable={false}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050f19]/80 via-transparent to-[#050f19]/25" />
        </div>

        {/* Summer Label (Top Left) */}
        <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B5EF75]/45 bg-[#07111a]/75 px-3.5 py-1.5 text-xs font-medium text-[#B5EF75] backdrop-blur-md">
            <Sun className="h-3.5 w-3.5" />
            <span>{active.summer.label}</span>
            <span className="hidden font-mono text-[10px] text-white/75 sm:inline">
              · {active.summer.temperature}
            </span>
          </div>
        </div>

        {/* Winter Label (Top Right) */}
        <div className="pointer-events-none absolute top-4 right-4 sm:top-6 sm:right-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8198A8]/55 bg-[#07111a]/75 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            <Snowflake className="h-3.5 w-3.5 text-[#a8bccb]" />
            <span>{active.winter.label}</span>
            <span className="hidden font-mono text-[10px] text-[#a8bccb] sm:inline">
              · {active.winter.temperature}
            </span>
          </div>
        </div>

        {/* Bottom Caption Summaries */}
        <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4 sm:right-6 sm:bottom-6 sm:left-6">
          <div
            className="max-w-xs transition-opacity duration-200"
            style={{ opacity: splitPct > 22 ? 1 : 0 }}
          >
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#B5EF75] uppercase">
              {active.summer.monthsLabel}
            </p>
            <p className="mt-0.5 text-xs font-light text-white/90 sm:text-sm">
              {active.summer.atmosphereTag}
            </p>
          </div>

          <div
            className="max-w-xs text-right transition-opacity duration-200"
            style={{ opacity: splitPct < 78 ? 1 : 0 }}
          >
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#a8bccb] uppercase">
              {active.winter.monthsLabel}
            </p>
            <p className="mt-0.5 text-xs font-light text-white/90 sm:text-sm">
              {active.winter.atmosphereTag}
            </p>
          </div>
        </div>

        {/* Vertical Hairline & Circular Drag Handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-[#B5EF75] shadow-[0_0_16px_rgba(181,239,117,0.8)]"
          style={{ left: `${splitPct}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#B5EF75] bg-[#101820]/90 text-[#B5EF75] shadow-[0_0_25px_rgba(181,239,117,0.4)] backdrop-blur-md">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Accessible range control for keyboard users */}
        <input
          type="range"
          min={6}
          max={94}
          value={Math.round(splitPct)}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          aria-label={`Compare ${active.name} summer and winter scenery`}
          className="sr-only"
        />
      </div>

      {/* Bottom quick-jump row (only in home showcase mode) */}
      {!fixedDestination && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#8198A8]">
            <span className="font-medium text-white">{active.name}</span>
            <span>·</span>
            <span>{active.region}</span>
            <span>·</span>
            <span className="font-mono">{active.elevation}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onNavigate({ page: 'destination', slug: active.slug, initialSeason: 'summer' })
              }
              className="btn-outline-cinema px-4 py-2 text-xs"
            >
              <Sun className="h-3.5 w-3.5 text-[#B5EF75]" />
              <span>Open {active.summer.label}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate({ page: 'destination', slug: active.slug, initialSeason: 'winter' })
              }
              className="btn-lime px-4 py-2 text-xs"
            >
              <Snowflake className="h-3.5 w-3.5" />
              <span>Open {active.winter.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
