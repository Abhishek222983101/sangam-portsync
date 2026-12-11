/** The Sangam mark: a quay line, a crane arm and a container. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <rect x="0.75" y="0.75" width="22.5" height="22.5" rx="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 18.5h14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
      <path d="M8 18.5V6.5h8.5M16.5 6.5v3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
      <rect x="13.8" y="9.8" width="5.4" height="3.6" fill="currentColor" />
    </svg>
  );
}
