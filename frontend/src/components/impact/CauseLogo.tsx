/** Official org logos for the Impact verified-causes directory. */

import { causeLogoUrl } from "@/lib/verifiedCauses";

export function CauseLogoBanner({
  id,
  name,
  logoUrl,
}: {
  id: string;
  name: string;
  logoUrl: string;
}) {
  return (
    <div className="impact-cause-logo-banner">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoUrl}
        alt={`${name} logo`}
        className="impact-cause-logo-banner-img"
        onError={(e) => {
          const el = e.currentTarget;
          if (el.dataset.fallback) return;
          el.dataset.fallback = "1";
          el.src = causeLogoUrl(id);
        }}
      />
    </div>
  );
}
