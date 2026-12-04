/**
 * Writes the narration cue sheet from src/config/timing.ts:
 *   public/audio/reserve-vo-cues.srt   timed placeholder track (subtitle format, load into any editor)
 *   public/audio/reserve-vo-cues.csv   line, in, out, duration for the recording session
 */
import fs from "node:fs";
import path from "node:path";
import { FPS, VO } from "../src/config/timing";

const tc = (f: number, sep = ",") => {
  const ms = Math.round((f / FPS) * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}${sep}${String(r).padStart(3, "0")}`;
};
const out = path.join(process.cwd(), "public/audio");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "reserve-vo-cues.srt"), VO.map((l, i) => `${i + 1}\n${tc(l.from)} --> ${tc(l.to)}\n${l.text}\n`).join("\n"));
fs.writeFileSync(path.join(out, "reserve-vo-cues.csv"), "line,text,in,out,seconds\n" + VO.map((l) => `${l.id},"${l.text}",${tc(l.from, ".")},${tc(l.to, ".")},${((l.to - l.from) / FPS).toFixed(2)}`).join("\n") + "\n");
console.log(`${VO.length} narration cues written`);
