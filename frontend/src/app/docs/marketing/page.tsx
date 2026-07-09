import { DocsLayout } from "@/components/DocsLayout";
import { PLATFORM_FEE_LABEL } from "@/lib/chain";

export const metadata = {
  title: "Marketing & Onboarding — The Furnace Docs",
  description: "Plain-English guide to getting normies into crypto on Furnace — every angle explained.",
};

export default function MarketingDocsPage() {
  return (
    <DocsLayout
      title="Marketing & Onboarding"
      description="A plain-English playbook for bringing first-timers into crypto on Furnace, plus a full marketing guide for creators. No jargon, every angle covered."
    >
      <p className="docs-lead">
        This page is written for <strong>total beginners</strong> — the friend who has never bought a token in their
        life — <em>and</em> for creators who want a real strategy to grow one. If you&apos;re onboarding people, share
        this page. If you <em>are</em> that person: welcome, you&apos;re in the right place. Read top-to-bottom, or
        jump to the section you need.
      </p>

      <div className="docs-callout">
        <strong>How to use this guide.</strong> Part 1 explains crypto and Furnace in plain English. Part 2 walks you
        through buying, selling, and reading a token. Part 3 is a full launch walkthrough. Part 4 is a marketing
        playbook for creators. Part 5 covers safety, and Part 6 is a big FAQ.
      </div>

      {/* ─────────────────────────  PART 1  ───────────────────────── */}
      <h2>Part 1 · Understanding Furnace</h2>

      <h3>What is Furnace, in one sentence?</h3>
      <p>
        Furnace is a place where anyone can create a token in about a minute, and anyone can buy or sell it instantly —
        with the rules enforced by code instead of a middleman.
      </p>

      <h3>What is Furnace, the longer version?</h3>
      <p>
        Traditionally, launching a coin was hard: you needed developers, a liquidity budget, exchange listings, and a
        lot of trust from strangers. Furnace collapses all of that into a single page. You fill out a short form, hit
        launch, and your token is live and tradable the moment the transaction confirms. There is no presale, no
        gatekeeper deciding whose token is allowed, and no hidden team allocation. Everyone — including you — buys from
        the same automatic pricing machine starting at the same moment.
      </p>
      <p>
        Think of it like the difference between opening a physical store (permits, lease, staff, inventory) and opening
        a stall in an open-air market that already has thousands of shoppers walking by. Furnace is the market. You
        bring the idea; the infrastructure is already there.
      </p>

      <h3>Why does Furnace exist?</h3>
      <p>
        Two problems. First, <strong>launching was too hard</strong> for normal people with a good idea or a strong
        community. Second, <strong>most launches were unfair</strong> — insiders bought cheap before everyone else, or
        the team could pull the liquidity and disappear (a &quot;rug pull&quot;). Furnace is designed so that the rules
        are the same for everyone and the most common rug — pulling liquidity — is impossible after graduation, because
        the liquidity is permanently burned.
      </p>

      <h3>The words you&apos;ll see (in plain English)</h3>
      <p>Don&apos;t memorize these — just skim, then come back when you hit a word you don&apos;t know.</p>
      <ul>
        <li><strong>Wallet</strong> — your account. It&apos;s like a bank login you fully control. We recommend a browser wallet like MetaMask or Rabby.</li>
        <li><strong>Seed phrase / recovery phrase</strong> — the 12–24 words that back up your wallet. Whoever has them controls the money. Write them on paper, store them offline, never type them into a website.</li>
        <li><strong>Robinhood Chain</strong> — the network Furnace runs on. Fast and cheap. You just need a little ETH on it to pay tiny network fees.</li>
        <li><strong>ETH</strong> — the currency used to pay for trades and network fees.</li>
        <li><strong>Token / ticker</strong> — a coin someone created (e.g. <code>FORGE</code>). The ticker is its short name.</li>
        <li><strong>Bonding curve</strong> — an automatic pricing machine. As more people buy, the price rises along a set curve; as they sell, it falls. No order book, no waiting for a buyer.</li>
        <li><strong>Liquidity</strong> — the pool of ETH backing a token that lets people buy and sell. More liquidity = smoother, less jumpy prices.</li>
        <li><strong>Market cap</strong> — the total value of all the token&apos;s supply at the current price (price × supply).</li>
        <li><strong>Supply</strong> — how many tokens exist in total (e.g. 1 billion).</li>
        <li><strong>Graduation</strong> — when a token gets popular enough, it &quot;graduates&quot; and its liquidity moves to Uniswap (a big exchange). That liquidity is then <strong>burned</strong> so it can never be pulled out.</li>
        <li><strong>Uniswap</strong> — a large, well-known decentralized exchange where graduated tokens keep trading.</li>
        <li><strong>Slippage</strong> — a small buffer so your trade still goes through if the price moves a bit while you confirm.</li>
        <li><strong>Gas</strong> — the tiny network fee you pay to do anything on-chain.</li>
        <li><strong>bps (basis points)</strong> — a way to write small percentages. 100 bps = 1%. 1000 bps = 10%.</li>
        <li><strong>Rug pull</strong> — when a team abandons a project and/or drains its liquidity, leaving holders with worthless tokens. Furnace&apos;s locked liquidity (no withdraw function exists) prevents the liquidity version of this.</li>
        <li><strong>Custodial vs non-custodial</strong> — non-custodial means you hold your own keys and funds. Custodial means someone holds them for you (like a bank). Furnace is non-custodial for trading; the reward-claim flow is briefly custodial until you sweep funds out.</li>
      </ul>

      <h3>How a wallet actually works</h3>
      <p>
        A wallet is two things: a <strong>public address</strong> (like an email address you can share so people send
        you tokens) and a <strong>private key / seed phrase</strong> (like the password, except it can never be reset).
        The single most important rule in all of crypto: <strong>never share your seed phrase</strong>. Anyone who has
        it can take everything, instantly and irreversibly. Furnace, MetaMask, and every legitimate team will
        <em> never</em> ask for it. If someone does, they are scamming you.
      </p>

      {/* ─────────────────────────  PART 2  ───────────────────────── */}
      <h2>Part 2 · Buying, selling &amp; reading tokens</h2>

      <h3>Getting started in 4 steps</h3>
      <ol>
        <li><strong>Get a wallet.</strong> Install MetaMask (browser extension or phone app). Write down your recovery phrase on paper and store it safely. Never share it with anyone — not even us.</li>
        <li><strong>Add a little ETH on Robinhood Chain.</strong> You only need a small amount to cover network fees and your first buys. Start small while you learn.</li>
        <li><strong>Connect.</strong> On Furnace, click <strong>Connect Wallet</strong> in the top-right. If you&apos;re on the wrong network, it&apos;ll offer to switch you — accept.</li>
        <li><strong>Buy or launch.</strong> Open any token to trade it, or hit <strong>Launch</strong> to create your own.</li>
      </ol>

      <h3>Understanding the bonding curve (with a simple example)</h3>
      <p>
        A bonding curve is just a formula that sets the price based on how much has been bought. Early buyers get a
        lower price; as more ETH flows in, the price climbs. Nobody has to &quot;match&quot; your order — the curve
        always quotes you a price and fills instantly.
      </p>
      <p>
        Example, simplified: imagine the first buyers get tokens at $0.0001 each. As people buy and the market cap
        rises toward the graduation target, the price rises smoothly with it. If people sell, tokens go back into the
        curve and the price steps back down. This is why buying early is cheaper and riskier, and buying later is more
        expensive but the token has already proven some demand.
      </p>

      <h3>Price, supply &amp; market cap</h3>
      <p>
        These three are linked: <strong>market cap = price × supply</strong>. A token with a huge supply can have a
        tiny per-token price and still a meaningful market cap. Don&apos;t judge a token by its price per token alone —
        a $0.0000001 token is not &quot;cheap&quot; and a $5 token is not &quot;expensive&quot; on its own. Look at
        market cap to compare tokens fairly.
      </p>

      <h3>What graduation means for you</h3>
      <p>
        When a token&apos;s market cap reaches its graduation target, Furnace automatically moves its liquidity to
        Uniswap V3 and <strong>locks</strong> the liquidity position forever in a locker with no withdraw function. In
        plain terms: the trading pool becomes permanent and cannot be pulled by anyone, including the creator — but
        because it&apos;s locked (not burned) it keeps earning the pool&apos;s swap fee, which is split between the
        creator and the protocol for life. Graduated tokens keep trading on Uniswap like any established token.
        Graduation is generally a bullish signal — it means real demand pushed the token over the line.
      </p>

      <h3>How to buy your first token</h3>
      <ol>
        <li>Open a token page from <strong>Explore</strong>.</li>
        <li>On the <strong>Buy</strong> panel, type how much ETH you want to spend (or tap a quick amount).</li>
        <li>Check the &quot;You receive&quot; estimate. If you want, adjust slippage (leave it default when unsure).</li>
        <li>Click <strong>Buy</strong> and confirm in your wallet. When the transaction confirms, the tokens are yours.</li>
      </ol>

      <h3>How to sell / take profit</h3>
      <ol>
        <li>On the token page, switch to the <strong>Sell</strong> tab.</li>
        <li>Enter how many tokens to sell (or use a percentage of your balance).</li>
        <li>Review the ETH you&apos;ll receive, click <strong>Sell</strong>, and confirm.</li>
        <li>The ETH lands back in your wallet. You can take partial profits at any time — you don&apos;t have to sell everything at once.</li>
      </ol>

      <h3>How to read a token page like a pro</h3>
      <ul>
        <li><strong>Chart &amp; price</strong> — the recent price action. Green up, red down. Don&apos;t chase big green candles.</li>
        <li><strong>Market cap &amp; graduation progress</strong> — how close the token is to graduating.</li>
        <li><strong>Holders</strong> — how many different wallets own it. More, well-distributed holders is generally healthier than a few whales.</li>
        <li><strong>Links</strong> — the token&apos;s socials and its address on explorers like DexScreener/GMGN. Verify these match the official project.</li>
        <li><strong>Fees &amp; distribution</strong> — where the creator directed the fees (their wallet, buyback &amp; burn, liquidity, or a split to people).</li>
      </ul>

      {/* ─────────────────────────  PART 3  ───────────────────────── */}
      <h2>Part 3 · Launching your own token</h2>

      <h3>The launch wizard, step by step</h3>
      <p>
        Hit <strong>Launch</strong>. The wizard is broken into clear steps. Here&apos;s what each one does and how to
        choose well.
      </p>
      <ol>
        <li><strong>Identity.</strong> Name, ticker, description, and image. This is how traders recognize your token everywhere. Pick a memorable name and a clean image — first impressions matter more than you think. Add your socials so people can find your community.</li>
        <li><strong>Economics.</strong> Choose your total supply. Market-cap targets stay the same across supplies — only the per-token price changes — so pick whatever number feels right for your brand. Optionally enable staking.</li>
        <li><strong>Curve.</strong> Choose a profile (below) and fine-tune the starting and graduation market caps. The starting cap is the curve&apos;s floor and always sits below graduation.</li>
        <li><strong>Fees.</strong> The total trade fee is fixed at 1.50%. Choose where <em>your</em> share flows (see fee section). This is where you can route rewards to your team.</li>
        <li><strong>Review.</strong> Confirm every value. Optionally add a <em>developer buy</em> to buy some of your own token at block one. Nothing here can change after launch.</li>
        <li><strong>Forge.</strong> Connect your wallet and deploy. It costs only gas — there&apos;s no platform launch fee. The action is irreversible.</li>
      </ol>

      <h3>Choosing a curve profile</h3>
      <table>
        <thead>
          <tr>
            <th>Profile</th>
            <th>Feels like</th>
            <th>Best for</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Memecoin</strong></td>
            <td>Fast graduation, high volatility</td>
            <td>Fun, fast community plays where speed and hype are the point</td>
          </tr>
          <tr>
            <td><strong>Growth</strong></td>
            <td>Balanced curve depth and target</td>
            <td>Projects that want a steadier ride to graduation</td>
          </tr>
          <tr>
            <td><strong>Bluechip</strong></td>
            <td>Deeper curve, stronger liquidity</td>
            <td>Serious, longer-term projects that want price stability</td>
          </tr>
          <tr>
            <td><strong>Custom</strong></td>
            <td>You set the targets and ratio</td>
            <td>Advanced creators who know exactly what they want</td>
          </tr>
        </tbody>
      </table>

      <h3>Understanding the 1.50% trade fee</h3>
      <p>Every buy and sell on the curve pays a fixed 1.50% fee, split like this:</p>
      <table>
        <thead>
          <tr>
            <th>Slice</th>
            <th>Amount</th>
            <th>Where it goes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Protocol fee</td>
            <td>{PLATFORM_FEE_LABEL}</td>
            <td>
              <strong>50% of fees Foragepad receives</strong> buy back and burn $FURNACE via the Buyback Vault; the
              remainder funds the platform
            </td>
          </tr>
          <tr>
            <td>Creator pool</td>
            <td>1.00%</td>
            <td>Wherever you direct it: your wallet, buyback &amp; burn, liquidity, or split to your people</td>
          </tr>
        </tbody>
      </table>

      <h3>The developer buy</h3>
      <p>
        On the Review step you can optionally send some ETH with your launch to buy your own token from the curve at
        block one. The wizard shows roughly how much of the supply that buys. This is a normal, transparent way for a
        creator to hold a position — everyone can see it on-chain. Keep it reasonable; buying a huge share can scare off
        other traders who worry you&apos;ll dump on them.
      </p>

      {/* ─────────────────────────  PART 4  ───────────────────────── */}
      <h2>Part 4 · The marketing playbook (for creators)</h2>
      <p>
        Launching is the easy part. Getting people to care is the real work. Here&apos;s a practical, no-fluff playbook.
      </p>

      <h3>Before you launch: nail the narrative</h3>
      <ul>
        <li><strong>One clear idea.</strong> People should understand your token in one sentence. If you can&apos;t explain it fast, tighten it.</li>
        <li><strong>A reason to exist.</strong> Meme, community, product, or cause — pick your angle and lean all the way in.</li>
        <li><strong>Visual identity.</strong> A strong name, ticker, logo, and banner. Consistency across your token page and socials builds trust.</li>
        <li><strong>Set up socials first.</strong> Have an X account and a Telegram/Discord ready <em>before</em> launch so momentum has somewhere to go.</li>
      </ul>

      <h3>The reward-routing superpower</h3>
      <p>
        Furnace lets you route your creator fees to real people by their <strong>X</strong> or <strong>GitHub</strong>
        handle (or any wallet). Use this as a growth engine:
      </p>
      <ul>
        <li>Pay your artist, dev, moderators, and early promoters automatically — on-chain, forever.</li>
        <li>Offer a fee split to a well-known community member or creator to bring their audience.</li>
        <li>Fund a community treasury handle that pays for memes, contests, and marketing.</li>
      </ul>
      <p>
        The magic: you don&apos;t need anyone&apos;s wallet up front. Add their handle, and Furnace reserves a wallet
        for it. They claim later by logging in — which means you can promise real, verifiable revenue-share to people
        who haven&apos;t even joined yet.
      </p>

      <h3>Launch-day checklist</h3>
      <ol>
        <li>Double-check name, ticker, image, description, and links in the live preview.</li>
        <li>Decide your fee direction and reward splits in advance.</li>
        <li>Keep your developer buy modest and transparent.</li>
        <li>Post the token link everywhere at the same time — coordinate so the first hour has energy.</li>
        <li>Pin the official token address in your community so people don&apos;t buy fakes.</li>
        <li>Be present. Answer questions live for the first few hours.</li>
      </ol>

      <h3>Growing after launch</h3>
      <ul>
        <li><strong>Show up daily.</strong> Dead chats kill tokens. Consistent updates keep a community alive.</li>
        <li><strong>Celebrate milestones.</strong> New holders, volume records, graduation — make them events.</li>
        <li><strong>Reward contributors.</strong> Use fee splits and contests so helping your project pays.</li>
        <li><strong>Be transparent.</strong> Talk about your holdings and plans openly. Trust compounds.</li>
        <li><strong>Collaborate.</strong> Partner with other communities and creators; audiences overlap.</li>
      </ul>

      <h3>Common mistakes to avoid</h3>
      <ul>
        <li><strong>Overbuying your own token</strong> and dumping it — the fastest way to lose trust.</li>
        <li><strong>Fake hype and paid bots</strong> — experienced traders spot it instantly.</li>
        <li><strong>Going silent</strong> after launch — momentum is a fire; it needs fuel.</li>
        <li><strong>Promising price</strong> — never guarantee returns. Focus on the project and community.</li>
        <li><strong>Ignoring safety</strong> — one hacked social account can destroy everything. Lock down your accounts.</li>
      </ul>

      {/* ─────────────────────────  PART 5  ───────────────────────── */}
      <h2>Part 5 · Staying safe</h2>
      <ul>
        <li>Never share your wallet&apos;s recovery phrase or private key. No real team will ever ask for it.</li>
        <li>Bookmark the official Furnace URL and only use that. Scammers clone sites.</li>
        <li>Tokens are created by users. A token being on Furnace is <strong>not</strong> an endorsement. Do your own research.</li>
        <li>Only spend what you can afford to lose — prices can go to zero.</li>
        <li>Double-check the token address and links before buying; verify against official socials.</li>
        <li>Be skeptical of DMs, &quot;support&quot; that reaches out first, and offers that sound too good to be true.</li>
        <li>Use a separate &quot;degen&quot; wallet with limited funds for trading new tokens, keeping your main savings elsewhere.</li>
      </ul>

      {/* ─────────────────────────  PART 6  ───────────────────────── */}
      <h2>Part 6 · Frequently asked questions</h2>

      <h3>Is Furnace free?</h3>
      <p>Launching costs only network gas — there&apos;s no platform launch fee. Trading pays a fixed 1.50% fee split between the protocol and the creator pool.</p>

      <h3>Do I need to be technical to launch?</h3>
      <p>No. If you can fill out a form, you can launch a token. The API exists for developers who want to automate, but the wizard is for everyone.</p>

      <h3>Can the creator rug me by pulling liquidity?</h3>
      <p>After graduation, no — the Uniswap liquidity is locked forever in a locker with no withdraw function, so it cannot be pulled by anyone (it stays locked but keeps earning fees). Before graduation, trading happens on the bonding curve, which no single party can drain. Always still do your own research on the people and narrative.</p>

      <h3>What is $FURNACE?</h3>
      <p>
        The protocol token for Foragepad. <strong>50% of fees Foragepad receives</strong> are used to buy back and burn
        $FURNACE, making it deflationary as platform volume grows.
      </p>

      <h3>Someone I don&apos;t know routed fees to my handle. How do I get them?</h3>
      <p>Go to <code>/claim</code>, log in with the matching account (GitHub today; X support rolling out), connect your own wallet, and click <strong>Claim to my wallet</strong>. Gas is sponsored, so you don&apos;t need to pre-fund anything.</p>

      <h3>Where are my rewards held before I claim?</h3>
      <p>In a wallet Furnace reserves for your handle. This part is custodial — your funds are safe and always claimable, but they live in a Furnace-managed wallet until you sweep them out.</p>

      <h3>What&apos;s the difference between market cap and price?</h3>
      <p>Price is per token; market cap is price × total supply. Compare tokens by market cap, not by the price of a single token.</p>

      <h3>Why did my trade need slippage?</h3>
      <p>Prices move as others trade. Slippage is a small buffer so your transaction still succeeds if the price shifts slightly between clicking and confirming.</p>

      <h3>Ready?</h3>
      <p>
        Start by <a href="/">exploring live tokens</a>, or jump straight to the <a href="/launch">launch wizard</a>.
        Learn the mechanics in <a href="/docs/getting-started">Getting Started</a> and <a href="/docs/fees">Fees</a>,
        or automate launches with the <a href="/docs/api">Launch API</a>.
      </p>
    </DocsLayout>
  );
}
