type IconProps = { size?: number; className?: string };

export function IconFire({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 22c4.5-2.5 7-6.5 7-11.5C19 5.5 15.5 3 12 3S5 5.5 5 10.5C5 15.5 7.5 19.5 12 22Z"
        fill="url(#fire-a)"
      />
      <path
        d="M12 18c2-1.2 3.2-3.2 3.2-5.8C15.2 9 13.8 7.5 12 7.5S8.8 9 8.8 12.2C8.8 14.8 10 16.8 12 18Z"
        fill="#fff"
        fillOpacity="0.85"
      />
      <defs>
        <linearGradient id="fire-a" x1="12" y1="3" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb923c" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconChain({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="2" y="8" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <rect x="14" y="8" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M10 12h4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function IconClock({ size = 12, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function IconUsers({ size = 12, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="9" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M16 8.5a2.5 2.5 0 010 5M14.5 19c0-2.2 1.5-4 3.5-4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconSearch({ size = 14, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function IconChevronDown({ size = 12, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconSpark({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z"
        fill="url(#spark-a)"
      />
      <defs>
        <linearGradient id="spark-a" x1="4" y1="2" x2="20" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fbbf24" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconNewCreated({ size = 18, className }: IconProps) {
  return <IconSpark size={size} className={className} />;
}

export function IconHourglass({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M6 2h12v4a4 4 0 01-2.5 3.7L12 12l3.5 2.3A4 4 0 0118 18v4H6v-4a4 4 0 012.5-3.7L12 12 8.5 9.7A4 4 0 016 6V2z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M9 6h6M9 18h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function IconCrown({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M3 18h18v2H3v-2zM5 16l2.5-9 4.5 5 4.5-5L19 16H5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="7" r="1" fill="currentColor" />
      <circle cx="12" cy="10" r="1" fill="currentColor" />
      <circle cx="16.5" cy="7" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconAlmostGrad({ size = 18, className }: IconProps) {
  return <IconHourglass size={size} className={className} />;
}

export function IconGraduated({ size = 18, className }: IconProps) {
  return <IconCrown size={size} className={className} />;
}

export function IconMemecoin({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M6 14l3-8h6l3 8" stroke="#fb923c" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 14h14v3a2 2 0 01-2 2H7a2 2 0 01-2-2v-3Z" fill="#f97316" fillOpacity="0.25" stroke="#f97316" strokeWidth="1.5" />
      <circle cx="9" cy="11" r="1" fill="#fff" />
      <circle cx="15" cy="11" r="1" fill="#fff" />
    </svg>
  );
}

export function IconGrowth({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M4 18h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M7 14l4-4 3 3 5-6" stroke="#22c55e" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 7h3v3" stroke="#22c55e" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconBluechip({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3l2.2 4.5 5 .7-3.6 3.5.85 5L12 14.8 7.55 16.7l.85-5L4.8 8.2l5-.7L12 3Z"
        fill="url(#chip-a)"
        stroke="#60a5fa"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="chip-a" x1="4" y1="3" x2="20" y2="17" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3b82f6" stopOpacity="0.35" />
          <stop offset="1" stopColor="#1d4ed8" stopOpacity="0.15" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function IconCustom({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="3" stroke="#a78bfa" strokeWidth="1.75" />
      <path
        d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"
        stroke="#a78bfa"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconRobinhoodChain({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect width="24" height="24" rx="6" fill="rgba(249,115,22,0.12)" />
      <path
        d="M6 14c0-3.3 2.7-6 6-6s6 2.7 6 6"
        stroke="#f97316"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M12 8V6" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="14" r="1.5" fill="#fb923c" />
    </svg>
  );
}

export function ProfileIcon({ profile, size = 20 }: { profile: string; size?: number }) {
  switch (profile) {
    case "Memecoin":
      return <IconMemecoin size={size} />;
    case "Growth":
      return <IconGrowth size={size} />;
    case "Bluechip":
      return <IconBluechip size={size} />;
    default:
      return <IconCustom size={size} />;
  }
}
