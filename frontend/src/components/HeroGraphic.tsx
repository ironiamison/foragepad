export function HeroGraphic() {
  return (
    <div className="hero-graphic" aria-hidden>
      <img src="/assets/hero-furnace.svg" alt="" className="hero-graphic-bg" />
      <div className="hero-graphic-flame hero-graphic-flame-left" />
      <div className="hero-graphic-flame hero-graphic-flame-center" />
      <div className="hero-graphic-flame hero-graphic-flame-right" />
      <div className="hero-graphic-embers" />
    </div>
  );
}
