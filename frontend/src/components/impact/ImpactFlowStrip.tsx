const STEPS = [
  { label: "Launch token", detail: "Pick a verified cause" },
  { label: "Trades generate fees", detail: "Every swap on Foragepad" },
  { label: "Fees route automatically", detail: "Non-custodial, on-chain" },
  { label: "Cause gets paid", detail: "Public receipt on Blockscout" },
] as const;

export function ImpactFlowStrip() {
  return (
    <section className="impact-flow-strip impact-reveal" aria-label="How fees route">
      <ol className="impact-flow-strip-list">
        {STEPS.map((step, i) => (
          <li key={step.label} className="impact-flow-strip-step">
            <span className="impact-flow-strip-num">{i + 1}</span>
            <div className="impact-flow-strip-copy">
              <span className="impact-flow-strip-label">{step.label}</span>
              <span className="impact-flow-strip-detail">{step.detail}</span>
            </div>
            {i < STEPS.length - 1 && (
              <span className="impact-flow-strip-arrow" aria-hidden>
                ↓
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
