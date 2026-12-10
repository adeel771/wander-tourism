import { Destination } from '../types/travel';
import { INTERNATIONAL_DESTINATIONS } from './internationalDestinations';
import { PAKISTAN_DESTINATIONS } from './pakistanDestinations';

export { PAKISTAN_DESTINATIONS, INTERNATIONAL_DESTINATIONS };
export { INTRO_AERIAL_CLIPS, TRAVEL_FILMS } from './films';

export const ALL_DESTINATIONS: Destination[] = [
  ...PAKISTAN_DESTINATIONS,
  ...INTERNATIONAL_DESTINATIONS,
];

export const SLIDER_DESTINATIONS: Destination[] = PAKISTAN_DESTINATIONS.filter(
  (d) => d.featuredInSlider
).sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));

export function getDestinationBySlug(slug: string): Destination | undefined {
  return ALL_DESTINATIONS.find((d) => d.slug === slug);
}

export const PAKISTAN_HUBS = [
  { city: 'Karachi' as const, code: 'KHI', lat: 24.8607, lng: 67.0011, label: 'Jinnah Intl' },
  { city: 'Lahore' as const, code: 'LHE', lat: 31.5204, lng: 74.3587, label: 'Allama Iqbal Intl' },
  { city: 'Islamabad' as const, code: 'ISB', lat: 33.6844, lng: 73.0479, label: 'Islamabad Intl' },
];
