"use client";

import { EXPLORE_SORT_OPTIONS, ExploreSortMode } from "@/lib/exploreSort";

type Props = {
  sort: ExploreSortMode;
  onSortChange: (s: ExploreSortMode) => void;
  profileFilter: string;
  onProfileChange: (p: string) => void;
  launchCount?: number;
  live?: boolean;
};

const PROFILES = ["ALL", "Memecoin", "Growth", "Bluechip", "Custom", "Charity"];

export function ExploreToolbar({
  sort,
  onSortChange,
  profileFilter,
  onProfileChange,
  launchCount,
  live,
}: Props) {
  return (
    <div className="explore-toolbar">
      <div className="explore-toolbar-row explore-toolbar-stats">
        <div className="toolbar-stat">
          <span className="label">Tokens</span>
          <span className="mono text-sm font-semibold">{launchCount ?? "—"}</span>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-chain toolbar-chain-static">
          <span className="chain-dot" />
          Robinhood Chain
          <span className="toolbar-chain-id mono">4663</span>
        </div>
        {live && (
          <>
            <div className="toolbar-divider hidden sm:block" />
            <span className="explore-live-pill">
              <span className="live-dot" />
              Live
            </span>
          </>
        )}
      </div>

      <div className="explore-sort-scroll">
        <div className="filter-row explore-sort-row">
          {EXPLORE_SORT_OPTIONS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSortChange(id)}
              className={`filter-pill ${sort === id ? "filter-pill-active" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="explore-profile-row">
        {PROFILES.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onProfileChange(p)}
            className={`filter-pill filter-pill-sm ${profileFilter === p ? "filter-pill-active" : ""}`}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

export type { ExploreSortMode };
