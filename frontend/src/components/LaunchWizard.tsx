"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from "wagmi";
import { decodeEventLog, parseEther } from "viem";
import { CONTRACTS, WETH } from "@/lib/chain";
import { factoryAbi, instantLauncherAbi } from "@/lib/abi";
import { computeInstantLaunchParams, mineToken0Salt } from "@/lib/v3math";
import {
  DEFAULT_FORM,
  LaunchFormState,
  PROFILE_DEFAULTS,
  TokenProfile,
  FeeDistribution,
  SUPPLY_OPTIONS,
  TokenSupply,
  supplyLabel,
  supplyAmount,
  feeDistributionToEnum,
  profileToEnum,
  supplyToWei,
} from "@/lib/types";
import { FeeShareEditor } from "@/components/FeeShareEditor";
import { LaunchPreviewPanel } from "@/components/LaunchPreviewPanel";
import { creatorFeeShareBps, feeShareTotalBps, isEthAddress } from "@/lib/feeShare";
import { LaunchDropzone } from "@/components/LaunchDropzone";
import { LaunchSocialLinks } from "@/components/LaunchSocialLinks";
import { Header } from "@/components/Header";
import { PageShell } from "@/components/PageShell";
import { WalletButton } from "@/components/WalletButton";
import { buildMetadataJson } from "@/lib/metadata";
import { explorerTx } from "@/lib/explorer";
import { ethToUsd, formatUsd } from "@/lib/market";
import { useEthUsd } from "@/hooks/useEthUsd";
import { CharityCausePicker } from "@/components/CharityCausePicker";
import { VERIFIED_CAUSES, type VerifiedCause } from "@/lib/verifiedCauses";

const STEPS = ["Identity", "Economics", "Review", "Forge"] as const;
const CONTINUE_LABEL = ["Continue to Economics", "Continue to Review", "Continue to Launch"] as const;
const MAX_NAME_LEN = 30;
const MAX_SYMBOL_LEN = 10;

/**
 * Submits the freshly launched token for source verification on Blockscout.
 * Retries a few times because the contract needs a moment to become readable/
 * indexed after deployment. Fully fire-and-forget — never blocks the UI.
 */
function autoVerifyToken(token: string, attempt = 0): void {
  const MAX_ATTEMPTS = 3;
  const DELAY_MS = 12000;
  fetch("/api/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token }),
  })
    .then((r) => r.json().catch(() => ({})))
    .then((res) => {
      if (res?.ok) return; // verified or accepted into the queue
      if (attempt < MAX_ATTEMPTS) {
        setTimeout(() => autoVerifyToken(token, attempt + 1), DELAY_MS);
      }
    })
    .catch(() => {
      if (attempt < MAX_ATTEMPTS) {
        setTimeout(() => autoVerifyToken(token, attempt + 1), DELAY_MS);
      }
    });
}

const FEE_MODES: { id: FeeDistribution; label: string; desc: string }[] = [
  { id: "Creator", label: "Creator", desc: "Trading fees accrue to your fee wallet." },
  { id: "BuybackBurn", label: "Buyback & Burn", desc: "Fees buy back and burn tokens." },
  { id: "AddLiquidity", label: "Add Liquidity", desc: "Fees deepen curve and pool liquidity." },
  { id: "None", label: "No Custom Fees", desc: "Only the platform fee applies." },
];

const PROFILES: TokenProfile[] = ["Memecoin", "Growth", "Bluechip", "Custom"];

const PROFILE_CARDS: Record<TokenProfile, { blurb: string }> = {
  Memecoin: { blurb: "Fast graduation, high volatility." },
  Growth: { blurb: "Balanced curve depth and target." },
  Bluechip: { blurb: "Deeper curve, stronger liquidity." },
  Custom: { blurb: "Editable targets and curve ratio." },
};

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

