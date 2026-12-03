import React from "react";
import { Composition } from "remotion";
import { DURATION_FRAMES, FPS } from "./config/timing";
import { ReserveFilm } from "./ReserveFilm";
import { LANDSCAPE, VERTICAL } from "./lib/layout";

export const Root: React.FC = () => (
  <>
    {/* Master: designed at 1920×1080, rendered with --scale=2 for 3840×2160. Also the X version at 1×. */}
    <Composition id="ReserveLaunch" component={ReserveFilm} durationInFrames={DURATION_FRAMES} fps={FPS} width={LANDSCAPE.w} height={LANDSCAPE.h} defaultProps={{ orientation: "landscape" as const }} />
    {/* TikTok / Reels: 1080×1920, recomposed (not cropped) */}
    <Composition id="ReserveLaunchVertical" component={ReserveFilm} durationInFrames={DURATION_FRAMES} fps={FPS} width={VERTICAL.w} height={VERTICAL.h} defaultProps={{ orientation: "vertical" as const }} />
  </>
);
