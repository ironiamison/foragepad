export type DocSection = {
  id: string;
  title: string;
  href: string;
};

export const DOC_NAV: DocSection[] = [
  { id: "overview", title: "Overview", href: "/docs" },
  { id: "getting-started", title: "Getting Started", href: "/docs/getting-started" },
  { id: "launch", title: "Launch a Token", href: "/docs/launch" },
  { id: "charity", title: "Charity Launches", href: "/docs/charity" },
  { id: "trading", title: "Trading & Curves", href: "/docs/trading" },
  { id: "fees", title: "Fees & Flywheel", href: "/docs/fees" },
  { id: "graduation", title: "Graduation", href: "/docs/graduation" },
  { id: "profiles", title: "Token Profiles", href: "/docs/profiles" },
  { id: "api", title: "Launch API", href: "/docs/api" },
  { id: "marketing", title: "Marketing & Onboarding", href: "/docs/marketing" },
  { id: "faq", title: "FAQ", href: "/docs/faq" },
];

export const DOCS_VERSION = "v1.0";
