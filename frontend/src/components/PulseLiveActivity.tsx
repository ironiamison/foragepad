"use client";

import Link from "next/link";
import { PULSE_ACTIVITY_DEMO, type PulseActivityEvent } from "@/lib/demo";
import { isPreviewMode } from "@/lib/appMode";
import { useLaunches } from "@/hooks/useLaunches";
import { timeAgo } from "@/lib/format";
import { IconFire, IconSpark } from "@/components/icons";

function ActivityIcon({ kind }: { kind: PulseActivityEvent["kind"] }) {
  const cls = "pulse-activity-icon";
  if (kind === "new") return <IconSpark size={12} className={cls} />;
  if (kind === "burn") return <IconFire size={12} className={cls} />;
  if (kind === "buy") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cls}>
        <circle cx="9" cy="20" r="1" />
        <circle cx="17" cy="20" r="1" />
        <path d="M2 2h2l2.4 12h11.2l2.4-8H6" />
      </svg>
    );
  }
  if (kind === "graduated") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cls}>
        <path d="M3 18h18v2H3v-2zM5 16l2.5-9 4.5 5 4.5-5L19 16H5z" />
      </svg>
    );
  }
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cls}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function PulseLiveActivity() {
  const { count, launches } = useLaunches();
  const preview = isPreviewMode(count);

  const liveEvents: PulseActivityEvent[] = launches.slice(0, 5).map((l, i) => ({
    id: l.token,
    kind: l.isInstant ? "new" : l.graduated ? "graduated" : i % 2 === 0 ? "buy" : "progress",
    label: l.isInstant ? "Live" : l.graduated ? "Graduated" : i % 2 === 0 ? "Buy" : "Progress",
    symbol: `$${l.symbol}`,
    value: l.isInstant || l.graduated ? "" : `${l.progressPct.toFixed(0)}%`,
    ago: timeAgo(l.createdAt),
  }));

  const events = preview ? PULSE_ACTIVITY_DEMO : liveEvents.length > 0 ? liveEvents : PULSE_ACTIVITY_DEMO;

  return (
    <footer className="pulse-activity-bar">
      <div className="pulse-activity-label">
        <span className="pulse-activity-dot" aria-hidden />
        Live activity
      </div>
      <div className="pulse-activity-track-wrap">
        <div className="pulse-activity-track">
          {[...events, ...events].map((e, i) => (
            <div key={`${e.id}-${i}`} className="pulse-activity-item">
              <ActivityIcon kind={e.kind} />
              <span className="pulse-activity-kind">{e.label}</span>
              <span className="pulse-activity-symbol">{e.symbol}</span>
              {e.value && <span className="pulse-activity-value">{e.value}</span>}
              <span className="pulse-activity-ago">{e.ago}</span>
            </div>
          ))}
        </div>
      </div>
      <Link href="/pulse" className="pulse-activity-viewall">
        All activity →
      </Link>
    </footer>
  );
}
