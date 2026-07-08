import { furnaceGradient, ringGradient, tokenPattern } from "@/lib/tokenArt";

type TokenAvatarProps = {
  symbol: string;
  hue?: number;
  progress?: number;
  size?: number;
  imageUrl?: string | null;
  ring?: boolean;
  className?: string;
};

function PatternOverlay({ kind }: { kind: ReturnType<typeof tokenPattern> }) {
  switch (kind) {
    case "embers":
      return (
        <svg className="token-avatar-pattern" viewBox="0 0 64 64" preserveAspectRatio="none">
          <circle cx="48" cy="12" r="2" fill="rgba(255,200,100,0.5)" />
          <circle cx="12" cy="44" r="1.5" fill="rgba(255,180,80,0.4)" />
          <circle cx="52" cy="38" r="1" fill="rgba(255,220,120,0.35)" />
          <circle cx="28" cy="8" r="1.2" fill="rgba(255,160,60,0.45)" />
        </svg>
      );
    case "forge":
      return (
        <svg className="token-avatar-pattern" viewBox="0 0 64 64" preserveAspectRatio="none">
          <path d="M0 48 L64 48" stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
          <path d="M0 52 L64 52" stroke="rgba(255,180,80,0.15)" strokeWidth="0.5" />
          <rect x="8" y="36" width="48" height="8" rx="1" fill="rgba(0,0,0,0.2)" />
        </svg>
      );
    case "grid":
      return (
        <svg className="token-avatar-pattern" viewBox="0 0 64 64" preserveAspectRatio="none">
          <defs>
            <pattern id="tg" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M8 0 L0 0 L0 8" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="64" height="64" fill="url(#tg)" />
        </svg>
      );
    case "sparks":
      return (
        <svg className="token-avatar-pattern" viewBox="0 0 64 64" preserveAspectRatio="none">
          <path d="M32 4 L34 14 L44 16 L34 18 L32 28 L30 18 L20 16 L30 14 Z" fill="rgba(255,220,140,0.25)" />
          <path d="M54 40 L55 44 L59 45 L55 46 L54 50 L53 46 L49 45 L53 44 Z" fill="rgba(255,200,100,0.2)" />
        </svg>
      );
  }
}

export function TokenAvatar({
  symbol,
  progress = 0,
  size = 48,
  imageUrl,
  ring = false,
  className = "",
}: TokenAvatarProps) {
  const initials = symbol.replace(/^\$/, "").slice(0, 2).toUpperCase();
  const stroke = 3;
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - stroke) / 2 - 0.5;
  const circumference = 2 * Math.PI * r;
  const pct = Math.min(Math.max(progress, 0), 100);
  const dash = (pct / 100) * circumference;
  const pattern = tokenPattern(symbol);
  const [ringA, ringB] = ringGradient(progress);
  const gradId = `ring-${symbol.replace(/\W/g, "")}-${size}`;

  return (
    <div
      className={`token-avatar ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {ring && (
        <svg className="token-avatar-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,120,40,0.12)" strokeWidth={stroke} />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            transform={`rotate(-90 ${cx} ${cy})`}
            className="token-avatar-ring-progress"
          />
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor={ringA} />
              <stop offset="1" stopColor={ringB} />
            </linearGradient>
          </defs>
        </svg>
      )}
      <div
        className="token-avatar-inner"
        style={
          imageUrl
            ? { backgroundImage: `url(${imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
            : { background: furnaceGradient(symbol) }
        }
      >
        {!imageUrl && (
          <>
            <PatternOverlay kind={pattern} />
            <span className="token-avatar-label">{initials}</span>
            <div className="token-avatar-shine" />
          </>
        )}
      </div>
    </div>
  );
}
