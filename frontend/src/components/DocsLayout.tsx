import Link from "next/link";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteFooter";
import { Logo } from "@/components/Logo";
import { DOC_NAV, DOCS_VERSION } from "@/lib/docs";
import { DocsNav } from "@/components/DocsNav";

export function DocsLayout({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <PageShell className="docs-shell">
      <Header />
      <div className="docs-hero">
        <div className="container-main docs-hero-inner">
          <div className="docs-hero-badge">
            <Logo size={28} />
            <span>Documentation · {DOCS_VERSION}</span>
          </div>
          <h1 className="docs-hero-title">{title}</h1>
          {description && <p className="docs-hero-desc">{description}</p>}
        </div>
      </div>

      <div className="container-main docs-layout pb-20">
        <aside className="docs-sidebar">
          <p className="label mb-3">Contents</p>
          <DocsNav />
          <div className="docs-sidebar-cta">
            <p className="text-xs text-[var(--text-muted)]">Open the launch wizard</p>
            <Link href="/launch" className="btn-forge-primary btn-sm mt-3 w-full text-center">
              Launch token
            </Link>
          </div>
        </aside>
        <article className="docs-content prose-furnace">{children}</article>
      </div>
      <SiteFooter />
    </PageShell>
  );
}

function DocSection({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="docs-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export { DocSection };
