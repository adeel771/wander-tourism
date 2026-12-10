import { Destination, MonthStatus, Season } from '../types/travel';

export const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const MONTH_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Returns true if a destination offers a realistic, selectable winter travel experience. */
export function supportsWinterExperience(destination: Destination): boolean {
  return (
    Boolean(destination.winter) &&
    (destination.winterAvailability === 'snow' ||
      destination.winterAvailability === 'mild-winter')
  );
}

/** Returns the 1-indexed current month (1 = January .. 12 = December). */
export function getCurrentMonth(): number {
  return new Date().getMonth() + 1;
}

export function getCurrentMonthName(): string {
  return MONTH_FULL[new Date().getMonth()];
}

/**
 * Automatically recommends the most relevant seasonal experience for a destination
 * based on the current calendar date and destination-specific season data.
 */
export function getRecommendedSeason(
  destination: Destination,
  month: number = getCurrentMonth()
): Season {
  if (!supportsWinterExperience(destination)) {
    return 'summer';
  }
  return destination.winterRecommendedMonths.includes(month) ? 'winter' : 'summer';
}

/** Returns the active seasonal content block, safely guarding against unavailable winter mode. */
export function getSeasonalContent(destination: Destination, requestedSeason: Season) {
  if (requestedSeason === 'winter' && supportsWinterExperience(destination) && destination.winter) {
    return { season: 'winter' as Season, content: destination.winter, isFallback: false };
  }
  return {
    season: 'summer' as Season,
    content: destination.summer,
    isFallback: requestedSeason === 'winter' && !supportsWinterExperience(destination),
  };
}

/** Returns a short human-readable availability badge for cards and toggles. */
export function getSeasonalBadgeLabel(destination: Destination): string {
  switch (destination.winterAvailability) {
    case 'snow':
      return 'Summer & Snow Winter';
    case 'mild-winter':
      return 'Summer & Mild Winter';
    case 'closed-winter':
      return `Summer Only · ${destination.summer.monthsLabel}`;
    case 'tropical':
      return 'Tropical · Year-Round';
  }
}

export function getMonthStatusLabel(status: MonthStatus): string {
  switch (status) {
    case 'peak':
      return 'Peak Season';
    case 'good':
      return 'Ideal Travel';
    case 'shoulder':
      return 'Shoulder / Limited';
    case 'closed':
      return 'Closed / Inaccessible';
  }
}

/** Formats PKR cleanly (e.g. "PKR 85,000"). */
export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

/** Formats USD cleanly (e.g. "$420"). */
export function formatUSD(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}
