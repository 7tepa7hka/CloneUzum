export function Logo({ className }: { className?: string }) {
  return (
    <div className={className}>
      <svg width="122" height="32" viewBox="0 0 122 32" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bozor">
        <rect x="0" y="4" width="24" height="24" rx="7" fill="#5B34EB" />
        <path
          d="M7 15.5L11.2 19.7L17.5 12"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="32"
          y="23"
          fontFamily="Manrope, sans-serif"
          fontWeight="800"
          fontSize="21"
          letterSpacing="-0.5"
          fill="#0B0C0F"
        >
          Bozor
        </text>
      </svg>
    </div>
  );
}
