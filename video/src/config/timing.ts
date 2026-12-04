/**
 * Centralized timing. Every scene, narration line, visual cue and sound is derived from here,
 * so picture, score and sound design can never drift apart.
 *
 * 60 fps at 120 BPM = 30 frames per beat, 120 frames per bar. 54 s = 27 bars. Scenes start on bars.
 */
export const FPS = 60;
export const BPM = 120;
export const FRAMES_PER_BEAT = (FPS * 60) / BPM; // 30
export const BAR = FRAMES_PER_BEAT * 4; // 120
export const DURATION_SECONDS = 54;
export const DURATION_FRAMES = FPS * DURATION_SECONDS; // 3240

export type SceneId = "hook" | "problem" | "divide" | "reveal" | "demo" | "infra" | "position" | "lockup";
export interface SceneTiming { id: SceneId; from: number; duration: number }

/** The storyboard, in frames (matches the brief's timeline). */
const ORDER: [SceneId, number][] = [
  ["hook", 300], // 00:00–00:05 typographic opening
  ["problem", 300], // 00:05–00:10 the liquidity problem
  ["divide", 360], // 00:10–00:16 projects and capital, disconnected
  ["reveal", 240], // 00:16–00:20 brand reveal
  ["demo", 720], // 00:20–00:32 product preview
  ["infra", 540], // 00:32–00:41 how it connects
  ["position", 360], // 00:41–00:47 positioning
  ["lockup", 420], // 00:47–00:54 logo, tagline, end card
];

export const SCENES: Record<SceneId, SceneTiming> = (() => {
  let from = 0;
  const out = {} as Record<SceneId, SceneTiming>;
  for (const [id, duration] of ORDER) { out[id] = { id, from, duration }; from += duration; }
  if (from !== DURATION_FRAMES) throw new Error(`Scenes add up to ${from} frames, expected ${DURATION_FRAMES}`);
  return out;
})();

export const at = (scene: SceneId, local: number) => SCENES[scene].from + local;
export const beat = (n: number) => Math.round(n * FRAMES_PER_BEAT);

/**
 * Narration, verbatim from the script, with the frame window each line should occupy.
 * The voiceover is not recorded yet: these windows are the timed placeholder track. Record to these
 * cues (or re-time here) and drop the file in public/audio/reserve-vo.wav.
 */
export interface VoLine { id: string; text: string; from: number; to: number }
export const VO: VoLine[] = [
  { id: "v01", text: "Every token needs liquidity.", from: 36, to: 150 },
  { id: "v02", text: "But accessing it has never been simple.", from: 170, to: 290 },
  { id: "v03", text: "Capital sits idle.", from: 330, to: 420 },
  { id: "v04", text: "Projects struggle to build deeper markets.", from: 450, to: 585 },
  { id: "v05", text: "Two sides of the same problem.", from: 690, to: 810 },
  { id: "v06", text: "Introducing Reserve.", from: 978, to: 1060 },
  { id: "v07", text: "An open liquidity marketplace, built on Solana.", from: 1080, to: 1196 },
  { id: "v08", text: "Projects create campaigns.", from: 1350, to: 1440 },
  { id: "v09", text: "Capital providers commit liquidity.", from: 1650, to: 1760 },
  { id: "v10", text: "Incentives connect the two.", from: 1950, to: 2045 },
  { id: "v11", text: "Defined terms. Transparent commitments. On-chain infrastructure.", from: 2100, to: 2420 },
  { id: "v12", text: "One marketplace.", from: 2475, to: 2545 },
  { id: "v13", text: "Built for developers. Designed for capital.", from: 2575, to: 2715 },
  { id: "v14", text: "A new way to access liquidity.", from: 2728, to: 2812 },
  { id: "v15", text: "Reserve.", from: 2880, to: 2930 },
  { id: "v16", text: "Liquidity, on demand.", from: 2960, to: 3060 },
];

/** Local cue frames per scene. Visuals and sound both read these. */
export const CUE = {
  hook: { line: 6, w1: 36, w2: 66, w3: 96, swap: 158, simple: 236, fold: 268 },
  problem: { idle: 18, pan: 138, depth: 150, retreat: 236, out: 282 },
  divide: { left: 0, right: 24, reach: 90, fall: 150, text: 90, hold: 240, silence: 300, collapse: 318 },
  reveal: { impact: 0, bars: [14, 22, 30] as const, word: 34, line: 120, lift: 108, open: 204 },
  demo: {
    discover: 0, filter: 54, hoverRow: 96, openRow: 120,
    create: 144, pool: 168, poolPick: 198,
    terms: 300, target: 312, budget: 352, duration: 396, submit: 420, confirmed: 432,
    commit: 444, amount: 470, commitClick: 540, committed: 552,
    monitor: 588, progress: 600, end: 720,
  },
  infra: { build: 0, flowA: 30, flowB: 60, flowC: 90, terms: 180, commits: 270, chain: 390, out: 510 },
  position: { one: 15, split: 105, dev: 115, cap: 175, newWay: 265, out: 340 },
  lockup: { mark: 0, bars: [10, 18, 26] as const, word: 40, tag: 140, meta: 200, sig: 60 },
} as const;
