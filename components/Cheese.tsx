/** Sven's logo: a slice of cheese. The same drawing is used for the favicon (scripts/make-brand.mjs). */
export function Cheese({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M9 14 55 8q3 20 1 44L38 54a6 6 0 0 0-12 1L8 56Q11 36 9 14Z" fill="#F6C445" />
      <circle cx="23" cy="26" r="6" fill="#D99A1E" />
      <circle cx="43" cy="22" r="3.5" fill="#D99A1E" />
      <circle cx="41" cy="39" r="5" fill="#D99A1E" />
    </svg>
  );
}
