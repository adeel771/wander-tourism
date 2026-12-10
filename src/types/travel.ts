export type Season = 'summer' | 'winter';

/**
 * Realistic seasonal travel profile for each destination:
 * - 'snow': True alpine dual-season (lush green summer + snowy winter tourism)
 * - 'mild-winter': Year-round dual-season with pleasant cool winter (no snow, e.g. Lahore, Gwadar, Dubai)
 * - 'closed-winter': High-altitude summer-only destination; winter travel is closed/unsafe due to extreme snow
 * - 'tropical': Equatorial/tropical climate without a winter travel season
 */
export type WinterAvailability = 'snow' | 'mild-winter' | 'closed-winter' | 'tropical';

export type DepartureCity = 'Karachi' | 'Lahore' | 'Islamabad';

export type ExperienceCategory =
  | 'High Peaks'
  | 'Alpine Lakes'
  | 'Valleys & Forests'
  | 'Winter & Snow'
  | 'Heritage & Culture'
  | 'Coast & Desert'
  | 'City & Luxury'
  | 'Tropical Islands';

export type MonthStatus = 'peak' | 'good' | 'shoulder' | 'closed';

export interface MediaPhoto {
  url: string;
  caption: string;
  location: string;
  credit: string;
}

export interface ActivityItem {
  title: string;
  duration: string;
  level: 'Relaxed' | 'Moderate' | 'Adventurous';
  summary: string;
}

export interface AccommodationItem {
  name: string;
  tier: 'Luxury' | 'Heritage' | 'Boutique' | 'Alpine Camp';
  location: string;
  note: string;
}

export interface DepartureRoute {
  city: DepartureCity;
  airportCode: string;
  flightDuration: string;
  routing: string;
  frequency: string;
}

export interface SeasonalContent {
  label: string;
  monthsLabel: string;
  temperature: string;
  atmosphereTag: string;
  heroVideo: string;
  heroPoster: string;
  secondaryVideo?: string;
  secondaryVideoPoster?: string;
  secondaryVideoTitle?: string;
  headline: string;
  description: string;
  storyNote: string;
  packingTip: string;
  activities: ActivityItem[];
  gallery: MediaPhoto[];
}

export interface Destination {
  slug: string;
  name: string;
  subtitle: string;
  scope: 'pakistan' | 'international';
  region: string;
  country: string;
  elevation: string;
  coordinates: {
    lat: number;
    lng: number;
    display: string;
  };
  categories: ExperienceCategory[];
  winterAvailability: WinterAvailability;
  /** 1-indexed months (1=Jan..12=Dec) where winter mode is auto-recommended */
  winterRecommendedMonths: number[];
  /** 12 entries (Jan..Dec) describing realistic travel conditions */
  monthlyStatus: MonthStatus[];
  /** Shown when winter is unavailable (closed-winter or tropical) or non-snow */
  seasonalNotice: string;
  /** Alternative open winter destinations for closed-winter locations */
  winterAlternatives?: string[];
  bestTimeToVisit: string;
  tourDuration: string;
  startingPriceUSD: number;
  startingPricePKR: number;
  highlights: string[];
  itinerary: { day: string; title: string; detail: string }[];
  accommodations: AccommodationItem[];
  transport: {
    nearestHub: string;
    byAir: string;
    byRoad: string;
    localTravel: string;
    visaNote?: string;
    departures?: DepartureRoute[];
  };
  summer: SeasonalContent;
  winter?: SeasonalContent;
  relatedSlugs: string[];
  featuredInSlider?: boolean;
  featuredOrder?: number;
  mediaCreditNote?: string;
}

export interface TravelFilm {
  id: string;
  title: string;
  destinationName: string;
  destinationSlug: string;
  scope: 'pakistan' | 'international';
  season: Season;
  category:
    | 'Drone Aerials'
    | 'Lakes & Waterfalls'
    | 'Winter & Snowfall'
    | 'Trekking & Camping'
    | 'Heritage & Culture'
    | 'Resorts & Coasts';
  duration: string;
  videoUrl: string;
  posterUrl: string;
  creator: string;
  description: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'pakistan' }
  | { page: 'international' }
  | { page: 'films' }
  | { page: 'atlas' }
  | { page: 'destination'; slug: string; initialSeason?: Season };
