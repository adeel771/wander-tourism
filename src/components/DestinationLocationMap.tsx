import { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry, Position } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ExternalLink, MapPin, Minus, Plane, Plus } from 'lucide-react';
import { PAKISTAN_BORDER, PAKISTAN_NEIGHBORS } from '../data/pakistanBoundary';
import { ALL_DESTINATIONS, PAKISTAN_HUBS } from '../data';
import { AppRoute, DepartureCity, Destination } from '../types/travel';

interface DestinationLocationMapProps {
  destination: Destination;
  onNavigate: (route: AppRoute) => void;
  selectedDeparture?: DepartureCity;
  onSelectDeparture?: (city: DepartureCity) => void;
}

const W = 760;
const H = 400;

function projectPak(lon: number, lat: number): [number, number] {
  const minLon = 58.5;
  const maxLon = 80;
  const minLat = 22.5;
  const maxLat = 38.8;
  return [
    ((lon - minLon) / (maxLon - minLon)) * W,
    ((maxLat - lat) / (maxLat - minLat)) * H,
  ];
}

function projectEurasia(lon: number, lat: number): [number, number] {
  const minLon = -18;
  const maxLon = 152;
  const minLat = -8;
  const maxLat = 66;
  return [
    ((lon - minLon) / (maxLon - minLon)) * W,
    ((maxLat - lat) / (maxLat - minLat)) * H,
  ];
}

function ringToPath(
  ring: Position[],
  proj: (lon: number, lat: number) => [number, number]
): string {
  let d = '';
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    const [x, y] = proj(lon, lat);
    if (i === 0 || Math.abs(lon - ring[i - 1][0]) > 150) {
      d += `M${x.toFixed(1)},${y.toFixed(1)}`;
    } else {
      d += `L${x.toFixed(1)},${y.toFixed(1)}`;
    }
  }
  return d + 'Z';
}

