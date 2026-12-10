import { useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Film,
  Plane,
  Snowflake,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  INTERNATIONAL_DESTINATIONS,
  PAKISTAN_DESTINATIONS,
  PAKISTAN_HUBS,
} from '../data';
import { AppRoute, DepartureCity, ExperienceCategory, Season } from '../types/travel';
import { getCurrentMonthName, getRecommendedSeason } from '../utils/season';
import { HeroDestinationSlider } from '../components/HeroDestinationSlider';
import { AnimatedCounter, ScrollReveal } from '../components/ScrollReveal';
import { SeasonComparison } from '../components/SeasonComparison';
import { DestinationCard } from '../components/DestinationCard';
import { InteractivePakistanMap } from '../components/InteractivePakistanMap';
import { VideoGallerySection } from '../components/VideoGallerySection';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  globalSeason: Season;
  onSeasonChange: (season: Season) => void;
}

const CATEGORIES: ('All' | ExperienceCategory)[] = [
  'All',
  'High Peaks',
  'Alpine Lakes',
  'Valleys & Forests',
  'Winter & Snow',
  'Heritage & Culture',
  'Coast & Desert',
];

const FEATURED_STORIES = [
  {
    number: '01',
    title: 'The Karakoram Silk Road',
    route: 'Islamabad → Fairy Meadows → Hunza → Khunjerab Pass',
    duration: '9 Days · Summer',
    description:
      'Trace the world’s highest paved mountain highway past 8,000-meter ice walls, ancient timber forts, turquoise Attabad Lake, and wild yaks at 4,693 meters.',
    image:
      'https://images.pexels.com/photos/5809247/pexels-photo-5809247.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    slug: 'khunjerab-pass',
    season: 'summer' as Season,
  },
  {
    number: '02',
    title: 'Winter Whiteout & Cold Deserts',
    route: 'Islamabad → Swat Malam Jabba → Skardu → Hunza',
    duration: '7 Days · Winter',
    description:
      'Carve fresh powder in Swat, fly straight into snow-dusted sand dunes at Skardu’s Katpana Desert, and sip hot herbal tea beside frozen Karakoram lakes.',
    image:
      'https://images.pexels.com/photos/17324034/pexels-photo-17324034.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    slug: 'skardu',
    season: 'winter' as Season,
  },
  {
    number: '03',
    title: 'Indus Heritage to the Arabian Sea',
    route: 'Lahore → Mohenjo-Daro → Hingol → Gwadar',
    duration: '8 Days · Cool Season',
    description:
      'Journey 4,500 years through Pakistan’s cultural soul — from Mughal sandstone domes in Lahore and Bronze Age Indus avenues to Gwadar’s golden ocean cliffs.',
    image:
      'https://images.pexels.com/photos/12180774/pexels-photo-12180774.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    slug: 'gwadar',
    season: 'winter' as Season,
  },
];

