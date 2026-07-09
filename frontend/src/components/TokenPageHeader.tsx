"use client";

import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { TokenAvatar } from "@/components/TokenAvatar";
import { useResolvedImage } from "@/hooks/useTokenImage";
import { shortAddress, timeAgo } from "@/lib/format";
import { explorerAddress, explorerToken } from "@/lib/explorer";

const PROFILES = ["Memecoin", "Growth", "Bluechip", "Custom"];
const FEE_MODES = ["Staking", "Creator", "Buyback & Burn", "Add Liquidity", "None"];

type Socials = {
  twitter?: string;
  telegram?: string;
  discord?: string;
  github?: string;
  gitbook?: string;
  website?: string;
};

type Props = {
  token: string;
  symbol: string;
  name: string;
  creator: string;
  createdAt?: bigint;
  imageUrl?: string | null;
  dexImageUrl?: string | null;
  bannerUrl?: string | null;
  description?: string;
  profile?: number;
  feeDistribution?: number;
  graduated?: boolean;
  socials?: Socials;
  feeRecipient?: string;
  charityName?: string;
  isCharity?: boolean;
  preview?: boolean;
};

export function TokenPageHeader({
  token,
  symbol,
  name,
  creator,
  createdAt,
  imageUrl,
  dexImageUrl,
  bannerUrl,
  description,
  profile,
  feeDistribution,
  graduated,
  socials,
  feeRecipient,
  charityName,
  isCharity,
  preview,
}: Props) {
  const isEthAddress = token.startsWith("0x");
  const resolvedImage = useResolvedImage(imageUrl, dexImageUrl);

  return (
    <>
      <div
        className="token-page-banner"
        style={
          bannerUrl
            ? {
                backgroundImage: `linear-gradient(to bottom, rgba(6,4,3,0.25), rgba(6,4,3,0.92)), url(${bannerUrl})`,
              }
            : undefined
        }
      />

      <div className="token-page-hero">
        <Link href="/" className="token-page-back">
          ← Explore
        </Link>

        <div className="token-page-identity">
          {resolvedImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={resolvedImage} alt="" className="token-page-avatar-img" />
          ) : (
            <TokenAvatar symbol={symbol} size={88} className="token-page-avatar" />
          )}

          <div className="token-page-identity-copy">
            <div className="token-page-title-row">
              <h1 className="token-page-name">{name}</h1>
              {preview && <span className="sample-tag">Preview</span>}
              {graduated && <span className="token-page-grad-badge">Graduated</span>}
            </div>
            <p className="token-page-ticker">${symbol}</p>

            <div className="token-page-meta-row">
              {isEthAddress ? (
                <>
                  <span className="mono token-page-ca">{shortAddress(token, 6)}</span>
                  <CopyButton text={token} label="Copy CA" />
                  <a href={explorerToken(token)} target="_blank" rel="noreferrer" className="token-page-link">
                    Explorer
                  </a>
                </>
              ) : (
                <span className="mono text-muted">Sample contract</span>
              )}
              {createdAt != null && (
                <>
                  <span className="token-page-dot">·</span>
                  <span>{timeAgo(createdAt)}</span>
                </>
              )}
            </div>

            <p className="token-page-creator">
              Creator{" "}
              <a href={explorerAddress(creator)} target="_blank" rel="noreferrer" className="mono">
                {shortAddress(creator, 6)}
              </a>
            </p>

            {description && <p className="token-page-desc">{description}</p>}

            {socials && (
              <div className="token-page-socials">
                {socials.website && (
                  <a href={socials.website} target="_blank" rel="noreferrer" className="token-page-social">
                    Website
                  </a>
                )}
                {socials.twitter && (
                  <a href={socials.twitter} target="_blank" rel="noreferrer" className="token-page-social">
                    X
                  </a>
                )}
                {socials.telegram && (
                  <a href={socials.telegram} target="_blank" rel="noreferrer" className="token-page-social">
                    Telegram
                  </a>
                )}
                {socials.discord && (
                  <a href={socials.discord} target="_blank" rel="noreferrer" className="token-page-social">
                    Discord
                  </a>
                )}
                {socials.github && (
                  <a href={socials.github} target="_blank" rel="noreferrer" className="token-page-social">
                    GitHub
                  </a>
                )}
                {socials.gitbook && (
                  <a href={socials.gitbook} target="_blank" rel="noreferrer" className="token-page-social">
                    GitBook
                  </a>
                )}
              </div>
            )}

            {feeRecipient && (
              <p className="token-page-fee-recipient">
                Fee recipient <span className="mono">{shortAddress(feeRecipient, 6)}</span>
              </p>
            )}

            <div className="token-page-tags">
              {isCharity && (
                <span className="tag tag-charity">{charityName ? `${charityName}` : "Charity launch"}</span>
              )}
              {profile != null && !isCharity && <span className="tag">{PROFILES[profile] ?? "Custom"}</span>}
              {feeDistribution != null && (
                <span className="tag">{isCharity ? "Fees → charity" : FEE_MODES[feeDistribution]}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
