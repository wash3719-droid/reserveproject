export interface DocBlock {
  type: "p" | "h" | "list" | "code" | "note";
  text?: string;
  items?: string[];
}

export interface Doc {
  slug: string;
  title: string;
  summary: string;
  body: DocBlock[];
}

/** Draft protocol documentation. Describes intended behaviour, not deployed code. */
export const DOCS: Doc[] = [
  {
    slug: "overview",
    title: "Overview",
    summary: "What Reserve is and how the marketplace fits together.",
    body: [
      { type: "note", text: "Draft. These pages describe the intended design. Programs are not deployed and details may change before launch." },
      {
        type: "p",
        text: "Reserve is an open liquidity marketplace on Solana. Projects that need deeper liquidity create campaigns. Independent liquidity providers commit capital to those campaigns and receive the incentives the project funded, alongside any trading fees their liquidity earns.",
      },
      { type: "h", text: "Participants" },
      {
        type: "list",
        items: [
          "Projects define a target, eligible pools, a reward budget and a schedule.",
          "Liquidity providers browse campaigns, evaluate terms and commit eligible liquidity.",
          "The protocol escrows budgets, records commitments and settles rewards according to each campaign's terms.",
        ],
      },
      { type: "h", text: "Design goals" },
      {
        type: "list",
        items: [
          "Every term that affects a provider's capital is visible before they commit.",
          "Reward budgets are funded before a campaign opens.",
          "Settlement follows program rules rather than discretionary operator action.",
        ],
      },
    ],
  },
  {
    slug: "campaigns",
    title: "Campaigns",
    summary: "How projects define and fund liquidity campaigns.",
    body: [
      { type: "p", text: "A campaign is a public offer from a project: commit liquidity to these pools, for at least this long, and share this reward budget." },
      { type: "h", text: "Campaign parameters" },
      {
        type: "list",
        items: [
          "Target liquidity: the USD value of liquidity the project wants committed.",
          "Eligible pools: the pairs and pool types that count toward the campaign.",
          "Reward budget: the total incentives, paid in the project's token or a stable asset.",
          "Schedule: start date and duration. Rewards are released across this window.",
          "Minimum commitment period: how long a commitment must remain before it can be withdrawn.",
          "Minimum commitment: the smallest accepted position.",
        ],
      },
      { type: "h", text: "Funding" },
      { type: "p", text: "The full reward budget is moved into a program-owned escrow when the campaign is created. It cannot be withdrawn by the project while the campaign is active." },
    ],
  },
  {
    slug: "commitments",
    title: "Commitments",
    summary: "How liquidity providers participate in a campaign.",
    body: [
      { type: "p", text: "A commitment registers eligible liquidity against a campaign. Commitments are accepted while the campaign is active and has remaining capacity." },
      { type: "h", text: "Terms that apply to every commitment" },
      {
        type: "list",
        items: [
          "The minimum commitment period starts when your commitment is recorded.",
          "Your share is your committed value divided by total committed value, recalculated as others join or leave.",
          "After the minimum period, or once the campaign ends, you can withdraw.",
        ],
      },
      { type: "h", text: "Indicative incentive rate" },
      {
        type: "p",
        text: "Interfaces show an indicative rate: the annualised reward budget divided by target liquidity. It assumes the target is met and excludes trading fees, impermanent loss and token price changes. It is not a forecast.",
      },
    ],
  },
  {
    slug: "rewards",
    title: "Rewards",
    summary: "How incentives accrue and are claimed.",
    body: [
      { type: "p", text: "A campaign's reward budget is released evenly across its duration. Each moment's release is shared pro rata among committed liquidity." },
      { type: "code", text: "accrued = Σ (your_value / total_value) × (budget / duration) × Δt" },
      { type: "p", text: "Accrued incentives can be claimed at any time. Unclaimed incentives are paid out automatically when a position is withdrawn." },
      { type: "p", text: "Trading fees earned by the underlying pool position are separate from campaign incentives and depend on the venue." },
    ],
  },
  {
    slug: "settlement",
    title: "Settlement",
    summary: "Withdrawal and claim conditions.",
    body: [
      {
        type: "list",
        items: [
          "Before the minimum commitment period ends, a position cannot be withdrawn.",
          "After it ends, a position can be withdrawn at any time; accrual stops at withdrawal.",
          "When a campaign ends, accrual stops for everyone and all positions become withdrawable.",
          "If a campaign closes below target, the budget released during the window is still distributed pro rata to the liquidity that was committed.",
        ],
      },
      { type: "note", text: "Handling of undistributed budget (for example, periods with no committed liquidity) is still being specified." },
    ],
  },
  {
    slug: "risks",
    title: "Risks",
    summary: "What can go wrong for providers and projects.",
    body: [
      { type: "p", text: "Providing liquidity carries real risk of loss. Campaign incentives may not offset it." },
      {
        type: "list",
        items: [
          "Impermanent loss: price movement between paired assets can leave you with less value than holding.",
          "Token risk: rewards paid in a project's token can lose value.",
          "Smart contract risk: programs may contain bugs. Reserve's programs have not been audited.",
          "Venue risk: underlying pools and their programs carry their own risks.",
          "Liquidity risk: you cannot withdraw during the minimum commitment period.",
        ],
      },
      { type: "p", text: "See the full Risk Disclosures for more detail." },
    ],
  },
  {
    slug: "developers",
    title: "Developers",
    summary: "Integration surface and campaign schema (draft).",
    body: [
      { type: "note", text: "No SDK or program IDs are published yet. The schema below shows the shape of campaign data the interfaces are built around." },
      {
        type: "code",
        text: `interface Campaign {
  id: string;
  baseMint: string;          // SPL mint
  quote: "SOL" | "USDC";
  poolType: string;          // eligible pool type
  feeTierBps: number;
  target: number;            // USD
  rewardBudget: number;      // USD value
  rewardMint: string;
  start: number;             // unix seconds
  durationDays: number;
  minCommitmentDays: number;
  minCommitment: number;     // USD
}`,
      },
      { type: "h", text: "Data separation in this codebase" },
      {
        type: "p",
        text: "The web app reads markets through a MarketSource interface. Today only a demo implementation exists, and every demo record is flagged. A live source will read program accounts once programs are deployed and audited.",
      },
    ],
  },
];

