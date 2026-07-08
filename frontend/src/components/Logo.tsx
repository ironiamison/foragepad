export function Logo({
  size = 24,
  showGlow = false,
  className = "",
}: {
  size?: number;
  showGlow?: boolean;
  className?: string;
}) {
  const src =
    size >= 64
      ? "/assets/furnace-logo-lg.png?v=3"
      : size >= 32
        ? "/assets/furnace-logo.png?v=3"
        : "/assets/furnace-logo-sm.png?v=3";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      aria-hidden
      className={`furnace-logo-img ${showGlow ? "logo-glow" : ""} ${className}`.trim()}
      style={{ width: size, height: size, objectFit: "contain", objectPosition: "center" }}
      draggable={false}
    />
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark-inline ${className}`}>
      <Logo size={32} className="wordmark-logo" />
      <span className="wordmark-text">Furnace</span>
    </span>
  );
}
