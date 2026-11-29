// The teal sweep along the bottom edge of the brand banner.
export function BrandWave() {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full sm:h-24"
    >
      <defs>
        <linearGradient id="brand-wave" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--color-teal-600)" />
          <stop offset="1" stopColor="var(--color-teal-400)" />
        </linearGradient>
      </defs>
      <path
        d="M0 40C360 110 900 120 1440 30V120H0Z"
        fill="url(#brand-wave)"
        opacity="0.9"
      />
    </svg>
  );
}
