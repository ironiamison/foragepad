import Link from "next/link";

export function PreviewBanner({ message }: { message?: string }) {
  return (
    <div className="preview-banner" role="status">
      <span className="preview-banner-badge">Preview</span>
      <p className="preview-banner-text">
        {message ??
          "Contracts not configured. Set NEXT_PUBLIC_FACTORY_ADDRESS after deploy."}
      </p>
      <Link href="/launch" className="preview-banner-link">
        Open wizard →
      </Link>
    </div>
  );
}

export function EmptyLaunches() {
  return (
    <div className="empty-launches">
      <div className="empty-launches-icon" aria-hidden />
      <h3 className="empty-launches-title">No launches yet</h3>
      <p className="empty-launches-text">
        The curve is empty on Robinhood Chain. Deploy the factory, then launch the first token.
      </p>
      <Link href="/launch" className="btn-forge-primary btn-sm mt-4 inline-flex">
        Launch on Robinhood Chain
      </Link>
    </div>
  );
}
