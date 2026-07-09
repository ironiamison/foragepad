/** Placeholder + swappable data for the /charity Impact landing page. */

export type TrustedCause = {
  id: string;
  name: string;
  /** When set, renders `<img>`; otherwise a text wordmark fallback. */
  logoUrl?: string;
};

export type LiveDonation = {
  id: string;
  wallet: string;
  cause: string;
  amount: string;
  ago: string;
  txUrl: string;
};

export type FeaturedCampaignPlaceholder = {
  id: string;
  name: string;
  cause: string;
  description: string;
  raised: string;
  goal: string;
  progress: number;
  verified: boolean;
  href: string;
};

export const TRUSTED_CAUSES: TrustedCause[] = [
  { id: "red-cross", name: "Red Cross" },
  { id: "unicef", name: "UNICEF" },
  { id: "msf", name: "Doctors Without Borders" },
  { id: "wwf", name: "World Wildlife Fund" },
  { id: "save-children", name: "Save the Children" },
  { id: "st-jude", name: "St. Jude" },
  { id: "feeding-america", name: "Feeding America" },
  { id: "charity-water", name: "Charity: Water" },
  { id: "direct-relief", name: "Direct Relief" },
  { id: "trevor", name: "The Trevor Project" },
  { id: "givewell", name: "GiveWell" },
  { id: "khan", name: "Khan Academy" },
  { id: "wikimedia", name: "Wikimedia Foundation" },
  { id: "eff", name: "Electronic Frontier Foundation" },
  { id: "osc", name: "Open Source Collective" },
  { id: "gitcoin", name: "Gitcoin" },
  { id: "code-org", name: "Code.org" },
  { id: "rainforest", name: "Rainforest Trust" },
  { id: "humane", name: "Humane Society" },
  { id: "wck", name: "World Central Kitchen" },
];

export const LIVE_DONATIONS: LiveDonation[] = [
  {
    id: "d1",
    wallet: "0x7a31…cF2e",
    cause: "Feeding America",
    amount: "0.42 ETH",
    ago: "2 minutes ago",
    txUrl: "#",
  },
  {
    id: "d2",
    wallet: "0x4b92…91A0",
    cause: "Gitcoin",
    amount: "1.28 ETH",
    ago: "30 seconds ago",
    txUrl: "#",
  },
  {
    id: "d3",
    wallet: "0x1c8f…D44b",
    cause: "St. Jude",
    amount: "0.18 ETH",
    ago: "5 minutes ago",
    txUrl: "#",
  },
  {
    id: "d4",
    wallet: "0x9e03…7C1a",
    cause: "Direct Relief",
    amount: "0.31 ETH",
    ago: "12 minutes ago",
    txUrl: "#",
  },
  {
    id: "d5",
    wallet: "0x2f71…B8e3",
    cause: "The Trevor Project",
    amount: "0.55 ETH",
    ago: "18 minutes ago",
    txUrl: "#",
  },
  {
    id: "d6",
    wallet: "0x8d44…2F09",
    cause: "charity: water",
    amount: "0.09 ETH",
    ago: "24 minutes ago",
    txUrl: "#",
  },
];

export const FEE_PATH_STEPS = [
  { key: "trade", label: "Trade", detail: "Buy or sell on Foragepad" },
  { key: "fee", label: "Creator fee", detail: "Accrues on every swap" },
  { key: "wallet", label: "Charity wallet", detail: "Set at launch, immutable" },
  { key: "receipt", label: "Public receipt", detail: "Verifiable on Blockscout" },
] as const;
