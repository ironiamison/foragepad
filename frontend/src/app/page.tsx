import { Suspense } from "react";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { HeroSection } from "@/components/HeroSection";
import { FeaturedTokens } from "@/components/FeaturedTokens";
import { PlatformStats } from "@/components/PlatformStats";
import { TopVolumeStrip } from "@/components/TopVolumeStrip";
import { FeaturesGrid } from "@/components/FeaturesGrid";
import { ExploreFeed } from "@/components/ExploreFeed";
import { SiteFooter } from "@/components/SiteFooter";
import { TermsGate } from "@/components/TermsGate";

export default function HomePage() {
  return (
    <PageShell>
      <TermsGate />
      <Header />
      <HeroSection />

      <main className="home-main container-main pb-12">
        <section className="home-stats">
          <PlatformStats />
        </section>

        <FeaturedTokens />

        <TopVolumeStrip />

        <section className="home-features">
          <FeaturesGrid />
        </section>

        <section id="all-launches" className="home-explore mt-14">
          <h2 className="home-section-title">All launches</h2>
          <Suspense fallback={<p className="text-muted text-sm">Loading launches…</p>}>
            <ExploreFeed />
          </Suspense>
        </section>
      </main>

      <SiteFooter />
    </PageShell>
  );
}
