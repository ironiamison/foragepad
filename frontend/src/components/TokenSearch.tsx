"use client";

import { useRouter } from "next/navigation";
import { useState, FormEvent, useEffect, useRef } from "react";
import { useLaunches, searchLaunches } from "@/hooks/useLaunches";
import { isPreviewMode } from "@/lib/appMode";

export function TokenSearch({ mobile = false }: { mobile?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hint, setHint] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { launches, count } = useLaunches();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setHint("");
    const trimmed = q.trim();
    if (!trimmed) return;

    if (/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      router.push(`/token/${trimmed.toLowerCase()}`);
      return;
    }

    if (isPreviewMode(count)) {
      setHint("Search by symbol works after contracts are deployed.");
      return;
    }

    const hit = searchLaunches(launches, trimmed);
    if (hit) {
      router.push(`/token/${hit.token}`);
    } else {
      setHint("No token found — paste a 0x contract address.");
    }
  }

  return (
    <form onSubmit={onSubmit} className={`search-bar ${mobile ? "search-bar-mobile flex" : "header-search hidden lg:flex"}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="search-icon shrink-0" aria-hidden>
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          if (hint) setHint("");
        }}
        placeholder={mobile ? "Search tokens…" : "Search name, ticker, or 0x…"}
        className="search-input"
      />
      {!mobile && <kbd className="search-kbd">/</kbd>}
      {hint && <span className="search-hint">{hint}</span>}
    </form>
  );
}
