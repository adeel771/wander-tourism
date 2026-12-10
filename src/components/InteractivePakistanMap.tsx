import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Minus,
  Plus,
  RotateCcw,
  Snowflake,
  Sun,
} from 'lucide-react';
import { PAKISTAN_DESTINATIONS, PAKISTAN_HUBS } from '../data';
import { PAKISTAN_BORDER, PAKISTAN_NEIGHBORS } from '../data/pakistanBoundary';
import { AppRoute, DepartureCity, Destination, Season } from '../types/travel';
import {
  getSeasonalBadgeLabel,
  getSeasonalContent,
  supportsWinterExperience,
} from '../utils/season';

interface InteractivePakistanMapProps {
  onNavigate: (route: AppRoute) => void;
  defaultSeason?: Season;
  showHeader?: boolean;
}

const MAP_W = 860;
const MAP_H = 620;
const MIN_LON = 58.6;
const MAX_LON = 79.8;
const MIN_LAT = 22.4;
const MAX_LAT = 38.6;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - MIN_LON) / (MAX_LON - MIN_LON)) * MAP_W;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * MAP_H;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function coordsToPath(coords: [number, number][], close = true): string {
  if (coords.length === 0) return '';
  return (
    coords
      .map(([lon, lat], i) => {
        const [x, y] = project(lon, lat);
        return `${i === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + (close ? ' Z' : '')
  );
}

// Approximate geographic trace of the Indus River from Skardu to the Arabian Sea
const INDUS_RIVER: [number, number][] = [
  [76.8, 34.8],
  [75.63, 35.3],
  [74.6, 35.75],
  [73.8, 35.4],
  [72.9, 34.2],
  [72.2, 33.4],
  [71.5, 32.2],
  [70.9, 30.2],
  [69.7, 28.5],
  [68.85, 27.7],
  [68.15, 27.32],
  [68.3, 25.4],
  [67.5, 24.1],
];

const HUNZA_RIVER: [number, number][] = [
  [75.35, 36.82],
  [74.88, 36.42],
  [74.65, 36.31],
  [74.35, 35.9],
  [74.6, 35.75],
];

const REGIONS = [
  'All',
  'Gilgit-Baltistan',
  'Khyber Pakhtunkhwa',
  'Azad Kashmir',
  'Punjab',
  'Sindh',
  'Balochistan',
] as const;

export function InteractivePakistanMap({
  onNavigate,
  defaultSeason = 'summer',
  showHeader = true,
}: InteractivePakistanMapProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>('hunza-valley');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [season, setSeason] = useState<Season>(defaultSeason);
  const [hubCity, setHubCity] = useState<DepartureCity>('Islamabad');
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: MAP_W, h: MAP_H });
  const [dragOrigin, setDragOrigin] = useState<{ clientX: number; clientY: number; vx: number; vy: number } | null>(null);

  const pakistanPath = useMemo(() => coordsToPath(PAKISTAN_BORDER, true), []);
  const indusPath = useMemo(() => coordsToPath(INDUS_RIVER, false), []);
  const hunzaPath = useMemo(() => coordsToPath(HUNZA_RIVER, false), []);
  const neighborPaths = useMemo(
    () =>
      PAKISTAN_NEIGHBORS.map((n) => ({
        id: n.id,
        name: n.name,
        paths: n.polygons.map((p) => coordsToPath(p, true)),
      })),
    []
  );

  const visibleDestinations = useMemo(
    () =>
      regionFilter === 'All'
        ? PAKISTAN_DESTINATIONS
        : PAKISTAN_DESTINATIONS.filter((d) => d.region === regionFilter),
    [regionFilter]
  );

  const activeDest: Destination =
    PAKISTAN_DESTINATIONS.find((d) => d.slug === (hoveredSlug ?? selectedSlug)) ??
    PAKISTAN_DESTINATIONS[0];

  const { season: effectiveSeason, content: activeContent, isFallback } = getSeasonalContent(
    activeDest,
    season
  );

  const activeHub = PAKISTAN_HUBS.find((h) => h.city === hubCity) ?? PAKISTAN_HUBS[2];
  const [hubX, hubY] = project(activeHub.lng, activeHub.lat);
  const [destX, destY] = project(activeDest.coordinates.lng, activeDest.coordinates.lat);

  // Smooth curved quadratic route arc between departure hub and selected destination
  const midX = (hubX + destX) / 2;
  const midY = (hubY + destY) / 2 - Math.min(85, Math.hypot(destX - hubX, destY - hubY) * 0.24);
  const routeArc = `M${hubX},${hubY} Q${midX.toFixed(1)},${midY.toFixed(1)} ${destX},${destY}`;

  const clampBox = (x: number, y: number, w: number, h: number) => ({
    x: Math.max(0, Math.min(MAP_W - w, x)),
    y: Math.max(0, Math.min(MAP_H - h, y)),
    w,
    h,
  });

  const handleZoomNorth = () => {
    const [cx, cy] = project(73.9, 35.35);
    const w = MAP_W * 0.42;
    const h = MAP_H * 0.42;
    setViewBox(clampBox(cx - w / 2, cy - h / 2, w, h));
  };

  const handleZoomSouth = () => {
    const [cx, cy] = project(67.2, 26.8);
    const w = MAP_W * 0.58;
    const h = MAP_H * 0.58;
    setViewBox(clampBox(cx - w / 2, cy - h / 2, w, h));
  };

  const handleStepZoom = (factor: number) => {
    setViewBox((prev) => {
      const nextW = Math.max(MAP_W * 0.34, Math.min(MAP_W, prev.w * factor));
      const nextH = (nextW / MAP_W) * MAP_H;
      const cx = prev.x + prev.w / 2;
      const cy = prev.y + prev.h / 2;
      return clampBox(cx - nextW / 2, cy - nextH / 2, nextW, nextH);
    });
  };

  const handleResetView = () => {
    setViewBox({ x: 0, y: 0, w: MAP_W, h: MAP_H });
    setRegionFilter('All');
  };

  const isZoomed = viewBox.w < MAP_W - 10;
  const scaleRatio = viewBox.w / MAP_W;

  return (
    <div>
      {showHeader && (
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
              Interactive Cartography
            </p>
            <h2 className="mt-3 text-3xl font-light tracking-[-0.02em] text-white sm:text-5xl">
              Explore the <span className="font-serif italic text-[#8198A8]">Pakistan Atlas</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed font-light text-[#8198A8] sm:text-base">
              Select any of our 16 destinations from the Arabian Sea to Khunjerab Pass, inspect
              routes from Karachi, Lahore, or Islamabad, and preview seasonal conditions.
            </p>
          </div>

          {/* Season + Hub controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[#8198A8]/30 bg-[#14202b]/80 p-1 text-xs">
              <button
                type="button"
                onClick={() => setSeason('summer')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
                  season === 'summer' ? 'bg-[#B5EF75] text-[#101820]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Summer
              </button>
              <button
                type="button"
                onClick={() => setSeason('winter')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
                  season === 'winter' ? 'bg-[#8198A8] text-[#101820]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Snowflake className="h-3.5 w-3.5" />
                Winter
              </button>
            </div>

            <button
              type="button"
              onClick={handleZoomNorth}
              className="btn-outline-cinema px-3.5 py-2 text-xs"
            >
              <Compass className="h-3.5 w-3.5 text-[#B5EF75]" />
              <span>North Peaks</span>
            </button>
            <button
              type="button"
              onClick={handleZoomSouth}
              className="btn-outline-cinema px-3.5 py-2 text-xs"
            >
              <span>South &amp; Coast</span>
            </button>
          </div>
        </div>
      )}

      {/* Region Filter Pills (+ compact controls when embedded without main header) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {REGIONS.map((reg) => {
            const active = regionFilter === reg;
            return (
              <button
                key={reg}
                type="button"
                onClick={() => setRegionFilter(reg)}
                className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                  active
                    ? 'border-[#B5EF75] bg-[#B5EF75]/15 text-[#B5EF75]'
                    : 'border-[#8198A8]/25 bg-[#121d27]/60 text-white/70 hover:border-white/40 hover:text-white'
                }`}
              >
                {reg}
              </button>
            );
          })}
        </div>

        {!showHeader && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-[#8198A8]/30 bg-[#14202b]/80 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSeason('summer')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-medium transition-all ${
                  season === 'summer' ? 'bg-[#B5EF75] text-[#101820]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Sun className="h-3 w-3" />
                Summer
              </button>
              <button
                type="button"
                onClick={() => setSeason('winter')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-medium transition-all ${
                  season === 'winter' ? 'bg-[#8198A8] text-[#101820]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Snowflake className="h-3 w-3" />
                Winter
              </button>
            </div>
            <button
              type="button"
              onClick={handleZoomNorth}
              className="btn-outline-cinema px-3 py-1.5 text-xs"
            >
              North Peaks
            </button>
            <button
              type="button"
              onClick={handleZoomSouth}
              className="btn-outline-cinema px-3 py-1.5 text-xs"
            >
              South &amp; Coast
            </button>
          </div>
        )}
      </div>

      {/* Main Map + Side Destination Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive SVG Geographic Map */}
        <div className="relative overflow-hidden rounded-2xl border border-[#8198A8]/25 bg-[#0b151e] lg:col-span-8">
          {/* Top-left departure hub selector */}
          <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-[#0a141d]/80 px-2 py-1.5 text-[11px] backdrop-blur-md">
            <span className="px-2 font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
              Route from:
            </span>
            {PAKISTAN_HUBS.map((h) => (
              <button
                key={h.city}
                type="button"
                onClick={() => setHubCity(h.city)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-all ${
                  hubCity === h.city
                    ? 'bg-[#B5EF75] font-medium text-[#101820]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {h.city}
              </button>
            ))}
          </div>

          {/* Top-right zoom buttons */}
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleStepZoom(0.75)}
              aria-label="Zoom in map"
              className="circle-nav-btn h-8 w-8"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStepZoom(1.33)}
              aria-label="Zoom out map"
              className="circle-nav-btn h-8 w-8"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset map view"
              className="circle-nav-btn h-8 w-8"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <svg
            viewBox={`${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`}
            onPointerDown={(e) => {
              if (!isZoomed) return;
              setDragOrigin({ clientX: e.clientX, clientY: e.clientY, vx: viewBox.x, vy: viewBox.y });
            }}
            onPointerMove={(e) => {
              if (!dragOrigin) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const dx = ((e.clientX - dragOrigin.clientX) / rect.width) * viewBox.w;
              const dy = ((e.clientY - dragOrigin.clientY) / rect.height) * viewBox.h;
              setViewBox((prev) => clampBox(dragOrigin.vx - dx, dragOrigin.vy - dy, prev.w, prev.h));
            }}
            onPointerUp={() => setDragOrigin(null)}
            onPointerLeave={() => setDragOrigin(null)}
            className={`h-[420px] w-full select-none sm:h-[520px] ${
              isZoomed ? (dragOrigin ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
            role="img"
            aria-label="Interactive geographic map of Pakistan with 16 tourism destinations"
          >
            <defs>
              <radialGradient id="pakSeaGrad" cx="35%" cy="92%" r="75%">
                <stop offset="0%" stopColor="#173349" />
                <stop offset="60%" stopColor="#0e1e2b" />
                <stop offset="100%" stopColor="#08121a" />
              </radialGradient>
              <linearGradient id="pakLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={season === 'winter' ? '#364f63' : '#26414d'} />
                <stop offset="55%" stopColor="#1f3544" />
                <stop offset="100%" stopColor="#192a36" />
              </linearGradient>
              <filter id="limeGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width={MAP_W} height={MAP_H} fill="url(#pakSeaGrad)" />

            <g>
              {/* Coordinate graticule */}
              {[60, 64, 68, 72, 76].map((lon) => {
                const [x] = project(lon, 30);
                return (
                  <g key={`lon-${lon}`}>
                    <line
                      x1={x}
                      y1={0}
                      x2={x}
                      y2={MAP_H}
                      stroke="rgba(129,152,168,0.1)"
                      strokeDasharray="3 6"
                    />
                    <text
                      x={x + 4}
                      y={MAP_H - 10}
                      fill="rgba(129,152,168,0.45)"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {lon}°E
                    </text>
                  </g>
                );
              })}
              {[24, 28, 32, 36].map((lat) => {
                const [, y] = project(68, lat);
                return (
                  <g key={`lat-${lat}`}>
                    <line
                      x1={0}
                      y1={y}
                      x2={MAP_W}
                      y2={y}
                      stroke="rgba(129,152,168,0.1)"
                      strokeDasharray="3 6"
                    />
                    <text
                      x={10}
                      y={y - 5}
                      fill="rgba(129,152,168,0.45)"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {lat}°N
                    </text>
                  </g>
                );
              })}

              {/* Neighboring countries context */}
              {neighborPaths.map((n) =>
                n.paths.map((d, i) => (
                  <path
                    key={`${n.id}-${i}`}
                    d={d}
                    fill="#111d28"
                    stroke="rgba(129,152,168,0.18)"
                    strokeWidth="0.9"
                  />
                ))
              )}

              {/* Pakistan glowing boundary & landform */}
              <path
                d={pakistanPath}
                fill="url(#pakLandGrad)"
                stroke="#B5EF75"
                strokeWidth="2.1"
                strokeOpacity="0.88"
                filter="url(#limeGlow)"
              />

              {/* Indus & Hunza River traces */}
              <path
                d={indusPath}
                fill="none"
                stroke="rgba(129, 185, 218, 0.42)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d={hunzaPath}
                fill="none"
                stroke="rgba(129, 185, 218, 0.38)"
                strokeWidth="1.1"
                strokeLinecap="round"
              />

              {/* Subtle geographic labels */}
              <text
                x={project(64.5, 23.4)[0]}
                y={project(64.5, 23.4)[1]}
                fill="rgba(129,152,168,0.55)"
                fontSize="11"
                letterSpacing="4"
                fontFamily="JetBrains Mono, monospace"
              >
                ARABIAN SEA
              </text>
              <text
                x={project(74.8, 37.55)[0]}
                y={project(74.8, 37.55)[1]}
                fill="rgba(181,239,117,0.65)"
                fontSize="9"
                letterSpacing="2.5"
                fontFamily="JetBrains Mono, monospace"
              >
                KARAKORAM
              </text>

              {/* Active curved route arc from selected departure hub */}
              <path
                d={routeArc}
                fill="none"
                stroke="#B5EF75"
                strokeWidth="1.7"
                strokeDasharray="6 6"
                className="animate-dash-flow"
                opacity="0.85"
              />

              {/* Departure hub square marker */}
              <g transform={`translate(${hubX}, ${hubY})`}>
                <rect
                  x="-4.5"
                  y="-4.5"
                  width="9"
                  height="9"
                  transform="rotate(45)"
                  fill="#101820"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
              </g>

              {/* Destination Pins */}
              {visibleDestinations.map((dest) => {
                const [x, y] = project(dest.coordinates.lng, dest.coordinates.lat);
                const isSelected = dest.slug === activeDest.slug;
                const winterClosed = season === 'winter' && !supportsWinterExperience(dest);

                return (
                  <g
                    key={dest.slug}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => setSelectedSlug(dest.slug)}
                    onMouseEnter={() => setHoveredSlug(dest.slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        r={13 * Math.max(0.55, scaleRatio)}
                        fill="none"
                        stroke="#B5EF75"
                        strokeWidth={1.4 * Math.max(0.6, scaleRatio)}
                        opacity="0.75"
                      />
                    )}
                    <circle
                      r={(isSelected ? 6.2 : 4.4) * Math.max(0.55, scaleRatio)}
                      fill={
                        isSelected
                          ? '#B5EF75'
                          : winterClosed
                          ? 'rgba(129,152,168,0.45)'
                          : season === 'winter' && dest.winterAvailability === 'snow'
                          ? '#d8ecfa'
                          : '#8198A8'
                      }
                      stroke="#101820"
                      strokeWidth={1.4 * Math.max(0.6, scaleRatio)}
                    />
                    {(isSelected ||
                      isZoomed ||
                      ['gwadar', 'mohenjo-daro', 'lahore', 'hunza-valley', 'chitral'].includes(
                        dest.slug
                      )) && (
                      <text
                        x={
                          (dest.slug === 'chitral' ||
                          dest.slug === 'kalash-valley' ||
                          dest.slug === 'swat-valley' ||
                          dest.slug === 'shogran'
                            ? -8
                            : 8) * Math.max(0.58, scaleRatio)
                        }
                        y={
                          (dest.slug === 'hunza-valley' || dest.slug === 'khunjerab-pass'
                            ? -6
                            : dest.slug === 'kalash-valley' || dest.slug === 'deosai-national-park'
                            ? 10
                            : 3) * Math.max(0.58, scaleRatio)
                        }
                        textAnchor={
                          dest.slug === 'chitral' ||
                          dest.slug === 'kalash-valley' ||
                          dest.slug === 'swat-valley' ||
                          dest.slug === 'shogran'
                            ? 'end'
                            : 'start'
                        }
                        fill={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.78)'}
                        fontSize={(isSelected ? 11 : 9.5) * Math.max(0.58, scaleRatio)}
                        fontWeight={isSelected ? '600' : '400'}
                        style={{
                          paintOrder: 'stroke',
                          stroke: 'rgba(8,16,24,0.9)',
                          strokeWidth: `${2.8 * Math.max(0.6, scaleRatio)}px`,
                        }}
                      >
                        {dest.name.replace(' National Park', '').replace(' Valley', '')}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Bottom-left subtle legend */}
          <div className="absolute bottom-3 left-4 flex flex-wrap items-center gap-4 text-[10px] text-[#8198A8]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#B5EF75]" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#8198A8]" />
              {season === 'winter' ? 'Closed / Summer Only' : 'Destination'}
            </span>
            {season === 'winter' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#d8ecfa]" />
                Open Snow Winter
              </span>
            )}
          </div>
        </div>

        {/* Right Side Selected Destination Detail Card */}
        <div className="wander-glass flex flex-col overflow-hidden rounded-2xl lg:col-span-4">
          <div className="relative h-52 w-full overflow-hidden">
            <img
              key={activeContent.heroPoster}
              src={activeContent.heroPoster}
              alt={activeDest.name}
              className="h-full w-full object-cover transition-transform duration-700"
            />
            <div className="cinema-card-overlay absolute inset-0" />
            <div className="absolute top-3.5 left-3.5">
              <span className="rounded-full border border-white/20 bg-[#08121b]/75 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#B5EF75] uppercase backdrop-blur-md">
                {getSeasonalBadgeLabel(activeDest)}
              </span>
            </div>
            <div className="absolute right-4 bottom-3.5 left-4">
              <p className="font-mono text-[10px] tracking-[0.18em] text-white/75 uppercase">
                {activeDest.region} · {activeDest.elevation}
              </p>
              <h3 className="mt-0.5 text-2xl font-light text-white">{activeDest.name}</h3>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <p className="font-mono text-[11px] text-[#8198A8]">
                {activeDest.coordinates.display}
              </p>
              <p className="mt-3 text-sm leading-relaxed font-light text-white/80">
                {activeContent.description.slice(0, 175)}...
              </p>

              {isFallback && (
                <p className="mt-3 rounded-xl border border-[#8198A8]/25 bg-[#0c1620] px-3 py-2 text-xs text-[#a8bccb]">
                  Closed during winter months — displaying peak {activeDest.summer.label} (
                  {activeDest.summer.monthsLabel}).
                </p>
              )}

              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <dt className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                    Temperature
                  </dt>
                  <dd className="mt-0.5 font-medium text-white">{activeContent.temperature}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                    Duration
                  </dt>
                  <dd className="mt-0.5 font-medium text-white">{activeDest.tourDuration}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                    Nearest Gateway
                  </dt>
                  <dd className="mt-0.5 text-white/85">{activeDest.transport.nearestHub}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'destination',
                    slug: activeDest.slug,
                    initialSeason: effectiveSeason,
                  })
                }
                className="btn-lime w-full py-3 text-sm"
              >
                <span>Explore {activeDest.name}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Quick pin pills for fast keyboard/mobile browsing */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-1">
                {visibleDestinations.map((d) => (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => setSelectedSlug(d.slug)}
                    className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10px] transition-colors ${
                      d.slug === activeDest.slug
                        ? 'bg-white/15 text-[#B5EF75]'
                        : 'text-[#8198A8] hover:text-white'
                    }`}
                  >
                    {d.name.replace(' Valley', '').replace(' National Park', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