export function HomePage({ onNavigate, globalSeason, onSeasonChange }: HomePageProps) {
  const exploreRef = useRef<HTMLElement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExperienceCategory>('All');
  const [cardSeasonMode, setCardSeasonMode] = useState<'auto' | Season>('auto');
  const [showAllPakistan, setShowAllPakistan] = useState(false);
  const [departureCity, setDepartureCity] = useState<DepartureCity>('Islamabad');

  const currentMonthName = getCurrentMonthName();

  const filteredPakistan =
    selectedCategory === 'All'
      ? PAKISTAN_DESTINATIONS
      : PAKISTAN_DESTINATIONS.filter((d) => d.categories.includes(selectedCategory));

  const displayedPakistan =
    showAllPakistan || selectedCategory !== 'All'
      ? filteredPakistan
      : filteredPakistan.slice(0, 9);

  // Recommend 6 crisp international routes on the home preview
  const featuredInternational = INTERNATIONAL_DESTINATIONS.slice(0, 6);

  return (
    <div className="bg-[#101820] text-white">
      {/* 1. Full-Screen Cinematic Destination Slider (Travelshift aesthetic) */}
      <HeroDestinationSlider
        globalSeason={globalSeason}
        onSeasonChange={onSeasonChange}
        onNavigate={onNavigate}
        onScrollToExplore={() =>
          exploreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      {/* 2. Editorial Philosophy & Animated Travel Statistics */}
      <section
        ref={exploreRef}
        className="relative border-b border-[#8198A8]/15 bg-[#101820] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <ScrollReveal className="lg:col-span-7">
              <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
                The Spirit of WANDER
              </p>
              <h2 className="mt-4 text-3xl leading-[1.15] font-light tracking-[-0.02em] text-white sm:text-5xl">
                Every destination is a living travel film —{' '}
                <span className="font-serif italic text-[#8198A8]">
                  shaped by altitude, light, and season.
                </span>
              </h2>
            </ScrollReveal>

            <ScrollReveal delayMs={140} className="lg:col-span-5">
              <p className="text-sm leading-relaxed font-light text-[#8198A8] sm:text-base">
                From the soaring glaciers of Gilgit-Baltistan and flowering meadows of Kashmir to
                4,500-year-old Sindh heritage, golden Makran cliffs, and 14 curated international
                routes departing from Pakistan — explore each world in its true seasonal character.
              </p>
            </ScrollReveal>
          </div>

          {/* Animated Stats Strip */}
          <ScrollReveal
            delayMs={200}
            className="mt-16 grid grid-cols-2 gap-8 border-t border-[#8198A8]/20 pt-12 lg:grid-cols-4"
          >
            <div>
              <p className="font-mono text-4xl font-light tracking-tight text-white sm:text-5xl">
                <AnimatedCounter target={16} format={false} />
              </p>
              <p className="mt-2 text-xs tracking-[0.16em] text-[#8198A8] uppercase">
                Pakistan Destinations
              </p>
            </div>
            <div>
              <p className="font-mono text-4xl font-light tracking-tight text-[#B5EF75] sm:text-5xl">
                <AnimatedCounter target={14} format={false} />
              </p>
              <p className="mt-2 text-xs tracking-[0.16em] text-[#8198A8] uppercase">
                International Routes
              </p>
            </div>
            <div>
              <p className="font-mono text-4xl font-light tracking-tight text-white sm:text-5xl">
                <AnimatedCounter target={4693} suffix="m" />
              </p>
              <p className="mt-2 text-xs tracking-[0.16em] text-[#8198A8] uppercase">
                Highest Pass (Khunjerab)
              </p>
            </div>
            <div>
              <p className="font-mono text-4xl font-light tracking-tight text-white sm:text-5xl">
                <AnimatedCounter target={3} format={false} />
              </p>
              <p className="mt-2 text-xs tracking-[0.16em] text-[#8198A8] uppercase">
                Departure Hubs in Pakistan
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Interactive Summer vs Winter Comparison Showcase */}
      <section className="relative bg-[#0d151d] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <ScrollReveal>
            <SeasonComparison onNavigate={onNavigate} />
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Interactive Pakistan Destination Discovery (All 16 Destinations) */}
      <section className="relative bg-[#101820] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
                  Pakistan Collection · 16 Destinations
                </p>
                <h2 className="mt-3 text-3xl font-light tracking-[-0.02em] text-white sm:text-5xl">
                  Discover <span className="font-serif italic text-[#8198A8]">Extraordinary</span>{' '}
                  Pakistan
                </h2>
                <p className="mt-3 text-sm leading-relaxed font-light text-[#8198A8] sm:text-base">
                  Filter by landscape category and switch between automatic{' '}
                  <span className="text-white">{currentMonthName}</span> seasonal recommendations,
                  Summer, and Winter visuals. High-altitude passes closed in winter stay accurately
                  marked.
                </p>
              </div>

              {/* Season Preview Mode Control */}
              <div className="inline-flex shrink-0 items-center self-start rounded-full border border-[#8198A8]/30 bg-[#14202b] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setCardSeasonMode('auto')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 font-medium transition-all ${
                    cardSeasonMode === 'auto'
                      ? 'bg-[#B5EF75] text-[#101820]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Auto ({currentMonthName.slice(0, 3)})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCardSeasonMode('summer')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 font-medium transition-all ${
                    cardSeasonMode === 'summer'
                      ? 'bg-white text-[#101820]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>Summer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCardSeasonMode('winter')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 font-medium transition-all ${
                    cardSeasonMode === 'winter'
                      ? 'bg-[#8198A8] text-[#101820]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Snowflake className="h-3.5 w-3.5" />
                  <span>Winter</span>
                </button>
              </div>
            </div>

            {/* Category Filters */}
            <div className="no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs transition-all ${
                      active
                        ? 'border-[#B5EF75] bg-[#B5EF75]/15 font-medium text-[#B5EF75]'
                        : 'border-[#8198A8]/25 bg-[#14202b]/65 text-white/75 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Cards Grid */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedPakistan.map((dest, idx) => (
              <ScrollReveal key={dest.slug} delayMs={(idx % 3) * 70} variant="image">
                <DestinationCard
                  destination={dest}
                  seasonMode={cardSeasonMode}
                  onNavigate={onNavigate}
                />
              </ScrollReveal>
            ))}
          </div>

          {/* Expand / View Full Directory */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {selectedCategory === 'All' && !showAllPakistan && (
              <button
                type="button"
                onClick={() => setShowAllPakistan(true)}
                className="btn-outline-cinema px-7 py-3 text-xs tracking-[0.16em] uppercase"
              >
                <span>Show All 16 Pakistan Destinations</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'pakistan' })}
              className="btn-lime px-7 py-3 text-xs tracking-[0.14em] uppercase"
            >
              <Compass className="h-4 w-4" />
              <span>Open Full Pakistan Guide</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5. Interactive Pakistan Map */}
      <section className="relative border-y border-[#8198A8]/15 bg-[#0c141c] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <ScrollReveal>
            <InteractivePakistanMap onNavigate={onNavigate} defaultSeason={globalSeason} />
          </ScrollReveal>
        </div>
      </section>

      {/* 6. Cinematic Travel Films Gallery Preview */}
      <section className="relative bg-[#101820] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <ScrollReveal>
            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
                  WANDER Cinema · Licensed Travel Footage
                </p>
                <h2 className="mt-3 text-3xl font-light tracking-[-0.02em] text-white sm:text-5xl">
                  Cinematic <span className="font-serif italic text-[#8198A8]">Travel Films</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed font-light text-[#8198A8] sm:text-base">
                  Real aerial drone footage, turquoise lakes, waterfalls, snowfall cabins, and
                  mountain trekking captured across Pakistan and our global destinations.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate({ page: 'films' })}
                className="btn-outline-cinema self-start px-6 py-3 text-xs tracking-[0.14em] uppercase lg:self-auto"
              >
                <Film className="h-4 w-4 text-[#B5EF75]" />
                <span>View All 12 Films</span>
              </button>
            </div>

            <VideoGallerySection onNavigate={onNavigate} limit={6} showAllFilters={true} />
          </ScrollReveal>
        </div>
      </section>

      {/* 7. Signature Editorial Storytelling Routes */}
      <section className="relative border-t border-[#8198A8]/15 bg-[#0d161f] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <ScrollReveal>
            <div className="mb-12 max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
                Curated Storytelling
              </p>
              <h2 className="mt-3 text-3xl font-light tracking-[-0.02em] text-white sm:text-5xl">
                Featured <span className="font-serif italic text-[#8198A8]">Journeys</span>
              </h2>
            </div>
          </ScrollReveal>

          <div className="divide-y divide-[#8198A8]/20 border-y border-[#8198A8]/20">
            {FEATURED_STORIES.map((story, idx) => (
              <ScrollReveal key={story.number} delayMs={idx * 90}>
                <div className="group grid gap-6 py-8 transition-colors lg:grid-cols-12 lg:items-center lg:py-10">
                  <div className="lg:col-span-1">
                    <span className="font-mono text-sm text-[#B5EF75]">{story.number}</span>
                  </div>
                  <div className="lg:col-span-4">
                    <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#8198A8]/20">
                      <img
                        src={story.image}
                        alt={story.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-5 lg:pl-4">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#8198A8] uppercase">
                      {story.duration} · {story.route}
                    </p>
                    <h3 className="mt-2 text-2xl font-light text-white transition-colors group-hover:text-[#B5EF75] sm:text-3xl">
                      {story.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed font-light text-white/75">
                      {story.description}
                    </p>
                  </div>
                  <div className="lg:col-span-2 lg:flex lg:justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          page: 'destination',
                          slug: story.slug,
                          initialSeason: story.season,
                        })
                      }
                      aria-label={`Explore ${story.title}`}
                      className="circle-nav-btn h-13 w-13"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. International Tours Departing From Pakistan */}
      <section className="relative bg-[#101820] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] uppercase">
                  Outbound For Pakistani Travelers · 14 Countries
                </p>
                <h2 className="mt-3 text-3xl font-light tracking-[-0.02em] text-white sm:text-5xl">
                  Explore the World{' '}
                  <span className="font-serif italic text-[#8198A8]">from Pakistan</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed font-light text-[#8198A8] sm:text-base">
                  Seamless international tours with curated seasonal visuals, visa support, and
                  departures directly from Karachi, Lahore, and Islamabad.
                </p>
              </div>

              {/* Departure City Selector */}
              <div className="flex flex-wrap items-center gap-2 rounded-full border border-[#8198A8]/30 bg-[#14202b] p-1 text-xs">
                <span className="inline-flex items-center gap-1.5 pl-3 pr-1 font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                  <Plane className="h-3.5 w-3.5 text-[#B5EF75]" />
                  From:
                </span>
                {PAKISTAN_HUBS.map((hub) => (
                  <button
                    key={hub.city}
                    type="button"
                    onClick={() => setDepartureCity(hub.city)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 font-medium transition-all ${
                      departureCity === hub.city
                        ? 'bg-[#B5EF75] text-[#101820]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {hub.city}
                  </button>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredInternational.map((dest, idx) => (
              <ScrollReveal key={dest.slug} delayMs={(idx % 3) * 70} variant="image">
                <DestinationCard
                  destination={dest}
                  seasonMode={getRecommendedSeason(dest)}
                  departureCity={departureCity}
                  onNavigate={onNavigate}
                />
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'international' })}
              className="btn-lime group px-8 py-3.5 text-sm"
            >
              <span>Discover All 14 International Tours</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
