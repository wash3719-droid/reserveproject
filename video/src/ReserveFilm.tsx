import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { INK } from "./config/brand";
import { SCENES, VO, type SceneId } from "./config/timing";
import { AUDIO } from "./audio/mix";
import { LANDSCAPE, LayoutContext, VERTICAL } from "./lib/layout";
import { Grain, Vignette } from "./components/primitives";
import { Hook } from "./scenes/S01Hook";
import { Problem } from "./scenes/S02Problem";
import { Divide } from "./scenes/S03Divide";
import { Reveal } from "./scenes/S04Reveal";
import { Demo } from "./scenes/S05Demo";
import { Infra } from "./scenes/S06Infra";
import { Position } from "./scenes/S07Position";
import { Lockup } from "./scenes/S08Lockup";

type SceneComp = React.FC<{ f: number }>;
/** Scene registry. `pre`/`post` let a scene start early or end late to run a transition under its neighbour. */
const REGISTRY: { id: SceneId; C: SceneComp; pre?: number; post?: number; z?: number }[] = [
  { id: "hook", C: Hook },
  { id: "problem", C: Problem },
  { id: "divide", C: Divide },
  { id: "reveal", C: Reveal, z: 1 },
  { id: "demo", C: Demo },
  { id: "infra", C: Infra },
  { id: "position", C: Position },
  { id: "lockup", C: Lockup },
];

const useFonts = () => {
  const [handle] = useState(() => delayRender("Loading Geist"));
  useEffect(() => {
    Promise.all([
      document.fonts.load('500 100px "Geist Variable"'),
      document.fonts.load('400 20px "Geist Variable"'),
      document.fonts.load('400 20px "Geist Mono Variable"'),
      document.fonts.load('500 20px "Geist Mono Variable"'),
    ]).then(() => continueRender(handle)).catch((e) => cancelRender(e));
  }, [handle]);
};

const voVolume = (f: number) => (VO.some((l) => f >= l.from - 6 && f <= l.to + 6) ? AUDIO.duckUnderVo : 1);

export const ReserveFilm: React.FC<{ orientation: "vertical" | "landscape" }> = ({ orientation }) => {
  useFonts();
  const frame = useCurrentFrame();
  const layout = orientation === "vertical" ? VERTICAL : LANDSCAPE;
  return (
    <LayoutContext.Provider value={layout}>
      <AbsoluteFill style={{ background: INK.bg, color: INK.t1 }}>
        {REGISTRY.map(({ id, C, pre = 0, post = 0, z = 0 }) => {
          const s = SCENES[id];
          if (frame < s.from - pre || frame >= s.from + s.duration + post) return null;
          return <AbsoluteFill key={id} style={{ zIndex: z }}><C f={frame - s.from} /></AbsoluteFill>;
        })}
        <Vignette strength={0.4} />
        <Grain frame={frame} opacity={0.055} />
      </AbsoluteFill>
      {AUDIO.enabled && <>
        <Audio src={staticFile(AUDIO.music)} volume={AUDIO.voiceover ? voVolume : AUDIO.musicVolume} />
        <Audio src={staticFile(AUDIO.sfx)} volume={AUDIO.sfxVolume} />
        {AUDIO.voiceover && <Audio src={staticFile(AUDIO.vo)} />}
      </>}
    </LayoutContext.Provider>
  );
};
