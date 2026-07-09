/**
 * Verified causes with official crypto donation info.
 *
 * `walletType: "static"` — ETH address published on the org's official site (safe to pre-fill at launch).
 * `walletType: "dynamic"` — org uses The Giving Block / per-donor addresses; link to their page to confirm.
 *
 * The same 0x address controls funds on any EVM chain (including Robinhood Chain).
 */

/** Local copies of official org logos in /public/assets/causes/ */
const CAUSE_LOGO_EXT: Record<string, "svg" | "png" | "jpg"> = {
  "st-jude": "svg",
  eff: "png",
  "protocol-guild": "svg",
  gitcoin: "svg",
  "feeding-america": "svg",
  "charity-water": "svg",
  "direct-relief": "png",
  "save-children": "jpg",
  msf: "svg",
  unicef: "svg",
  "red-cross": "svg",
  trevor: "png",
  wwf: "png",
  wck: "svg",
  "humane-society": "svg",
};

export function causeLogoUrl(id: string): string {
  const ext = CAUSE_LOGO_EXT[id] ?? "svg";
  return `/assets/causes/${id}-logo.${ext}`;
}

export type CauseCategoryGroup = Exclude<
  import("@/lib/impactCauseStats").CauseCategoryFilter,
  "all"
>;

export type VerifiedCause = {
  id: string;
  name: string;
  category: string;
  categoryGroup: CauseCategoryGroup;
  description: string;
  websiteUrl: string;
  cryptoDonationUrl: string;
  verifyUrl: string;
  walletType: "static" | "dynamic";
  /** Official static ETH address when published by the org */
  wallet?: `0x${string}`;
  /** Official org logo (hosted locally under /public/assets/causes/) */
  logoUrl: string;
};

