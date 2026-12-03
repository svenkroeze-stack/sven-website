/** An isometric block, also used as the favicon (app/icon.svg). */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 2 29 9.5 16 17 3 9.5Z" fill="#9cc6ff" />
      <path d="M3 9.5 16 17v13L3 22.500Z" fill="#2f6bff" />
      <path d="M29 9.5 16 17v13l13-7.500Z" fill="#1a43b0" />
    </svg>
  );
}
