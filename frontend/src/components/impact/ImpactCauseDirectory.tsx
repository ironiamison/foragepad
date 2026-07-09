"use client";

import { useMemo, useState } from "react";
import { useLaunches } from "@/hooks/useLaunches";
import { useCharityTokenSet } from "@/hooks/useCharityTokenSet";
import { useEthUsd } from "@/hooks/useEthUsd";
import { VERIFIED_CAUSES } from "@/lib/verifiedCauses";
import {
  attachStats,
  buildCauseStatsMap,
  CAUSE_CATEGORY_FILTERS,
  CAUSE_SORT_OPTIONS,
  filterCauses,
  sortCauses,
  type CauseCategoryFilter,
  type CauseSort,
} from "@/lib/impactCauseStats";
import { ImpactCauseCard } from "@/components/impact/ImpactCauseCard";

export function ImpactCauseDirectory() {
  const { launches } = useLaunches();
  const charityTokens = useCharityTokenSet(launches);
  const ethUsd = useEthUsd();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CauseCategoryFilter>("all");
  const [sort, setSort] = useState<CauseSort>("trending");

  const causes = useMemo(() => {
    const statsMap = buildCauseStatsMap(launches, charityTokens, ethUsd);
    const withStats = attachStats(VERIFIED_CAUSES, statsMap);
    const filtered = filterCauses(withStats, query, category);
    return sortCauses(filtered, sort);
  }, [launches, charityTokens, ethUsd, query, category, sort]);

  return (
    <section id="causes" className="impact-section impact-directory impact-reveal">
      <div className="impact-section-head">
        <p className="impact-kicker">All causes</p>
        <h2 className="impact-heading">Verified cause directory</h2>
      </div>

      <div className="impact-directory-toolbar">
        <label className="impact-search">
          <span className="sr-only">Search causes</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path d="M16 16l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search causes…"
            className="impact-search-input"
          />
        </label>

        <div className="impact-directory-filters">
          <span className="impact-filter-label">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as CauseSort)}
            className="impact-select"
            aria-label="Sort causes"
          >
            {CAUSE_SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="impact-category-row" role="tablist" aria-label="Cause categories">
        {CAUSE_CATEGORY_FILTERS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={`impact-category-pill${category === cat.id ? " impact-category-pill-active" : ""}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {causes.length === 0 ? (
        <div className="impact-empty impact-empty-panel">
          <p>No causes match your search.</p>
        </div>
      ) : (
        <div className="impact-directory-grid">
          {causes.map((cause) => (
            <ImpactCauseCard key={cause.id} cause={cause} />
          ))}
        </div>
      )}

      <p className="impact-directory-foot">
        {causes.length} of {VERIFIED_CAUSES.length} verified causes
      </p>
    </section>
  );
}
