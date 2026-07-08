const FLOATERS = [
  { left: "6%", bottom: "12%", delay: "0s", dur: "11s" },
  { left: "14%", bottom: "8%", delay: "2s", dur: "9s" },
  { left: "22%", bottom: "18%", delay: "4s", dur: "12s" },
  { left: "35%", bottom: "6%", delay: "1s", dur: "10s" },
  { left: "48%", bottom: "14%", delay: "3s", dur: "13s" },
  { left: "58%", bottom: "10%", delay: "5s", dur: "9.5s" },
  { left: "71%", bottom: "16%", delay: "2.5s", dur: "11.5s" },
  { left: "82%", bottom: "7%", delay: "6s", dur: "10.5s" },
  { left: "91%", bottom: "13%", delay: "1.5s", dur: "12.5s" },
] as const;

export function FurnaceBackdrop() {
  return (
    <div className="furnace-backdrop" aria-hidden>
      <div className="furnace-backdrop-glow" />
      <div className="furnace-backdrop-embers" />
      {FLOATERS.map((f, i) => (
        <span
          key={i}
          className="furnace-ember-float"
          style={{
            left: f.left,
            bottom: f.bottom,
            animationDelay: f.delay,
            animationDuration: f.dur,
          }}
        />
      ))}
    </div>
  );
}