function shortFeeAddr(addr: string) {
  if (!addr || addr.length < 10) return addr || "—";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export default function LaunchWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<LaunchFormState>(DEFAULT_FORM);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [launching, setLaunching] = useState(false);
  const [selectedCauseId, setSelectedCauseId] = useState<string | null>(null);
  const { isConnected, address } = useAccount();
  const publicClient = usePublicClient();
  const { writeContract, data: txHash, isPending, error: writeError, isError: isWriteError } =
    useWriteContract();
  const {
    isLoading: isConfirming,
    isSuccess,
    isError: isReceiptError,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash: txHash });

  const patch = (p: Partial<LaunchFormState>) => setForm((f) => ({ ...f, ...p }));

  const applyVerifiedCause = (cause: VerifiedCause) => {
    setSelectedCauseId(cause.id);
    patch({
      charityName: cause.name,
      charityUrl: cause.cryptoDonationUrl,
      feeAddress: cause.walletType === "static" && cause.wallet ? cause.wallet : "",
    });
  };

  const clearVerifiedCause = () => {
    setSelectedCauseId(null);
    patch({ charityName: "", charityUrl: "", feeAddress: "" });
  };

  const setCharityLaunch = (enabled: boolean) => {
    if (enabled) {
      patch({
        isCharityLaunch: true,
        feeDistribution: "Creator",
        feeShare: [],
        postGradFeeBps: 9000,
      });
      return;
    }
    setSelectedCauseId(null);
    patch({ isCharityLaunch: false, charityName: "", charityUrl: "", feeAddress: "" });
  };

  useEffect(() => {
    const charity = searchParams.get("charity") === "1";
    const cause = searchParams.get("cause")?.trim();
    const wallet = searchParams.get("wallet")?.trim();
    const url = searchParams.get("url")?.trim();

    if (!charity && !cause && !wallet && !url) return;

    if (charity) setCharityLaunch(true);

    const patchFields: Partial<LaunchFormState> = {};
    if (cause) {
      patchFields.charityName = cause;
      const match = VERIFIED_CAUSES.find(
        (c) => c.name === cause || c.id === cause.toLowerCase().replace(/\s+/g, "-"),
      );
      if (match) {
        setSelectedCauseId(match.id);
        patchFields.charityUrl = match.cryptoDonationUrl;
        if (match.walletType === "static" && match.wallet) {
          patchFields.feeAddress = match.wallet;
        }
      }
    }
    if (url) patchFields.charityUrl = url;
    if (wallet && isEthAddress(wallet)) patchFields.feeAddress = wallet;
    if (Object.keys(patchFields).length > 0) patch(patchFields);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const selectProfile = (profile: TokenProfile) => {
    const d = PROFILE_DEFAULTS[profile];
    patch({
      profile,
      graduationMcap: d.graduationMcap,
      startingMcap: d.startingMcap,
      liquidityRatio: d.liquidityRatio,
    });
  };

  // Starting market cap must always sit below graduation (it's the curve's floor).
  // We cap starting at half of graduation and scale it with graduation so it "moves with it".
  const START_MIN = 1000;
  const startMax = (grad: number) => Math.min(50000, Math.max(START_MIN, Math.round((grad * 0.5) / 500) * 500));

  const setGraduation = (v: number) => {
    const ratio = form.graduationMcap > 0 ? form.startingMcap / form.graduationMcap : 0.06;
    const scaled = Math.round((v * ratio) / 500) * 500;
    const nextStart = Math.min(Math.max(scaled, START_MIN), startMax(v));
    patch({ graduationMcap: v, startingMcap: nextStart });
  };

  const setStarting = (v: number) => {
    patch({ startingMcap: Math.min(Math.max(v, START_MIN), startMax(form.graduationMcap)) });
  };

  async function resolveMetadataUri(): Promise<string> {
    const meta = buildMetadataJson(form);
    if (!form.description && !form.imageUrl && !form.isCharityLaunch) return "";

    // A base64/inline image can't be stored on-chain (it would cost millions of
    // gas and revert). It MUST be pinned to IPFS. A hosted http(s)/ipfs image is
    // tiny in the JSON, so the metadata can safely live on-chain keyless.
    const imageStr = typeof meta.image === "string" ? (meta.image as string) : "";
    const bannerStr = typeof meta.banner === "string" ? (meta.banner as string) : "";
    const inlineImage = imageStr.startsWith("data:");
    const inlineBanner = bannerStr.startsWith("data:");
    const blobImage = imageStr.startsWith("blob:");
    const blobBanner = bannerStr.startsWith("blob:");
    const needsPin = inlineImage || inlineBanner;

    if (blobImage || blobBanner) {
      throw new Error(
        "Your image is still uploading. Wait for the upload to finish, or paste a hosted image URL (https://…).",
      );
    }

    try {
      const res = await fetch("/api/ipfs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(meta),
      });
      if (res.ok) {
        const { uri } = await res.json();
        return uri as string;
      }
    } catch {
      /* fall through to on-chain metadata */
    }

    // No pinning available. An uploaded image can't be stored on-chain, so ask
    // the user to paste a hosted image URL instead of silently reverting.
    if (needsPin) {
      throw new Error(
        "To store your uploaded image permanently, paste a hosted image URL (https://…) in the image field, or configure IPFS. Everything else is ready.",
      );
    }

    // Text + hosted-image metadata is small enough to live on-chain, keyless.
    return `data:application/json,${encodeURIComponent(JSON.stringify(meta))}`;
  }

  const resolveFeeRecipients = async () => {
    if (form.feeDistribution !== "Creator") {
      return { recipients: [] as `0x${string}`[], bps: [] as number[] };
    }
    const recipients: `0x${string}`[] = [];
    const bps: number[] = [];
    for (const row of form.feeShare) {
      if (!row.username.trim() || row.bps <= 0) continue;

      let candidate: string | null =
        row.wallet && isEthAddress(row.wallet)
          ? row.wallet
          : row.provider === "wallet" && isEthAddress(row.username)
            ? row.username
            : null;

      // Safety net: a social handle that wasn't linked in the UI resolves to
      // its managed wallet at launch time so the recipient is never dropped.
      if (!candidate && row.provider !== "wallet") {
        try {
          const res = await fetch(
            `/api/fee-recipient/resolve?provider=${row.provider}&username=${encodeURIComponent(row.username.trim())}`,
          );
          const data = (await res.json()) as { wallet?: string | null };
          if (data.wallet && isEthAddress(data.wallet)) candidate = data.wallet;
        } catch {
          /* skip unresolved recipient */
        }
      }

      if (candidate) {
        recipients.push(candidate as `0x${string}`);
        bps.push(row.bps);
      }
    }
    return { recipients, bps };
  };

  const launchInstant = async (metadataUri: string) => {
    if (!CONTRACTS.instantLauncher) {
      throw new Error("Set NEXT_PUBLIC_INSTANT_LAUNCHER_ADDRESS after deploying the launcher.");
    }
    if (!publicClient || !address) throw new Error("Connect your wallet to launch.");
    if (form.isCharityLaunch && !isEthAddress(form.feeAddress)) {
      throw new Error("Enter a valid charity wallet address.");
    }

    const supplyTokens = supplyAmount(form.tokenSupply);
    const startMcapEth = form.startingMcap / ethUsd;
    const topMcapEth = form.graduationMcap / ethUsd;
    if (!(topMcapEth > startMcapEth) || startMcapEth <= 0) {
      throw new Error("Top market cap must be above the starting market cap.");
    }

    const { tickLower, tickUpper, sqrtPriceX96 } = computeInstantLaunchParams({
      startMcapEth,
      topMcapEth,
      supplyTokens,
    });

    // The token supply is baked into the fixed-supply token's constructor, so the
    // init-code hash (and therefore the mined CREATE2 salt) must use the exact same
    // value we pass to launch(). Compute it once and reuse it for both.
    const supplyWei = supplyToWei(form.tokenSupply);

    const initCodeHash = (await publicClient.readContract({
      address: CONTRACTS.instantLauncher,
      abi: instantLauncherAbi,
      functionName: "initCodeHash",
      args: [form.name, form.symbol, address, supplyWei],
    })) as `0x${string}`;

    const { salt } = mineToken0Salt(CONTRACTS.instantLauncher, initCodeHash, WETH);

    const feeRecipient =
      form.isCharityLaunch || isEthAddress(form.feeAddress)
        ? (form.feeAddress as `0x${string}`)
        : (ZERO_ADDRESS as `0x${string}`);
    const devBuyWei = form.developerBuyEth > 0 ? parseEther(String(form.developerBuyEth)) : BigInt(0);

    writeContract({
      address: CONTRACTS.instantLauncher,
      abi: instantLauncherAbi,
      functionName: "launch",
      args: [
        {
          name: form.name,
          symbol: form.symbol,
          metadataUri,
          tokenSupply: supplyWei,
          salt,
          sqrtPriceX96,
          tickLower,
          tickUpper,
          creatorShareBps: form.postGradFeeBps,
          developerBuyWei: devBuyWei,
          feeRecipient,
        },
      ],
      value: devBuyWei,
      chainId: 4663,
    });
  };

  const handleLaunch = async () => {
    if (launching || isPending || isConfirming) return;
    setLaunchError(null);

    if (form.name.trim().length > MAX_NAME_LEN) {
      setLaunchError(`Token name must be ${MAX_NAME_LEN} characters or fewer (on-chain limit).`);
      return;
    }
    if (form.symbol.trim().length > MAX_SYMBOL_LEN) {
      setLaunchError(`Ticker must be ${MAX_SYMBOL_LEN} characters or fewer.`);
      return;
    }

    setLaunching(true);
    try {
      const metadataUri = await resolveMetadataUri();

      if (form.launchType === "instant") {
        await launchInstant(metadataUri);
        return;
      }

      if (form.isCharityLaunch && !isEthAddress(form.feeAddress)) {
        throw new Error("Enter a valid charity wallet address.");
      }

      if (!CONTRACTS.factory) {
        throw new Error("Set NEXT_PUBLIC_FACTORY_ADDRESS after deploying contracts.");
      }
      if (form.bondingCurveFeeBps !== 150) {
        throw new Error("Bonding curve fee is fixed at 1.50%.");
      }
      const { recipients, bps } = await resolveFeeRecipients();
      const charityCurve =
        form.isCharityLaunch && isEthAddress(form.feeAddress);
      const feeRecipient =
        charityCurve || (form.feeDistribution === "Creator" && isEthAddress(form.feeAddress))
          ? (form.feeAddress as `0x${string}`)
          : (ZERO_ADDRESS as `0x${string}`);
      const feeDistribution = form.isCharityLaunch ? "Creator" : form.feeDistribution;
      writeContract({
        address: CONTRACTS.factory,
        abi: factoryAbi,
        functionName: "launchToken",
        args: [
          {
            name: form.name,
            symbol: form.symbol,
            metadataUri,
            profile: profileToEnum(form.profile),
            feeDistribution: feeDistributionToEnum(feeDistribution),
            bondingCurveFeeBps: form.bondingCurveFeeBps,
            postGradFeeBps: form.postGradFeeBps,
            tokenSupply: supplyToWei(form.tokenSupply),
            developerBuyWei: form.developerBuyEth > 0 ? parseEther(String(form.developerBuyEth)) : BigInt(0),
            feeRecipient,
            feeRecipients: recipients,
            feeBps: bps,
            antiSnipe: form.antiSnipe,
          },
        ],
        value: form.developerBuyEth > 0 ? parseEther(String(form.developerBuyEth)) : BigInt(0),
        chainId: 4663,
      });
    } catch (e) {
      setLaunchError(e instanceof Error ? e.message : "Could not prepare your launch. Please try again.");
    } finally {
      setLaunching(false);
    }
  };

  useEffect(() => {
    if (isWriteError && writeError) {
      const msg = writeError.message.split("\n")[0] ?? writeError.message;
      setLaunchError(msg.includes("rejected") ? "Transaction rejected in wallet." : msg);
    }
  }, [isWriteError, writeError]);

  useEffect(() => {
    if (isReceiptError) {
      setLaunchError("Transaction failed on-chain. Check the explorer link below for details.");
    }
  }, [isReceiptError, receiptError]);

  useEffect(() => {
    if (!isSuccess || !txHash || !publicClient) return;
    const launchType = form.launchType;
    publicClient
      .getTransactionReceipt({ hash: txHash })
      .then((receipt) => {
        for (const log of receipt.logs) {
          try {
            const decoded = decodeEventLog({
              abi: launchType === "instant" ? instantLauncherAbi : factoryAbi,
              data: log.data,
              topics: log.topics,
            });
            if (decoded.eventName === "Launched" || decoded.eventName === "InstantLaunched") {
              const token = (decoded.args as { token: `0x${string}` }).token;
              autoVerifyToken(token);
              router.push(`/token/${token}?launched=1`);
              return;
            }
          } catch {
            /* skip unrelated logs */
          }
        }
        setLaunchError(
          "Launch confirmed but token address not found in receipt. Check Blockscout — your token may still be live.",
        );
      })
      .catch(() => {
        setLaunchError(
          "Could not read transaction receipt. Check Blockscout — your token may still have launched.",
        );
      });
  }, [isSuccess, txHash, publicClient, router, form.launchType]);

  const totalCurveFee = (form.bondingCurveFeeBps / 100).toFixed(2);
  const postGradCreatorShare = Math.round(form.postGradFeeBps / 100);
  const platformFee = (form.platformFeeBps / 100).toFixed(2);
  const creatorPoolFee = ((form.bondingCurveFeeBps - form.platformFeeBps) / 100).toFixed(2);

  // Developer buy: show $ value and rough % of supply so it's easy to buy more/less.
  const ethUsd = useEthUsd();
  const devUsd = ethToUsd(form.developerBuyEth || 0, ethUsd);
  const devPctOfSupply = form.startingMcap > 0 ? Math.min(100, (devUsd / form.startingMcap) * 100) : 0;
  const setDevBuyByPct = (pct: number) => {
    const usd = (pct / 100) * form.startingMcap;
    const eth = usd / ethUsd;
    patch({ developerBuyEth: Math.round(eth * 10000) / 10000 });
  };

  const stakingEnabled = form.feeDistribution === "Staking";

  const setStakingEnabled = (enabled: boolean) => {
    if (enabled) {
      patch({ feeDistribution: "Staking" });
      return;
    }
    if (form.feeDistribution === "Staking") {
      patch({ feeDistribution: "None" });
    }
  };

  const selectFeeMode = (id: FeeDistribution) => {
    patch({
      feeDistribution: id,
      ...(id === "Creator" && address && !form.feeAddress ? { feeAddress: address } : {}),
    });
  };

  const feeShareComplete = form.feeShare.every((row) => {
    if (!row.username.trim() || row.bps <= 0) return true;
    if (row.provider === "wallet") return isEthAddress(row.username);
    return Boolean(row.wallet && isEthAddress(row.wallet));
  });

  const canContinue =
    step === 0
      ? form.name.trim().length > 0 &&
        form.name.trim().length <= MAX_NAME_LEN &&
        form.symbol.trim().length > 0 &&
        form.symbol.trim().length <= MAX_SYMBOL_LEN &&
        (!form.isCharityLaunch ||
          (form.charityName.trim().length > 0 && isEthAddress(form.feeAddress)))
      : step === 1
        ? feeShareTotalBps(form.feeShare) <= 10_000 &&
          feeShareComplete &&
          (form.isCharityLaunch
            ? isEthAddress(form.feeAddress)
            : form.feeDistribution !== "Creator" || isEthAddress(form.feeAddress))
        : true;

  return (
    <PageShell className="launch-page">
      <Header />

      <main className="launch-main container-main">
        <nav className="launch-stepper" aria-label="Launch steps">
          {STEPS.map((label, i) => (
            <div key={label} className="launch-stepper-wrap">
              {i > 0 && <span className="launch-stepper-line" aria-hidden />}
              <button
                type="button"
                className={`launch-stepper-item ${i === step ? "launch-stepper-item-active" : ""} ${i < step ? "launch-stepper-item-done" : ""}`}
                onClick={() => i < step && setStep(i)}
              >
                <span className="launch-stepper-diamond">
                  <span className="launch-stepper-num">{i + 1}</span>
                </span>
                <span className="launch-stepper-label">{label}</span>
                {i === step && <span className="launch-stepper-underline" aria-hidden />}
              </button>
            </div>
          ))}
        </nav>

        <div className="launch-grid">
          <div className="launch-form-col">
            <div className="launch-preview-mobile lg:hidden">
              <LaunchPreviewPanel form={form} />
            </div>
            <header className="launch-form-head">
              <span className="launch-form-eyebrow">Token Forge</span>
              <h1 className="launch-form-title">Forge your token</h1>
              <p className="launch-form-sub">
                {step === 0 && "Give your token an identity — name, ticker, story, and art."}
                {step === 1 &&
                  (form.isCharityLaunch
                    ? "Charity economics — fees route on-chain to your cause."
                    : "Shape the economics, curve, and fee flywheel.")}
                {step === 2 && "Review every parameter before it's cast on-chain."}
                {step === 3 && "Deploy to Robinhood Chain. This is irreversible."}
              </p>
            </header>

            <div className="launch-form-body">
              {step === 0 && (
                <>
                  <SectionCard
                    title="Launch type"
                    hint="Choose how your token goes live. You can only pick one per launch."
                  >
                    <div className="launch-type-toggle">
                      <button
                        type="button"
                        className={`launch-type-option ${form.launchType === "curve" ? "launch-type-option-active" : ""}`}
                        onClick={() => patch({ launchType: "curve" })}
                      >
                        <span className="launch-type-title">Fair curve</span>
                        <span className="launch-type-desc">
                          Trades on the Foragepad bonding curve, then graduates to a locked Uniswap
                          pool. Anti-snipe protected. Buy on Foragepad until graduation.
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`launch-type-option ${form.launchType === "instant" ? "launch-type-option-active" : ""}`}
                        onClick={() => patch({ launchType: "instant" })}
                      >
                        <span className="launch-type-badge">Tradeable everywhere</span>
                        <span className="launch-type-title">Instant DEX pool</span>
                        <span className="launch-type-desc">
                          Launches straight into a Uniswap V3 pool at a low market cap. Buyable on
                          GMGN, wallets & Dexscreener from block one. No upfront ETH needed.
                        </span>
                      </button>
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="Charity launch"
                    hint="Route trading fees to a cause — fully on-chain and transparent."
                  >
                    <button
                      type="button"
                      className={`charity-launch-toggle${form.isCharityLaunch ? " charity-launch-toggle-active" : ""}`}
                      onClick={() => setCharityLaunch(!form.isCharityLaunch)}
                      aria-pressed={form.isCharityLaunch}
                    >
                      <span className="charity-launch-toggle-icon" aria-hidden>
                        ♥
                      </span>
                      <span className="charity-launch-toggle-text">
                        <span className="charity-launch-toggle-title">
                          {form.isCharityLaunch ? "Charity launch enabled" : "Launch for a cause"}
                        </span>
                        <span className="charity-launch-toggle-desc">
                          100% of creator trading fees go to a charity wallet you specify. Verifiable on Blockscout.
                          Works on fair curve and instant pool launches.
                        </span>
                      </span>
                    </button>

                    {form.isCharityLaunch && (
                      <CharityCausePicker
                        selectedId={selectedCauseId}
                        charityName={form.charityName}
                        charityUrl={form.charityUrl}
                        feeAddress={form.feeAddress}
                        onSelect={applyVerifiedCause}
                        onClear={clearVerifiedCause}
                        onManualChange={(fields) => {
                          setSelectedCauseId(null);
                          patch(fields);
                        }}
                      />
                    )}
                  </SectionCard>

                  <SectionCard
                    title="Identity"
                    hint="This is how traders recognize your token everywhere on Furnace."
                  >
                    <div className="launch-fields">
                      <div className="launch-fields-row">
                        <LaunchField label="Token name" hint={`${form.name.length}/${MAX_NAME_LEN}`} className="flex-1">
                          <input
                            maxLength={MAX_NAME_LEN}
                            value={form.name}
                            onChange={(e) => patch({ name: e.target.value })}
                            className="launch-input"
                            placeholder="ForgeCoin"
                          />
                        </LaunchField>
                        <LaunchField label="Ticker" hint={`${form.symbol.length}/${MAX_SYMBOL_LEN}`} className="launch-field-ticker">
                          <input
                            maxLength={MAX_SYMBOL_LEN}
                            value={form.symbol}
                            onChange={(e) => patch({ symbol: e.target.value.toUpperCase() })}
                            className="launch-input launch-input-ticker"
                            placeholder="FORGE"
                          />
                        </LaunchField>
                      </div>
                      <LaunchField label="Description" hint={`${form.description.length}/280`}>
                        <textarea
                          maxLength={280}
                          rows={4}
                          value={form.description}
                          onChange={(e) => patch({ description: e.target.value })}
                          className="launch-input launch-textarea"
                          placeholder="A token forged on Robinhood Chain."
                        />
                      </LaunchField>
                      <LaunchDropzone value={form.imageUrl} onChange={(imageUrl) => patch({ imageUrl })} />
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="Socials"
                    hint="Optional — link the channels where your community lives."
                  >
                    <LaunchSocialLinks form={form} onChange={patch} embedded />
                  </SectionCard>
                </>
              )}

              {step === 1 && (
                <>
                  <SectionCard title="Economics" hint="Total supply and optional staking. Market-cap targets stay constant across supplies — only price per token changes.">
                    <div className="launch-chain-card">
                      <div>
                        <p className="launch-chain-name">Robinhood Chain</p>
                        <p className="launch-chain-meta">Chain ID 4663 · Free launch (gas only)</p>
                      </div>
                      <span className="launch-chain-badge">Live</span>
                    </div>

                    <div className="launch-block">
                      <p className="launch-block-label">Total supply</p>
                      <div className="launch-supply-grid">
                        {SUPPLY_OPTIONS.map((s) => (
                          <SupplyCard
                            key={s}
                            supply={s}
                            active={form.tokenSupply === s}
                            onSelect={() => patch({ tokenSupply: s })}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="launch-block">
                      <div className="launch-block-head">
                        <p className="launch-block-label">Float</p>
                        <span className="launch-soon-pill">Low float · Coming soon</span>
                      </div>
                      <div className="launch-lowfloat-card" aria-disabled>
                        <div>
                          <p className="launch-lowfloat-title">Low float launch</p>
                          <p className="launch-lowfloat-desc">
                            Choose a small circulating float and lock the transparent, on-chain reserve on a public
                            vesting schedule. Rolling out soon.
                          </p>
                        </div>
                        <span className="launch-lowfloat-lock" aria-hidden>Soon</span>
                      </div>
                    </div>

                    {!form.isCharityLaunch && form.launchType === "curve" && (
                      <div className="launch-block">
                        <p className="launch-block-label">Staking</p>
                        <div className="launch-pill-row">
                          <button
                            type="button"
                            onClick={() => setStakingEnabled(false)}
                            className={`launch-pill-btn ${!stakingEnabled ? "launch-pill-btn-active" : ""}`}
                          >
                            Off
                          </button>
                          <button
                            type="button"
                            onClick={() => setStakingEnabled(true)}
                            className={`launch-pill-btn ${stakingEnabled ? "launch-pill-btn-active" : ""}`}
                          >
                            Enable
                          </button>
                        </div>
                        <p className="launch-field-helper">
                          Optional. Spins up a staking pool after launch — curve trading fees can fund staker rewards.
                        </p>
                      </div>
                    )}
                  </SectionCard>

                  <SectionCard
                    title={form.launchType === "instant" ? "Pool targets" : "Curve profile"}
                    hint={
                      form.launchType === "instant"
                        ? "Set the starting and top market cap for your Uniswap V3 pool."
                        : "On-chain graduation and curve depth are set by the profile preset you choose."
                    }
                  >
                    {form.launchType === "curve" && (
                      <div className="launch-profile-grid">
                        {PROFILES.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => selectProfile(p)}
                            className={`launch-profile-card ${form.profile === p ? "launch-profile-card-active" : ""}`}
                          >
                            <span className="launch-profile-name">{p}</span>
                            <span className="launch-profile-tag">{PROFILE_DEFAULTS[p].tag}</span>
                            <span className="launch-profile-blurb">{PROFILE_CARDS[p].blurb}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {form.launchType === "curve" ? (
                      <div className="launch-review-grid mt-4">
                        <ReviewRow
                          k="Graduation target"
                          v={`≈ $${PROFILE_DEFAULTS[form.profile].graduationMcap.toLocaleString()}`}
                        />
                        <ReviewRow
                          k="Starting liquidity"
                          v={`≈ $${PROFILE_DEFAULTS[form.profile].startingMcap.toLocaleString()}`}
                        />
                        <ReviewRow k="Curve depth" v={`${PROFILE_DEFAULTS[form.profile].liquidityRatio}%`} />
                      </div>
                    ) : (
                      <>
                        <div className="launch-param-grid">
                          <Slider
                            label="Starting market cap"
                            min={START_MIN}
                            max={startMax(form.graduationMcap)}
                            step={500}
                            value={form.startingMcap}
                            onChange={setStarting}
                            display={`$${form.startingMcap.toLocaleString()}`}
                          />
                          <Slider
                            label="Top market cap"
                            min={20000}
                            max={1000000}
                            step={1000}
                            value={form.graduationMcap}
                            onChange={setGraduation}
                            display={`$${form.graduationMcap.toLocaleString()}`}
                          />
                        </div>
                        <p className="launch-field-helper" style={{ marginTop: 0 }}>
                          Starting cap is the pool floor and stays below the top target.
                        </p>
                      </>
                    )}
                  </SectionCard>

                  <SectionCard title="Fees" hint="The total trade fee is fixed at 1.50%. Choose where your share of the curve fees flows.">
                    <div className="launch-fee-summary">
                      <div className="launch-fee-summary-item">
                        <span className="launch-fee-summary-label">Total trade fee</span>
                        <span className="launch-fee-summary-value">1.50%</span>
                      </div>
                      <span className="launch-fee-summary-split" aria-hidden>=</span>
                      <div className="launch-fee-summary-item">
                        <span className="launch-fee-summary-label">Protocol</span>
                        <span className="launch-fee-summary-value">{platformFee}%</span>
                      </div>
                      <span className="launch-fee-summary-split" aria-hidden>+</span>
                      <div className="launch-fee-summary-item">
                        <span className="launch-fee-summary-label">Creator pool</span>
                        <span className="launch-fee-summary-value">{creatorPoolFee}%</span>
                      </div>
                    </div>

                    {!stakingEnabled && !form.isCharityLaunch && (
                      <>
                        <div className="launch-block">
                          <p className="launch-block-label">Fee distribution</p>
                          <div className="launch-feemode-grid">
                            {FEE_MODES.map(({ id, label, desc }) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() => selectFeeMode(id)}
                                className={`launch-feemode-card ${form.feeDistribution === id ? "launch-feemode-card-active" : ""}`}
                              >
                                <span className="launch-feemode-name">{label}</span>
                                <span className="launch-feemode-desc">{desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {form.feeDistribution === "Creator" && (
                          <div className="launch-block">
                            <LaunchField label="Fee wallet" hint="Required">
                              <input
                                value={form.feeAddress}
                                onChange={(e) => patch({ feeAddress: e.target.value.trim() })}
                                className={`launch-input ${form.feeAddress && !isEthAddress(form.feeAddress) ? "launch-input-invalid" : ""}`}
                                placeholder="0x… wallet that receives your fees"
                              />
                            </LaunchField>
                            <p className="launch-field-helper">
                              Your share of the {totalCurveFee}% curve fee. After graduation you also keep{" "}
                              {postGradCreatorShare}% of the Uniswap pool&apos;s 1% swap fee — forever (set below).
                            </p>

                            <div className="launch-reward-routing">
                              <div className="launch-reward-routing-head">
                                <p className="launch-block-label">Route rewards to your people</p>
                                <span className="launch-soon-pill">On-chain split</span>
                              </div>
                              <p className="launch-field-helper" style={{ marginTop: 0 }}>
                                Send part of your creator rewards straight to an X or GitHub handle, or any wallet.
                                For a handle we reserve a managed wallet automatically and route fees there — the
                                owner logs in with that account at <span className="mono">/claim</span> to sweep it
                                to their own wallet. Splits are enforced on-chain by a fee splitter.
                              </p>
                              <div className="mt-4">
                                <FeeShareEditor
                                  recipients={form.feeShare}
                                  onChange={(feeShare) => patch({ feeShare })}
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {form.isCharityLaunch && (
                      <div className="charity-launch-locked">
                        <p className="launch-block-label">Fee routing</p>
                        <p className="charity-launch-locked-desc">
                          Locked to <strong>Creator → {form.charityName || "charity wallet"}</strong>.{" "}
                          {postGradCreatorShare}% of Uniswap LP fees + 100% of curve creator fees go to{" "}
                          <span className="mono">{shortFeeAddr(form.feeAddress)}</span> on-chain.
                        </p>
                      </div>
                    )}

                    <Slider
                      label="Post-graduation creator share"
                      min={5000}
                      max={9000}
                      step={500}
                      value={form.postGradFeeBps}
                      onChange={(v) => patch({ postGradFeeBps: v })}
                      display={`${postGradCreatorShare}%`}
                      ticks={[50, 65, 80, 90]}
                      suffix="%"
                    />
                    <p className="launch-field-helper" style={{ marginTop: 0 }}>
                      After your token graduates to Uniswap, its liquidity is locked forever but keeps earning a 1%
                      swap fee. This sets how much of that fee is yours (the rest funds the protocol). Higher than
                      most launchpads, which fix it at 50%.
                    </p>

                    <button
                      type="button"
                      className={`launch-guard-toggle${form.antiSnipe ? " is-on" : ""}`}
                      onClick={() => patch({ antiSnipe: !form.antiSnipe })}
                      aria-pressed={form.antiSnipe}
                    >
                      <span className="launch-guard-switch" aria-hidden="true">
                        <span className="launch-guard-knob" />
                      </span>
                      <span className="launch-guard-text">
                        <span className="launch-guard-title">
                          Anti-snipe guard {form.antiSnipe ? "on" : "off"}
                        </span>
                        <span className="launch-guard-desc">
                          {form.antiSnipe
                            ? "For the first 90 seconds, no wallet can buy more than 1% of the curve supply — bots can’t front-run your community. Your developer buy is exempt."
                            : "No opening-window cap. Snipers can grab a large bag in the first block. Only turn this off if you know what you’re doing."}
                        </span>
                      </span>
                    </button>

                    <details className="launch-optional">
                      <summary>Optional banner image</summary>
                      <LaunchField label="Banner URL" className="mt-4">
                        <input
                          value={form.bannerUrl}
                          onChange={(e) => patch({ bannerUrl: e.target.value })}
                          className="launch-input"
                          placeholder="https://…"
                        />
                      </LaunchField>
                    </details>
                  </SectionCard>
                </>
              )}

              {step === 2 && (
                <SectionCard title="Review" hint="Confirm every value. Nothing here can change after you forge the token.">
                  <div className="launch-review-grid">
                    <ReviewRow k="Launch type" v={form.launchType === "instant" ? "Instant DEX pool" : "Fair curve"} />
                    {form.isCharityLaunch && (
                      <>
                        <ReviewRow k="Charity launch" v="Yes — fees → cause" />
                        <ReviewRow k="Cause" v={form.charityName || "—"} />
                        {form.charityUrl && <ReviewRow k="Charity site" v={form.charityUrl} />}
                      </>
                    )}
                    <ReviewRow k="Token" v={`${form.name || "—"} ($${form.symbol || "—"})`} />
                    {form.launchType === "curve" ? (
                      <>
                        <ReviewRow k="Profile" v={form.profile} />
                        <ReviewRow
                          k="Graduation target"
                          v={`≈ $${PROFILE_DEFAULTS[form.profile].graduationMcap.toLocaleString()} (on-chain preset)`}
                        />
                      </>
                    ) : (
                      <>
                        <ReviewRow k="Starting MCAP" v={`$${form.startingMcap.toLocaleString()}`} />
                        <ReviewRow k="Top MCAP" v={`$${form.graduationMcap.toLocaleString()}`} />
                      </>
                    )}
                    <ReviewRow k="Token supply" v={supplyLabel(form.tokenSupply)} />
                    <ReviewRow k="Bonding curve fee" v={`${totalCurveFee}%`} />
                    <ReviewRow k="Post-grad creator share" v={`${postGradCreatorShare}% of pool fees`} />
                    <ReviewRow k="Anti-snipe guard" v={form.antiSnipe ? "On (90s · 1% cap)" : "Off"} />
                    <ReviewRow k="Fee distribution" v={form.feeDistribution} />
                    {form.feeDistribution === "Creator" && form.feeAddress && (
                      <ReviewRow k="Fee wallet" v={`${form.feeAddress.slice(0, 6)}…${form.feeAddress.slice(-4)}`} />
                    )}
                    {form.feeDistribution === "Creator" && form.feeShare.length > 0 && (
                      <ReviewRow
                        k="Fee split"
                        v={`${form.feeShare.length} recipient(s) · you ${(creatorFeeShareBps(form.feeShare) / 100).toFixed(1)}%`}
                      />
                    )}
                    <ReviewRow k="$FURNACE burn" v={`${platformFee}%`} />
                  </div>
                  <LaunchField label="Developer buy (optional)" className="mt-5">
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={form.developerBuyEth}
                      onChange={(e) => patch({ developerBuyEth: Number(e.target.value) })}
                      className="launch-input"
                    />
                  </LaunchField>

                  <div className="launch-devbuy-readout">
                    <div className="launch-devbuy-readout-item">
                      <span className="launch-devbuy-readout-label">You spend</span>
                      <span className="launch-devbuy-readout-value">
                        {(form.developerBuyEth || 0).toLocaleString(undefined, { maximumFractionDigits: 4 })} ETH
                        <span className="launch-devbuy-readout-usd">≈ {formatUsd(devUsd)}</span>
                      </span>
                    </div>
                    <span className="launch-devbuy-readout-arrow" aria-hidden>→</span>
                    <div className="launch-devbuy-readout-item">
                      <span className="launch-devbuy-readout-label">You get (est.)</span>
                      <span className="launch-devbuy-readout-value">
                        ~{devPctOfSupply.toFixed(devPctOfSupply < 1 ? 2 : 1)}%
                        <span className="launch-devbuy-readout-usd">of supply</span>
                      </span>
                    </div>
                  </div>

                  <div className="launch-devbuy-pills">
                    <span className="launch-devbuy-pills-label">Quick buy</span>
                    {[0, 0.5, 1, 2, 5].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setDevBuyByPct(pct)}
                        className="launch-devbuy-pill"
                      >
                        {pct === 0 ? "None" : `${pct}%`}
                      </button>
                    ))}
                  </div>
                  <p className="launch-field-helper">
                    Optional ETH sent with the launch tx to buy your own token from the curve at block one. The %
                    is an estimate at the starting price — actual amount varies slightly as the curve moves.
                  </p>
                </SectionCard>
              )}

              {step === 3 && (
                <SectionCard title="Forge" hint="You're about to deploy on Robinhood Chain. This action is irreversible.">
                  <div className="launch-forge-hero">
                    <p className="launch-forge-symbol">${form.symbol || "TOKEN"}</p>
                    <p className="launch-forge-name">{form.name || "Your token"}</p>
                  </div>
                  <div className="launch-review-grid mb-5">
                    <ReviewRow k="Network" v="Robinhood Chain (4663)" />
                    <ReviewRow k="Supply" v={supplyLabel(form.tokenSupply)} />
                    <ReviewRow k="Graduation" v="Uniswap V3 · LP locked, earns fees" />
                  </div>
                  {launchError && <p className="launch-field-error mb-4">{launchError}</p>}
                  {!isConnected ? (
                    <WalletButton className="launch-cta !h-14" />
                  ) : (
                    <button
                      type="button"
                      onClick={handleLaunch}
                      disabled={isPending || isConfirming || launching || !form.name || !form.symbol}
                      className="launch-cta launch-cta-forge"
                    >
                      <span className="launch-cta-main">
                        {launching || isPending || isConfirming ? "Forging…" : "Forge Token"}
                      </span>
                    </button>
                  )}
                  {isSuccess && txHash && (
                    <p className="mt-4 text-center text-xs text-[var(--ember)]">
                      Tx:{" "}
                      <a href={explorerTx(txHash)} target="_blank" rel="noreferrer" className="underline">
                        {txHash.slice(0, 10)}…
                      </a>
                    </p>
                  )}
                </SectionCard>
              )}
            </div>

            {step < 3 && (
              <div className="launch-nav-row">
                {step > 0 && (
                  <button type="button" onClick={() => setStep((s) => s - 1)} className="launch-back-btn">
                    ← Back
                  </button>
                )}
                <button
                  type="button"
                  disabled={!canContinue}
                  onClick={() => setStep((s) => s + 1)}
                  className="launch-cta"
                >
                  <span className="launch-cta-main">{CONTINUE_LABEL[step]}</span>
                  <span className="launch-cta-arrow" aria-hidden>→</span>
                </button>
              </div>
            )}
            {step === 3 && (
              <button type="button" onClick={() => setStep(2)} className="launch-back-btn mt-4">
                ← Back to review
              </button>
            )}
          </div>

          <div className="launch-preview-desktop hidden lg:block">
            <LaunchPreviewPanel form={form} />
          </div>
        </div>
      </main>
    </PageShell>
  );
}

function SectionCard({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="launch-section-card">
      <div className="launch-section-card-head">
        <h3 className="launch-section-card-title">{title}</h3>
        {hint && <p className="launch-section-card-hint">{hint}</p>}
      </div>
      <div className="launch-section-card-body">{children}</div>
    </section>
  );
}

function SupplyCard({
  supply,
  active,
  onSelect,
}: {
  supply: TokenSupply;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`launch-supply-card ${active ? "launch-supply-card-active" : ""}`}
    >
      <span className="launch-supply-card-value">{supplyLabel(supply)}</span>
      <span className="launch-supply-card-amount">{supplyAmount(supply).toLocaleString()}</span>
    </button>
  );
}

function LaunchField({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`launch-field ${className}`}>
      <div className="launch-field-head">
        <span className="launch-field-label">{label}</span>
        {hint && <span className="launch-field-hint">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  display,
  ticks,
  suffix = "",
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
  display: string;
  ticks?: number[];
  suffix?: string;
}) {
  const clamped = Math.min(Math.max(value, min), max);
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 100;
  const locked = min === max;
  return (
    <div className="launch-slider">
      <div className="launch-slider-head">
        <span className="launch-slider-label">{label}</span>
        <span className="launch-slider-value" key={display}>
          {display}
        </span>
      </div>
      <div className="launch-slider-track-wrap">
        <div className="launch-slider-track">
          <div className="launch-slider-fill" style={{ width: `${pct}%` }} />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          disabled={locked}
          onChange={(e) => onChange(Number(e.target.value))}
          className="launch-range"
          style={{ ["--range-pct" as string]: `${pct}%` }}
        />
      </div>
      {ticks && (
        <div className="launch-slider-ticks">
          {ticks.map((t) => (
            <span key={t} className="launch-slider-tick">
              {t}
              {suffix}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="launch-review-row">
      <span>{k}</span>
      <span>{v}</span>
    </div>
  );
}
