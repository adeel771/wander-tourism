import { Lock, Snowflake, Sun, Sparkles, Wind } from 'lucide-react';
import { Season, WinterAvailability } from '../types/travel';

interface SeasonToggleProps {
  season: Season;
  onChange: (season: Season) => void;
  winterAvailability?: WinterAvailability;
  summerLabel?: string;
  winterLabel?: string;
  recommendedSeason?: Season;
  compact?: boolean;
  onUnavailableClick?: () => void;
}

export function SeasonToggle({
  season,
  onChange,
  winterAvailability = 'snow',
  summerLabel = 'Summer',
  winterLabel,
  recommendedSeason,
  compact = false,
  onUnavailableClick,
}: SeasonToggleProps) {
  const winterEnabled = winterAvailability === 'snow' || winterAvailability === 'mild-winter';
  const resolvedWinterLabel =
    winterLabel ??
    (winterAvailability === 'mild-winter'
      ? 'Winter (Mild)'
      : winterAvailability === 'closed-winter'
      ? 'Winter Closed'
      : winterAvailability === 'tropical'
      ? 'No Winter'
      : 'Winter');

  const isWinterActive = season === 'winter' && winterEnabled;

  return (
    <div
      className={`relative inline-grid grid-cols-2 items-center rounded-full border border-white/20 bg-[#08121c]/65 p-1 backdrop-blur-md ${
        compact ? 'text-xs' : 'text-xs sm:text-sm'
      }`}
      role="group"
      aria-label="Select travel season"
    >
      {/* Animated sliding capsule background */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isWinterActive
            ? 'left-[calc(50%)] bg-[#8198A8] shadow-[0_0_20px_rgba(129,152,168,0.45)]'
            : 'left-1 bg-[#B5EF75] shadow-[0_0_20px_rgba(181,239,117,0.42)]'
        }`}
      />

      <button
        type="button"
        onClick={() => onChange('summer')}
        aria-pressed={!isWinterActive}
        className={`relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full font-medium transition-colors duration-300 ${
          compact ? 'px-3 py-1.5' : 'px-4 py-2 sm:px-5'
        } ${!isWinterActive ? 'text-[#101820]' : 'text-white/80 hover:text-white'}`}
      >
        <Sun className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        <span className="whitespace-nowrap">{summerLabel}</span>
        {recommendedSeason === 'summer' && !compact && (
          <Sparkles
            className={`h-3 w-3 ${!isWinterActive ? 'text-[#101820]/70' : 'text-[#B5EF75]'}`}
            aria-label="Recommended season"
          />
        )}
      </button>

      <button
        type="button"
        onClick={() => {
          if (winterEnabled) {
            onChange('winter');
          } else {
            onUnavailableClick?.();
          }
        }}
        aria-pressed={isWinterActive}
        aria-disabled={!winterEnabled}
        title={
          winterEnabled
            ? `Switch to ${resolvedWinterLabel} experience`
            : winterAvailability === 'closed-winter'
            ? 'Closed during winter due to extreme snow and road conditions'
            : 'Tropical year-round climate — no winter season'
        }
        className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors duration-300 ${
          compact ? 'px-3 py-1.5' : 'px-4 py-2 sm:px-5'
        } ${
          !winterEnabled
            ? 'cursor-pointer text-white/40 hover:text-white/65'
            : isWinterActive
            ? 'cursor-pointer text-[#101820]'
            : 'cursor-pointer text-white/80 hover:text-white'
        }`}
      >
        {!winterEnabled ? (
          <Lock className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
        ) : winterAvailability === 'mild-winter' ? (
          <Wind className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        ) : (
          <Snowflake className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        )}
        <span className="whitespace-nowrap">{resolvedWinterLabel}</span>
        {winterEnabled && recommendedSeason === 'winter' && !compact && (
          <Sparkles
            className={`h-3 w-3 ${isWinterActive ? 'text-[#101820]/70' : 'text-[#B5EF75]'}`}
            aria-label="Recommended season"
          />
        )}
      </button>
    </div>
  );
}
