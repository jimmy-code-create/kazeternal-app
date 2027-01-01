import { useId } from 'react';
import { cn } from '../lib/utils';

export function LogoMark({ size = 44, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={cn('logo-mark', className)}
      aria-hidden="true"
      style={glow ? { filter: 'drop-shadow(0 8px 22px rgba(182,163,255,.28))' } : undefined}
    >
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1D1E27" />
          <stop offset="1" stopColor="#0E0F13" />
        </linearGradient>
        <linearGradient id={`windA-${id}`} x1="10" y1="48" x2="54" y2="14" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B6A3FF" />
          <stop offset="0.55" stopColor="#D9C8FF" />
          <stop offset="1" stopColor="#F6C7B9" />
        </linearGradient>
        <linearGradient id={`windB-${id}`} x1="12" y1="18" x2="54" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A6DCCB" />
          <stop offset="0.6" stopColor="#A8C9F5" />
          <stop offset="1" stopColor="#B6A3FF" />
        </linearGradient>
        <radialGradient id={`core-${id}`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 32) rotate(90) scale(11)">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#F7F7F9" stopOpacity="0.8" />
          <stop offset="1" stopColor="#F7F7F9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width="62" height="62" rx="19" fill={`url(#bg-${id})`} stroke="rgba(255,255,255,.12)" />
      <path d="M12 45C21 34 28 43 36 31C42 22 48 16 53 12" stroke={`url(#windA-${id})`} strokeWidth="4.6" strokeLinecap="round" />
      <path d="M12 19C24 24 25 39 37 44C44 47 49 49 53 51" stroke={`url(#windB-${id})`} strokeWidth="4.6" strokeLinecap="round" />
      <circle cx="32" cy="32" r="11" fill={`url(#core-${id})`} opacity="0.65" />
      <circle cx="32" cy="32" r="3.7" fill="#F7F7F9" />
    </svg>
  );
}

export function Wordmark({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  return (
    <span className={cn('wordmark', `wordmark-${size}`, className)} aria-label="Kazeternal">
      Kaz<span className="wordmark-e">e</span>ternal
    </span>
  );
}

export function Brand({
  size = 'md',
  tagline = false,
  mark = true,
  stacked = false,
  className,
}: {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tagline?: boolean;
  mark?: boolean;
  stacked?: boolean;
  className?: string;
}) {
  const markSize = size === 'xl' ? 72 : size === 'lg' ? 52 : size === 'sm' ? 28 : 38;
  return (
    <div className={cn('brand', stacked && 'brand-stacked', className)}>
      {mark && <LogoMark size={markSize} />}
      <div className="brand-text">
        <Wordmark size={size} />
        {tagline && <span className="brand-tagline">风不止，爱不止</span>}
      </div>
    </div>
  );
}