export function DestinationLocationMap({
  destination,
  onNavigate,
  selectedDeparture = 'Islamabad',
  onSelectDeparture,
}: DestinationLocationMapProps) {
  const [zoom, setZoom] = useState(1);
  const isPak = destination.scope === 'pakistan';
  const proj = isPak ? projectPak : projectEurasia;

  const worldPaths = useMemo(() => {
    if (isPak) return [];
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;
    const items: { id: string; d: string; isPakCountry: boolean }[] = [];
    geo.features.forEach((f, idx) => {
      const g = f.geometry;
      const isPakCountry = String(f.id) === '586';
      if (g.type === 'Polygon') {
        items.push({ id: `${f.id}-${idx}`, d: ringToPath(g.coordinates[0], projectEurasia), isPakCountry });
      } else if (g.type === 'MultiPolygon') {
        g.coordinates.forEach((poly, pi) => {
          items.push({
            id: `${f.id}-${idx}-${pi}`,
            d: ringToPath(poly[0], projectEurasia),
            isPakCountry,
          });
        });
      }
    });
    return items;
  }, [isPak]);

  const pakBorderPath = useMemo(() => ringToPath(PAKISTAN_BORDER, projectPak), []);
  const neighborPaths = useMemo(
    () =>
      isPak
        ? PAKISTAN_NEIGHBORS.flatMap((n) => n.polygons.map((p) => ringToPath(p, projectPak)))
        : [],
    [isPak]
  );

  const hub = PAKISTAN_HUBS.find((h) => h.city === selectedDeparture) ?? PAKISTAN_HUBS[2];
  const [hx, hy] = proj(hub.lng, hub.lat);
  const [dx, dy] = proj(destination.coordinates.lng, destination.coordinates.lat);
  const mx = (hx + dx) / 2;
  const my = (hy + dy) / 2 - Math.min(75, Math.hypot(dx - hx, dy - hy) * 0.25);

  const nearby = destination.relatedSlugs
    .map((s) => ALL_DESTINATIONS.find((d) => d.slug === s))
    .filter((d): d is Destination => Boolean(d && d.scope === destination.scope))
    .slice(0, 3);

  const mapsUrl = `https://www.google.com/maps?q=${destination.coordinates.lat},${destination.coordinates.lng}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#8198A8]/25 bg-[#0b151e]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2 text-xs text-white/90">
          <MapPin className="h-3.5 w-3.5 text-[#B5EF75]" />
          <span className="font-medium">{destination.name}</span>
          <span className="font-mono text-[11px] text-[#8198A8]">
            {destination.coordinates.display}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isPak && onSelectDeparture && (
            <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101820] p-0.5 text-[11px]">
              {PAKISTAN_HUBS.map((h) => (
                <button
                  key={h.city}
                  type="button"
                  onClick={() => onSelectDeparture(h.city)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
                    selectedDeparture === h.city
                      ? 'bg-[#B5EF75] font-medium text-[#101820]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {h.code}
                </button>
              ))}
            </div>
          )}

          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-[11px] text-white/80 transition-colors hover:border-[#B5EF75] hover:text-[#B5EF75]"
          >
            <span>Open Map</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="relative">
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.1, Number((z + 0.35).toFixed(2))))}
            aria-label="Zoom in location map"
            className="circle-nav-btn h-8 w-8"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
            aria-label="Zoom out location map"
            className="circle-nav-btn h-8 w-8"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-[300px] w-full sm:h-[360px]"
          role="img"
          aria-label={`Location map of ${destination.name}`}
        >
          <rect width={W} height={H} fill="#0a1520" />
          <g
            style={{
              transformOrigin: `${((dx / W) * 100).toFixed(1)}% ${((dy / H) * 100).toFixed(1)}%`,
              transform: `scale(${zoom})`,
              transition: 'transform 0.45s cubic-bezier(0.22,1,0.36,1)',
            }}
          >
            {isPak ? (
              <>
                {neighborPaths.map((d, i) => (
                  <path key={i} d={d} fill="#111d28" stroke="rgba(129,152,168,0.16)" strokeWidth="0.9" />
                ))}
                <path
                  d={pakBorderPath}
                  fill="#1e3444"
                  stroke="#B5EF75"
                  strokeWidth="1.8"
                  strokeOpacity="0.85"
                />
              </>
            ) : (
              worldPaths.map((p) => (
                <path
                  key={p.id}
                  d={p.d}
                  fill={p.isPakCountry ? '#2c4c40' : '#182836'}
                  stroke={p.isPakCountry ? '#B5EF75' : 'rgba(129,152,168,0.22)'}
                  strokeWidth={p.isPakCountry ? '1.3' : '0.6'}
                />
              ))
            )}

            {/* Route arc */}
            <path
              d={`M${hx.toFixed(1)},${hy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${dx.toFixed(1)},${dy.toFixed(1)}`}
              fill="none"
              stroke="#B5EF75"
              strokeWidth="1.6"
              strokeDasharray="5 5"
              className="animate-dash-flow"
            />

            {/* Nearby clickable destinations */}
            {nearby.map((n) => {
              const [nx, ny] = proj(n.coordinates.lng, n.coordinates.lat);
              return (
                <g
                  key={n.slug}
                  transform={`translate(${nx}, ${ny})`}
                  onClick={() => onNavigate({ page: 'destination', slug: n.slug })}
                  className="cursor-pointer"
                >
                  <circle r="4" fill="#8198A8" stroke="#101820" strokeWidth="1.2" />
                  <text
                    x="7"
                    y="3"
                    fill="rgba(255,255,255,0.65)"
                    fontSize="9.5"
                    style={{ paintOrder: 'stroke', stroke: '#0a1520', strokeWidth: '2.5px' }}
                  >
                    {n.name.replace(' National Park', '')}
                  </text>
                </g>
              );
            })}

            {/* Gateway Hub */}
            <g transform={`translate(${hx}, ${hy})`}>
              <circle r="4.5" fill="#FFFFFF" stroke="#101820" strokeWidth="1.4" />
              <text
                x="8"
                y="12"
                fill="rgba(255,255,255,0.78)"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {hub.code}
              </text>
            </g>

            {/* Target Destination */}
            <g transform={`translate(${dx}, ${dy})`}>
              <circle r="14" fill="rgba(181,239,117,0.14)" stroke="#B5EF75" strokeWidth="1" />
              <circle r="6" fill="#B5EF75" stroke="#101820" strokeWidth="1.8" />
              <text
                x="10"
                y="-8"
                fill="#FFFFFF"
                fontSize="11"
                fontWeight="600"
                style={{ paintOrder: 'stroke', stroke: '#0a1520', strokeWidth: '3px' }}
              >
                {destination.name}
              </text>
            </g>
          </g>
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0d1924] px-5 py-2.5 text-[11px] text-[#8198A8]">
          <span className="inline-flex items-center gap-1.5">
            <Plane className="h-3 w-3 text-[#B5EF75]" />
            Showing route from {hub.city} ({hub.code}) to {destination.name}
          </span>
          <span className="font-mono">Elevation: {destination.elevation}</span>
        </div>
      </div>
    </div>
  );
}
