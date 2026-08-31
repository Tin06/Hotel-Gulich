/**
 * The castle keep from the property's own printed collateral, redrawn as a
 * single path. `fill-rule="evenodd"` punches the gate and windows through.
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" aria-hidden="true" className={className} fill="currentColor">
      <path
        fillRule="evenodd"
        d="M6 54V18h3.5v4h1.75v-4h3.5v4h1.75v-4H20v36ZM44 54V18h3.5v4h1.75v-4h3.5v4h1.75v-4H58v36ZM22 54V8h5v4h2.5V8h5v4H37V8h5v46ZM28 54V41a4 4 0 0 1 8 0v13ZM10 29h5v6h-5ZM49 29h5v6h-5ZM30 20h4v5h-4Z"
      />
    </svg>
  );
}

export function Lockup({ className }: { className?: string }) {
  return (
    <span className={className}>
      <Mark className="h-6 w-auto shrink-0 text-accent monitor:h-7" />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[0.68rem] uppercase tracking-[0.34em] text-muted">
          Castello
        </span>
        <span className="mt-[0.18em] font-serif text-[1.18rem] uppercase tracking-[0.13em] monitor:text-[1.3rem]">
          Gulich
        </span>
      </span>
    </span>
  );
}

export function ArrowLeft({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.7}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.7}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </svg>
  );
}

export function GuestsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20.5c0-4 3.4-6.4 7.5-6.4s7.5 2.4 7.5 6.4" />
    </svg>
  );
}

export function BedIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <path d="M3 19.5V6M3 12h18v7.5M3 19.5h18M6.5 12V9h4.5v3" />
    </svg>
  );
}

export function ExpandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={1.7}>
      <path d="M14.5 4H20v5.5M9.5 20H4v-5.5M20 4l-6.5 6.5M4 20l6.5-6.5" />
    </svg>
  );
}
