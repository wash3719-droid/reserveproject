/**
 * Quality control: render representative frames from every scene to out/stills.
 *   npm run stills -- --comp=ReserveLaunch --frames=0,90,200 --scale=0.5
 */
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const arg = (k: string, d?: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const comp = arg("comp", "ReserveLaunch")!;
const scale = Number(arg("scale", "0.5"));
const outDir = arg("out", path.join(process.cwd(), "out/stills"))!;
const frames = (arg("frames") ?? "30,120,250,420,560,700,860,980,1040,1150,1230,1330,1420,1520,1640,1720,1800,1900,1990,2140,2240,2400,2500,2620,2780,2900,3100")
  .split(",").map(Number);
const browserExecutable = fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined;

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src/index.ts") });
  const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
  for (const frame of frames) {
    const output = path.join(outDir, `${comp}-${String(frame).padStart(4, "0")}.png`);
    await renderStill({ composition, serveUrl, output, frame, scale, browserExecutable });
    console.log(output);
  }
})();
