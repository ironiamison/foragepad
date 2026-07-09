"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { ImpactHero } from "@/components/impact/ImpactHero";
import { ImpactSocialProof } from "@/components/impact/ImpactSocialProof";
import { ImpactFlowStrip } from "@/components/impact/ImpactFlowStrip";
import { ImpactLiveDonations } from "@/components/impact/ImpactLiveDonations";
import { ImpactFeaturedCauses } from "@/components/impact/ImpactFeaturedCauses";
import { ImpactCauseDirectory } from "@/components/impact/ImpactCauseDirectory";
import { ImpactFeaturedCampaigns } from "@/components/impact/ImpactFeaturedCampaigns";
import { ImpactGivingBlockFooter } from "@/components/impact/ImpactGivingBlockFooter";

export default function CharityPage() {
  return (
    <PageShell className="impact-page-shell">
      <Header />

      <main className="impact-page">
        <ImpactHero />
        <ImpactSocialProof />
        <ImpactFlowStrip />
        <ImpactLiveDonations />
        <ImpactFeaturedCauses />
        <ImpactCauseDirectory />
        <ImpactFeaturedCampaigns />

        <section className="impact-cta-band impact-reveal">
          <div className="impact-cta-copy">
            <h2 className="impact-cta-title">Launch for a cause today</h2>
            <p className="impact-cta-lead">Gas only. Fees route on-chain from day one.</p>
          </div>
          <Link href="/launch?charity=1" className="impact-btn impact-btn-primary impact-btn-lg">
            Start Fundraising
          </Link>
        </section>

        <ImpactGivingBlockFooter />
      </main>

      <SiteFooter />
    </PageShell>
  );
}