export const LEGAL: Record<string, { title: string; body: DocBlock[] }> = {
  terms: {
    title: "Terms of Service",
    body: [
      { type: "note", text: "Placeholder. Final terms will be published before any production launch and should be prepared by qualified counsel." },
      { type: "p", text: "This website and the demonstration app are provided for information only. They do not provide access to any live protocol, and no transactions can be made through them." },
      { type: "p", text: "Nothing on this site is financial, investment, legal or tax advice, or an offer or solicitation to buy or sell any asset." },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      { type: "note", text: "Placeholder. A full privacy policy will be published before launch." },
      { type: "p", text: "The demonstration app stores its state (demo balance, positions and campaigns) in your browser's local storage. It is not sent to Reserve or any third party, and you can clear it with the Reset control in the app." },
      { type: "p", text: "This site does not ask for wallet seed phrases or private keys, and never will." },
    ],
  },
  risk: {
    title: "Risk Disclosures",
    body: [
      { type: "p", text: "Reserve is pre-launch. Its programs have not been audited and are not deployed. Interfaces on this site use demonstration data only." },
      { type: "h", text: "When the protocol is live, participating may expose you to:" },
      {
        type: "list",
        items: [
          "Loss of funds from smart contract bugs or exploits, in Reserve or in integrated venues.",
          "Impermanent loss from price changes between pooled assets.",
          "Declines in the value of reward tokens.",
          "Inability to withdraw during minimum commitment periods.",
          "Network congestion, outages or changes to Solana itself.",
          "Regulatory changes affecting digital assets in your jurisdiction.",
        ],
      },
      { type: "p", text: "Incentive rates shown in any interface are indicative and are not a promise of returns. Only commit capital you can afford to lose." },
      { type: "p", text: "Reserve will never ask for your seed phrase or private key." },
    ],
  },
};
