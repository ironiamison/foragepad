"use client";

import { LIVE_DONATIONS } from "@/lib/impactData";

export function ImpactLiveDonations() {
  const items = [...LIVE_DONATIONS, ...LIVE_DONATIONS];

  return (
    <section className="impact-section impact-live-v2 impact-reveal" aria-label="Live activity">
      <div className="impact-section-head impact-section-head-row">
        <div>
          <p className="impact-kicker">Live activity</p>
          <h2 className="impact-heading">Fees routing in real time</h2>
        </div>
        <span className="impact-live-badge">
          <span className="impact-live-dot" aria-hidden />
          Sample feed
        </span>
      </div>

      <div className="impact-live-feed-wrap">
        <ul className="impact-live-feed">
          {items.map((d, i) => (
            <li key={`${d.id}-${i}`} className="impact-live-feed-item">
              <div className="impact-live-feed-main">
                <p className="impact-live-feed-headline">
                  <span className="impact-live-feed-amount mono">{d.amount}</span>
                  <span className="impact-live-feed-verb"> routed to </span>
                  <span className="impact-live-feed-cause">{d.cause}</span>
                </p>
                <p className="impact-live-feed-meta">{d.ago}</p>
              </div>
              <a href={d.txUrl} className="impact-live-feed-link">
                View transaction ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
