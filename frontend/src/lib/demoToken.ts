import { DEMO_LAUNCHES, type DemoLaunch } from "@/lib/demo";

export type DemoTokenView = DemoLaunch & {
  description: string;
  twitter?: string;
  telegram?: string;
  website?: string;
};

const DEMO_COPY: Record<string, Partial<DemoTokenView>> = {
  "demo-furnace": {
    description: "The protocol token preview — bonding curve on Robinhood Chain.",
    twitter: "https://x.com/",
  },
  "demo-fire": {
    description: "Feed the fire. Fair launch memecoin sample.",
  },
  "demo-rh": {
    description: "Robinhood Chain community token — preview layout only.",
    telegram: "https://t.me/",
  },
};

export function findDemoToken(slug: string): DemoTokenView | null {
  const key = slug.toLowerCase();
  const row = DEMO_LAUNCHES.find((d) => d.token.toLowerCase() === key);
  if (!row) return null;
  return { ...row, description: DEMO_COPY[key]?.description ?? "Sample token for preview mode.", ...DEMO_COPY[key] };
}

export function isDemoTokenSlug(slug: string): boolean {
  return findDemoToken(slug) != null;
}
