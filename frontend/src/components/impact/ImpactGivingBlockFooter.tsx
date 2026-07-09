const GIVING_BLOCK_URL = "https://thegivingblock.com/donate/";
const GIVING_BLOCK_HOME = "https://thegivingblock.com";

export function ImpactGivingBlockFooter() {
  return (
    <section className="impact-giving-block-footer impact-reveal" aria-label="The Giving Block">
      <p className="impact-giving-block-powered">
        Powered by{" "}
        <a href={GIVING_BLOCK_HOME} target="_blank" rel="noreferrer">
          The Giving Block
        </a>
      </p>
      <p className="impact-giving-block-note">
        Many causes accept crypto through The Giving Block.{" "}
        <a href={GIVING_BLOCK_URL} target="_blank" rel="noreferrer">
          Browse 1,900+ nonprofits to donate to ↗
        </a>
      </p>
    </section>
  );
}
