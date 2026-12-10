import { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry, Position } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ArrowRight, Plane } from 'lucide-react';
import { INTERNATIONAL_DESTINATIONS, PAKISTAN_HUBS } from '../data';
import { AppRoute, DepartureCity } from '../types/travel';

interface GlobalRoutesMapProps {
  departureCity: DepartureCity;
  onDepartureChange: (city: DepartureCity) => void;
  onNavigate: (route: AppRoute) => void;
}

const W = 980;
const H = 440;

function project(lon: number, lat: number): [number, number] {
  const minLon = -18;
  const maxLon = 152;
  const minLat = -8;
  const maxLat = 66;
  return [
    ((lon - minLon) / (maxLon - minLon)) * W,
    ((maxLat - lat) / (maxLat - minLat)) * H,
  ];
}

function ringPath(ring: Position[]): string {
  let d = '';
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    const [x, y] = project(lon, lat);
    if (i === 0 || Math.abs(lon - ring[i - 1][0]) > 150) {
      d += `M${x.toFixed(1)},${y.toFixed(1)}`;
    } else {
      d += `L${x.toFixed(1)},${y.toFixed(1)}`;
    }
  }
  return d + 'Z';
}

export function GlobalRoutesMap({
  departureCity,
  onDepartureChange,
  onNavigate,
}: GlobalRoutesMapProps) {
  const [selectedSlug, setSelectedSlug] = useState('turkiye');

  const countries = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;
    const list: { key: string; d: string; isPak: boolean }[] = [];
    geo.features.forEach((f, idx) => {
      const g = f.geometry;
      const isPak = String(f.id) === '586';
      if (g.type === 'Polygon') {
        list.push({ key: `${f.id}-${idx}`, d: ringPath(g.coordinates[0]), isPak });
      } else if (g.type === 'MultiPolygon') {
        g.coordinates.forEach((p, pi) => {
          list.push({ key: `${f.id}-${idx}-${pi}`, d: ringPath(p[0]), isPak });
        });
      }
    });
    return list;
  }, []);

  const hub = PAKISTAN_HUBS.find((h) => h.city === departureCity) ?? PAKISTAN_HUBS[0];
  const [hx, hy] = project(hub.lng, hub.lat);
  const activeDest =
    INTERNATIONAL_DESTINATIONS.find((d) => d.slug === selectedSlug) ??
    INTERNATIONAL_DESTINATIONS[0];
  const activeRoute = activeDest.transport.departures?.find((r) => r.city === departureCity);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#8198A8]/25 bg-[#0b151e]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5 text-xs text-white/90">
          <Plane className="h-4 w-4 text-[#B5EF75]" />
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase">
            Outbound Flight Network · Departing {departureCity} ({hub.code})
          </span>
        </div>

        <div className="inline-flex items-center rounded-full border border-[#8198A8]/30 bg-[#101820] p-1 text-xs">
          {PAKISTAN_HUBS.map((h) => (
            <button
              key={h.city}
              type="button"
              onClick={() => onDepartureChange(h.city)}
              className={`cursor-pointer rounded-full px-3.5 py-1 font-medium transition-all ${
                departureCity === h.city
                  ? 'bg-[#B5EF75] text-[#101820]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {h.city}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-[310px] w-full sm:h-[400px]"
          role="img"
          aria-label={`Flight routes from ${departureCity}, Pakistan to 14 international destinations`}
        >
          <rect width={W} height={H} fill="#09131c" />

          {/* Subtle graticule */}
          {[0, 30, 60, 90, 120].map((lon) => {
            const [x] = project(lon, 30);
            return (
              <line
                key={`lon-${lon}`}
                x1={x}
                y1={0}
                x2={x}
                y2={H}
                stroke="rgba(129,152,168,0.08)"
                strokeDasharray="3 6"
              />
            );
          })}
          {[0, 20, 40, 60].map((lat) => {
            const [, y] = project(60, lat);
            return (
              <line
                key={`lat-${lat}`}
                x1={0}
                y1={y}
                x2={W}
                y2={y}
                stroke="rgba(129,152,168,0.08)"
                strokeDasharray="3 6"
              />
            );
          })}

          {countries.map((c) => (
            <path
              key={c.key}
              d={c.d}
              fill={c.isPak ? '#2f5343' : '#162533'}
              stroke={c.isPak ? '#B5EF75' : 'rgba(129,152,168,0.2)'}
              strokeWidth={c.isPak ? '1.3' : '0.6'}
            />
          ))}

          {/* Route arcs to all 14 international destinations */}
          {INTERNATIONAL_DESTINATIONS.map((dest) => {
            const [dx, dy] = project(dest.coordinates.lng, dest.coordinates.lat);
            const isSelected = dest.slug === activeDest.slug;
            const mx = (hx + dx) / 2;
            const dist = Math.hypot(dx - hx, dy - hy);
            const my = (hy + dy) / 2 - Math.min(85, dist * 0.22);
            return (
              <path
                key={`arc-${dest.slug}`}
                d={`M${hx.toFixed(1)},${hy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${dx.toFixed(1)},${dy.toFixed(1)}`}
                fill="none"
                stroke={isSelected ? '#B5EF75' : 'rgba(129,152,168,0.32)'}
                strokeWidth={isSelected ? '2' : '0.9'}
                strokeDasharray={isSelected ? '6 5' : undefined}
                className={isSelected ? 'animate-dash-flow' : undefined}
              />
            );
          })}

          {/* Destination markers */}
          {INTERNATIONAL_DESTINATIONS.map((dest) => {
            const [dx, dy] = project(dest.coordinates.lng, dest.coordinates.lat);
            const isSelected = dest.slug === activeDest.slug;
            return (
              <g
                key={dest.slug}
                transform={`translate(${dx}, ${dy})`}
                onClick={() => setSelectedSlug(dest.slug)}
                onMouseEnter={() => setSelectedSlug(dest.slug)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle r="11" fill="rgba(181,239,117,0.18)" stroke="#B5EF75" strokeWidth="1" />
                )}
                <circle
                  r={isSelected ? 5.2 : 3.6}
                  fill={isSelected ? '#B5EF75' : '#a8bccb'}
                  stroke="#09131c"
                  strokeWidth="1.3"
                />
                {isSelected && (
                  <text
                    x={dest.coordinates.lng > 110 ? -8 : 8}
                    y="-8"
                    textAnchor={dest.coordinates.lng > 110 ? 'end' : 'start'}
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="600"
                    style={{ paintOrder: 'stroke', stroke: '#09131c', strokeWidth: '3px' }}
                  >
                    {dest.name}
                  </text>
                )}
              </g>
            );
          })}

          {/* Departure Hub in Pakistan */}
          <g transform={`translate(${hx}, ${hy})`}>
            <circle r="10" fill="rgba(255,255,255,0.14)" />
            <circle r="5" fill="#FFFFFF" stroke="#101820" strokeWidth="1.5" />
            <text
              x="9"
              y="14"
              fill="#B5EF75"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
              style={{ paintOrder: 'stroke', stroke: '#09131c', strokeWidth: '3px' }}
            >
              {hub.city.toUpperCase()}
            </text>
          </g>
        </svg>

        {/* Active Route Bar */}
        <div className="flex flex-col justify-between gap-4 border-t border-white/10 bg-[#0d1a25] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
            <span className="text-base font-light text-white">
              {departureCity} <span className="text-[#B5EF75]">→</span> {activeDest.name}
            </span>
            {activeRoute && (
              <>
                <span className="font-mono text-[#a8bccb]">
                  {activeRoute.flightDuration} · {activeRoute.routing}
                </span>
                <span className="text-[#8198A8]">{activeRoute.frequency}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'destination', slug: activeDest.slug })}
            className="btn-lime self-start px-5 py-2 text-xs sm:self-auto"
          >
            <span>Explore {activeDest.name}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
