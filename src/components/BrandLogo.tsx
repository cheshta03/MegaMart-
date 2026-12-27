interface BrandMarkProps {
  className?: string;
}

/**
 * Geometric MegaMart monogram mark: interlocking precision fins forming an "M"
 * around a subtle electric-sapphire node inside a chamfered squircle container.
 */
export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="9"
        className="fill-zinc-950 stroke-zinc-800/40 dark:fill-zinc-100 dark:stroke-zinc-300/60"
        strokeWidth="1"
      />
      {/* Left angled pillar */}
      <path
        d="M9.5 25.5V12.2C9.5 11.15 10.72 10.58 11.53 11.24L18 16.55V21.7L13.1 17.65V25.5H9.5Z"
        className="fill-white dark:fill-zinc-950"
      />
      {/* Right angled pillar */}
      <path
        d="M26.5 25.5V12.2C26.5 11.15 25.28 10.58 24.47 11.24L18 16.55V21.7L22.9 17.65V25.5H26.5Z"
        className="fill-white dark:fill-zinc-950"
      />
      {/* Central precision sapphire focal diamond */}
      <path
        d="M18 9.2L20.4 11.6L18 14L15.6 11.6L18 9.2Z"
        className="fill-blue-500 dark:fill-blue-600"
      />
    </svg>
  );
}

interface BrandLogoProps {
  size?: 'sm' | 'md';
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({ size = 'md', showTagline = false, className = '' }: BrandLogoProps) {
  const markSize = size === 'sm' ? 'h-5 w-5' : 'h-7 w-7';
  const textSize = size === 'sm' ? 'text-xs' : 'text-[17px]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <BrandMark className={markSize} />
      <span className={`font-display font-semibold tracking-[-0.025em] text-zinc-950 dark:text-zinc-50 ${textSize}`}>
        Mega<span className="font-medium text-zinc-500 dark:text-zinc-400">Mart</span>
        {showTagline && (
          <span className="font-sans font-normal text-zinc-500 dark:text-zinc-400">
            {' '}· Minimalist Electronic Hardware
          </span>
        )}
      </span>
    </span>
  );
}