export const VERIFIED_CAUSES: VerifiedCause[] = [
  {
    id: "st-jude",
    name: "St. Jude Children's Research Hospital",
    category: "Medical research",
    categoryGroup: "medical",
    description: "Childhood cancer research and treatment — families never receive a bill from St. Jude.",
    websiteUrl: "https://www.stjude.org",
    cryptoDonationUrl: "https://www.stjude.org/donate/crypto.html",
    verifyUrl: "https://www.stjude.org/donate/crypto.html",
    walletType: "static",
    wallet: "0x92EE2370b56DC32794A6CD72585dC01d4288D314",
    logoUrl: causeLogoUrl("st-jude"),
  },
  {
    id: "eff",
    name: "Electronic Frontier Foundation",
    category: "Digital rights",
    categoryGroup: "human-rights",
    description: "Defends privacy, free expression, and innovation online.",
    websiteUrl: "https://www.eff.org",
    cryptoDonationUrl: "https://www.eff.org/pages/other-ways-give-and-donor-support",
    verifyUrl: "https://www.eff.org/pages/other-ways-give-and-donor-support",
    walletType: "static",
    wallet: "0x1ca9EB2a5C213d417269134b80111F57e1644105",
    logoUrl: causeLogoUrl("eff"),
  },
  {
    id: "protocol-guild",
    name: "Protocol Guild",
    category: "Public goods",
    categoryGroup: "open-source",
    description: "Funds Ethereum core protocol contributors through on-chain vesting.",
    websiteUrl: "https://www.protocolguild.org",
    cryptoDonationUrl: "https://protocol-guild.readthedocs.io/en/latest/03-donate.html",
    verifyUrl: "https://protocol-guild.readthedocs.io/en/latest/03-donate.html",
    walletType: "static",
    wallet: "0x4EA88fa76848a8BBAB72613d4171df1eBcf68399",
    logoUrl: causeLogoUrl("protocol-guild"),
  },
  {
    id: "gitcoin",
    name: "Gitcoin",
    category: "Public goods",
    categoryGroup: "public-goods",
    description: "DAO treasury supporting open-source and public-goods funding on Ethereum.",
    websiteUrl: "https://www.gitcoin.co",
    cryptoDonationUrl: "https://manual.gitcoin.co/introduction-and-overview/dao-finances",
    verifyUrl: "https://manual.gitcoin.co/introduction-and-overview/dao-finances",
    walletType: "static",
    wallet: "0x57a8865cfb1ecef7253c27da6b4bc3daee5be518",
    logoUrl: causeLogoUrl("gitcoin"),
  },
  {
    id: "feeding-america",
    name: "Feeding America",
    category: "Hunger relief",
    categoryGroup: "disaster-relief",
    description: "Nationwide network of food banks serving millions of people every year.",
    websiteUrl: "https://www.feedingamerica.org",
    cryptoDonationUrl: "https://www.feedingamerica.org/ways-to-give/bitcoin-cryptocurrency",
    verifyUrl: "https://www.feedingamerica.org/ways-to-give/bitcoin-cryptocurrency",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("feeding-america"),
  },
  {
    id: "charity-water",
    name: "charity: water",
    category: "Clean water",
    categoryGroup: "environment",
    description: "Brings clean and safe drinking water to people in developing countries.",
    websiteUrl: "https://www.charitywater.org",
    cryptoDonationUrl: "https://www.charitywater.org/crypto",
    verifyUrl: "https://www.charitywater.org/crypto",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("charity-water"),
  },
  {
    id: "direct-relief",
    name: "Direct Relief",
    category: "Disaster relief",
    categoryGroup: "disaster-relief",
    description: "Medical aid and emergency response for people affected by poverty and disaster.",
    websiteUrl: "https://www.directrelief.org",
    cryptoDonationUrl: "https://www.directrelief.org/donate/crypto/",
    verifyUrl: "https://www.directrelief.org/donate/crypto/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("direct-relief"),
  },
  {
    id: "save-children",
    name: "Save the Children",
    category: "Children",
    categoryGroup: "children",
    description: "Health, education, and protection for children in the U.S. and worldwide.",
    websiteUrl: "https://www.savethechildren.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/save-the-children/",
    verifyUrl: "https://thegivingblock.com/donate/save-the-children/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("save-children"),
  },
  {
    id: "msf",
    name: "Doctors Without Borders",
    category: "Medical aid",
    categoryGroup: "medical",
    description: "Emergency medical care in crisis zones around the world.",
    websiteUrl: "https://www.doctorswithoutborders.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/doctors-without-borders-usa-inc/",
    verifyUrl: "https://thegivingblock.com/donate/doctors-without-borders-usa-inc/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("msf"),
  },
  {
    id: "unicef",
    name: "UNICEF",
    category: "Children",
    categoryGroup: "children",
    description: "UN agency providing humanitarian aid to children globally.",
    websiteUrl: "https://www.unicef.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/unicef-usa/",
    verifyUrl: "https://thegivingblock.com/donate/unicef-usa/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("unicef"),
  },
  {
    id: "red-cross",
    name: "American Red Cross",
    category: "Disaster relief",
    categoryGroup: "disaster-relief",
    description: "Disaster relief, blood services, and emergency support across the U.S.",
    websiteUrl: "https://www.redcross.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/american-national-red-cross/",
    verifyUrl: "https://thegivingblock.com/donate/american-national-red-cross/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("red-cross"),
  },
  {
    id: "trevor",
    name: "The Trevor Project",
    category: "LGBTQ+ youth",
    categoryGroup: "human-rights",
    description: "Crisis intervention and suicide prevention for LGBTQ+ young people.",
    websiteUrl: "https://www.thetrevorproject.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/the-trevor-project/",
    verifyUrl: "https://thegivingblock.com/donate/the-trevor-project/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("trevor"),
  },
  {
    id: "wwf",
    name: "World Wildlife Fund",
    category: "Conservation",
    categoryGroup: "environment",
    description: "Wildlife conservation and environmental protection worldwide.",
    websiteUrl: "https://www.worldwildlife.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/world-wildlife-fund-us/",
    verifyUrl: "https://thegivingblock.com/donate/world-wildlife-fund-us/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("wwf"),
  },
  {
    id: "wck",
    name: "World Central Kitchen",
    category: "Food relief",
    categoryGroup: "disaster-relief",
    description: "Provides meals in response to humanitarian, climate, and community crises.",
    websiteUrl: "https://wck.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/world-central-kitchen-inc/",
    verifyUrl: "https://thegivingblock.com/donate/world-central-kitchen-inc/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("wck"),
  },
  {
    id: "humane-society",
    name: "Humane Society",
    category: "Animal welfare",
    categoryGroup: "animals",
    description: "Animal rescue, advocacy, and protection programs.",
    websiteUrl: "https://www.humanesociety.org",
    cryptoDonationUrl: "https://thegivingblock.com/donate/the-humane-society-of-the-united-states/",
    verifyUrl: "https://thegivingblock.com/donate/the-humane-society-of-the-united-states/",
    walletType: "dynamic",
    logoUrl: causeLogoUrl("humane-society"),
  },
];

export function shortAddress(addr: string): string {
  if (addr.length < 12) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function etherscanAddress(addr: string): string {
  return `https://etherscan.io/address/${addr}`;
}

/** Build launch wizard URL with charity preset + optional pre-filled fields */
export function charityLaunchHref(cause: VerifiedCause): string {
  const params = new URLSearchParams({ charity: "1" });
  params.set("cause", cause.name);
  params.set("url", cause.cryptoDonationUrl);
  if (cause.walletType === "static" && cause.wallet) {
    params.set("wallet", cause.wallet);
  }
  return `/launch?${params.toString()}`;
}

export function verifiedCauseById(id: string): VerifiedCause | undefined {
  return VERIFIED_CAUSES.find((c) => c.id === id);
}

/** Causes with a published static ETH wallet (for stats + logo cloud) */
export const STATIC_WALLET_CAUSES = VERIFIED_CAUSES.filter(
  (c) => c.walletType === "static" && c.wallet,
);
