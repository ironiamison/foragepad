"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useLaunchCount } from "@/hooks/useLaunches";
import { furnaceStatus } from "@/lib/appMode";
import { PLATFORM_FEE_LABEL } from "@/lib/chain";
import { LiveForgePanel } from "@/components/LiveForgePanel";
import { HeroEmbers } from "@/components/HeroEmbers";

export function HeroSection() {
  const { count, hasFactory } = useLaunchCount();
  const status = furnaceStatus(count);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [soundOn, setSoundOn] = useState(false);

  const toggleSound = async () => {
    const video = videoRef.current;
    if (!video) return;
    const next = !soundOn;
    video.muted = !next;
    setSoundOn(next);
    if (next) {
      try {
        await video.play();
      } catch {
        /* play may be interrupted; ignore */
      }
    }
  };

  const badge =
    status === "live"
      ? { label: "Live on Robinhood Chain", className: "forge-hero-badge forge-hero-badge-live" }
      : status === "ready"
        ? { label: "Contracts deployed — awaiting first launch", className: "forge-hero-badge forge-hero-badge-ready" }
        : { label: "Preview — sample data", className: "forge-hero-badge forge-hero-badge-preview" };

  return (
    <section className="forge-hero">
      <div className="forge-hero-bg" aria-hidden>
        <video
          ref={videoRef}
          className="forge-hero-bg-video"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/assets/hero-blacksmith.png"
        >
          <source src="/assets/hero-bg.mp4" type="video/mp4" />
        </video>
        <div className="forge-hero-bg-heat" />
        <div className="forge-hero-bg-smoke" />
        <div className="forge-hero-bg-radial" />
        <div className="forge-hero-bg-vignette" />
        <div className="forge-hero-bg-embers" />
        <HeroEmbers />
      </div>

      <div className="container-main forge-hero-grid">
        <div className="forge-hero-copy">
          <div className={badge.className}>
            <span className="live-dot" />
            {badge.label}
          </div>

          <h1 className="forge-hero-title">
            Forge it. Trade it.<br />
            <span className="forge-hero-title-accent">Burn it.</span>
          </h1>

          <p className="forge-hero-sub">
            The fair-launch furnace on Robinhood Chain. Spin up a bonding-curve token in seconds — no presale, no
            team allocation. Graduate near a $44k cap into Uniswap V3 with <strong>LP locked forever</strong> — it
            can&apos;t be rugged and it pays the creator fees for life, while {PLATFORM_FEE_LABEL} of every trade
            buys back and burns $FURNACE.
          </p>

          <div className="forge-hero-ctas">
            <Link href="/launch" className="btn-forge-primary">
              {hasFactory ? "Launch a token" : "Open launch wizard"}
              <span aria-hidden>↗</span>
            </Link>
            <Link href="/#all-launches" className="btn-forge-secondary">
              Explore
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>

        <LiveForgePanel />
      </div>

      <button
        type="button"
        className={`forge-hero-sound ${soundOn ? "forge-hero-sound-on" : ""}`}
        onClick={toggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? "Mute background video" : "Play background video sound"}
      >
        {soundOn ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path d="M16.5 8.5a5 5 0 0 1 0 7M18.8 6.2a8 8 0 0 1 0 11.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path d="M17 9.5l4 5M21 9.5l-4 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )}
        <span>{soundOn ? "Sound on" : "Sound off"}</span>
      </button>
    </section>
  );
}
