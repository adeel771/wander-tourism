import { useState } from 'react';
import { Globe, Map } from 'lucide-react';
import { AppRoute, DepartureCity, Season } from '../types/travel';
import { InteractivePakistanMap } from '../components/InteractivePakistanMap';
import { GlobalRoutesMap } from '../components/GlobalRoutesMap';

interface AtlasPageProps {
  onNavigate: (route: AppRoute) => void;
  globalSeason: Season;
}

export function AtlasPage({ onNavigate, globalSeason }: AtlasPageProps) {
  const [tab, setTab] = useState<'pakistan' | 'global'>('pakistan');
  const [departureCity, setDepartureCity] = useState<DepartureCity>('Islamabad');

  return (
    <div className="min-h-screen bg-[#0c141c] pt-28 pb-20 text-white sm:pt-32">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
              Interactive Geography · 30 Destinations
            </p>
            <h1 className="mt-3 text-4xl font-light tracking-[-0.03em] text-white sm:text-6xl">
              WANDER <span className="font-serif italic text-[#8198A8]">Atlas</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm font-light text-[#8198A8] sm:text-base">
              Navigate across Pakistan’s 16 iconic destinations or inspect outbound flight routes
              linking Karachi, Lahore, and Islamabad to 14 countries worldwide.
            </p>
          </div>

          <div className="inline-flex items-center self-start rounded-full border border-[#8198A8]/30 bg-[#14202b] p-1 text-xs">
            <button
              type="button"
              onClick={() => setTab('pakistan')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 font-medium transition-all ${
                tab === 'pakistan' ? 'bg-[#B5EF75] text-[#101820]' : 'text-white/75 hover:text-white'
              }`}
            >
              <Map className="h-3.5 w-3.5" />
              Pakistan Map (16)
            </button>
            <button
              type="button"
              onClick={() => setTab('global')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 font-medium transition-all ${
                tab === 'global' ? 'bg-[#B5EF75] text-[#101820]' : 'text-white/75 hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Global Routes (14)
            </button>
          </div>
        </div>

        {tab === 'pakistan' ? (
          <InteractivePakistanMap
            onNavigate={onNavigate}
            defaultSeason={globalSeason}
            showHeader={false}
          />
        ) : (
          <GlobalRoutesMap
            departureCity={departureCity}
            onDepartureChange={setDepartureCity}
            onNavigate={onNavigate}
          />
        )}
      </div>
    </div>
  );
}
