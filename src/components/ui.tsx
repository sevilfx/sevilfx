import Link from "next/link";

export function Iris({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={`iris ${className}`} aria-hidden="true" fill="currentColor">
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 30} 22 22)`} d="M21 0Q23.7 0 26 .38L21.8 14.8 16.1 17.15Z" />
      ))}
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Sevilfx — на главную">
      <Iris />
      Sevilfx
    </Link>
  );
}

export function Rays() {
  return (
    <svg
      viewBox="0 0 57 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="6.5"
      strokeLinecap="round"
      aria-hidden="true"
      className="rays"
    >
      <path d="M6 27 12 5" />
      <path d="M22 36 42 16" />
      <path d="M30 52 52 48" />
    </svg>
  );
}
