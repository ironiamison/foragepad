const EMBERS = [
  { left: "8%", delay: "0s", duration: "7s" },
  { left: "18%", delay: "1.4s", duration: "8.5s" },
  { left: "32%", delay: "0.6s", duration: "6.5s" },
  { left: "44%", delay: "2.1s", duration: "9s" },
  { left: "52%", delay: "0.9s", duration: "7.5s" },
  { left: "61%", delay: "3s", duration: "8s" },
  { left: "72%", delay: "1.8s", duration: "6s" },
  { left: "84%", delay: "2.6s", duration: "7.2s" },
  { left: "38%", delay: "4s", duration: "9.5s" },
  { left: "68%", delay: "3.5s", duration: "8.8s" },
  { left: "26%", delay: "5s", duration: "7.8s" },
  { left: "56%", delay: "4.5s", duration: "6.8s" },
] as const;

export function HeroEmbers() {
  return (
    <div className="forge-hero-embers" aria-hidden>
      {EMBERS.map((e, i) => (
        <span
          key={i}
          className="forge-ember"
          style={{
            left: e.left,
            animationDelay: e.delay,
            animationDuration: e.duration,
          }}
        />
      ))}
    </div>
  );
}
