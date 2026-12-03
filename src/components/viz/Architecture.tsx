/** Intended protocol architecture. Schematic only; subject to change before launch. */
export function Architecture() {
  const box = (x: number, y: number, w: number, h: number, title: string, sub: string, accent = false) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="7" fill={accent ? "#0f1411" : "#101210"} stroke={accent ? "#33584a" : "#252925"} />
      <text x={x + 14} y={y + 24} fontSize="12.5" fill="#f5f5f3" letterSpacing="-0.2">
        {title}
      </text>
      <text x={x + 14} y={y + 42} className="font-mono" fontSize="9.5" fill="#939993">
        {sub}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 520 470" className="h-auto w-full" role="img" aria-labelledby="arch-title arch-desc">
      <title id="arch-title">Intended Reserve architecture</title>
      <desc id="arch-desc">
        Interfaces call Reserve programs on Solana. The programs consist of a campaign program, a commitment registry, a reward distributor and settlement
        logic. Reward budgets sit in program-owned escrow vaults and liquidity is deployed through venue adapters. All state is public on Solana.
      </desc>

      <g className="font-mono" fontSize="9.5" letterSpacing="0.8" fill="#5f655f">
        <text x="0" y="14">CLIENTS</text>
        <text x="0" y="114">RESERVE PROGRAMS</text>
        <text x="0" y="340">ACCOUNTS + VENUES</text>
      </g>

      {/* clients */}
      {[
        ["App", 0],
        ["SDK", 176],
        ["Explorers", 352],
      ].map(([t, x]) => (
        <g key={t as string}>
          <rect x={x as number} y="26" width="168" height="40" rx="7" fill="none" stroke="#252925" />
          <text x={(x as number) + 84} y="50" textAnchor="middle" fontSize="12" fill="#c9ccc8">
            {t}
          </text>
        </g>
      ))}
      <g stroke="#3a403a" fill="none">
        <path d="M84 66 V96 M260 66 V96 M436 66 V96" />
        <path d="M84 96 H436" />
        <path d="M260 96 V126" />
      </g>

      {/* programs */}
      <rect x="0" y="126" width="520" height="180" rx="10" fill="none" stroke="#3a403a" strokeDasharray="3 4" />
      {box(16, 142, 236, 60, "Campaign program", "create · fund · schedule", true)}
      {box(268, 142, 236, 60, "Commitment registry", "positions · durations")}
      {box(16, 224, 236, 60, "Reward distributor", "pro-rata accrual")}
      {box(268, 224, 236, 60, "Settlement", "withdraw · claim conditions")}

      <g stroke="#3a403a" fill="none">
        <path d="M134 306 V352" />
        <path d="M386 306 V352" />
      </g>

      {box(0, 352, 252, 60, "Escrow vaults", "program-owned reward budgets")}
      {box(268, 352, 252, 60, "Venue adapters", "eligible pools · LP positions")}

      <line x1="0" x2="520" y1="440" y2="440" stroke="#252925" />
      <text x="0" y="462" className="font-mono" fontSize="9.5" letterSpacing="0.8" fill="#939993">
        SOLANA · PUBLIC STATE
      </text>
      <circle cx="514" cy="459" r="3" fill="#7ee5b0" />
    </svg>
  );
}
