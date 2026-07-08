"use client";

import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { PulseBoard } from "@/components/PulseBoard";

export default function PulsePage() {
  return (
    <PageShell className="furnace-page pulse-page">
      <Header />
      <main className="container-main pulse-page-main pb-24">
        <PulseBoard />
      </main>
      <SiteFooter />
    </PageShell>
  );
}
