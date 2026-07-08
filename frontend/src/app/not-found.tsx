import Link from "next/link";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <PageShell>
      <Header />
      <main className="container-main flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="label text-[var(--accent)]">404</p>
        <h1 className="hero-title mt-4 !text-4xl">This page isn&apos;t in the furnace</h1>
        <p className="mt-4 max-w-md text-sm text-[var(--text-muted)]">
          The route doesn&apos;t exist. These pages do:
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-outline btn-sm">
            Explore
          </Link>
          <Link href="/launch" className="btn-forge-primary btn-sm">
            Launch token
          </Link>
          <Link href="/pulse" className="btn btn-outline btn-sm">
            Pulse
          </Link>
        </div>
      </main>
      <SiteFooter />
    </PageShell>
  );
}
