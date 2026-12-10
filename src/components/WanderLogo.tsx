interface WanderLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function WanderLogo({ size = 'md', className = '' }: WanderLogoProps) {
  const iconSize = size === 'lg' ? 34 : size === 'sm' ? 22 : 26;
  const textClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-[0.28em]'
      : size === 'sm'
      ? 'text-sm tracking-[0.26em]'
      : 'text-base sm:text-lg tracking-[0.26em]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="18" cy="18" r="16.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        <path
          d="M7.5 23.5L14.2 12.2L18.6 19.3L22.3 14.2L28.5 23.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22.3" cy="9.2" r="2.3" fill="#B5EF75" />
      </svg>
      <span className={`font-medium uppercase text-white leading-none ${textClass}`}>
        WANDER
      </span>
    </span>
  );
}
