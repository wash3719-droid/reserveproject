import React from "react";
import { INK } from "../config/brand";
import { BRAND } from "../config/copy";
import { CUE } from "../config/timing";
import { EASE, map, mix, prog } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { appRect, lockup, pointPlacement } from "../lib/placement";
import { Display, Eyebrow, Layer, Mark, MaskLine, Wordmark } from "../components/primitives";

const C = CUE.reveal;

export const Reveal: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const P = pointPlacement(L);
  const K = lockup(L);

  // 1. the point becomes the frame of the mark (impact on frame 0)
  const frameDraw = prog(f, 0, 16, EASE.expoOut);
  const bars = C.bars.map((b) => prog(f, b, 14, EASE.lock)) as [number, number, number];
  // 2. the mark slides left as the wordmark is unmasked; it also drops from the point to centre
  const slide = prog(f, C.word - 4, 40, EASE.quintOut);
  const centreY = L.v ? L.h / 2 - 120 : L.h / 2 - 40;
  // 3. lift: the lockup scales down and rises to make room for the line
  const lift = prog(f, C.lift, 36, EASE.inOut);
  const sc = mix(1, 0.62, lift);
  const groupCx = L.w / 2;
  const groupCy = mix(mix(P.y, centreY, prog(f, 4, 40, EASE.quintOut)), centreY - (L.v ? 160 : 120), lift);

  // mark position within the group (unscaled), then scaled about the group centre
  const markLocalX = mix(0, -K.total / 2 + K.mark / 2, slide);
  const markCx = groupCx + markLocalX * sc;
  const markSize = K.mark * sc;
  const wordLeft = groupCx + (markLocalX + K.mark / 2 + K.gap) * sc;

  // 4. open: the mark's frame becomes the app window (interface-to-full-screen)
  const open = prog(f, C.open, 36, EASE.inOut);
  const A = appRect(L);
  const fx = markCx - markSize / 2 + (markSize * 2.25) / 32, fy = groupCy - markSize / 2 + (markSize * 2.25) / 32;
  const fs = (markSize * 27.5) / 32, fr = (markSize * 7) / 32;
  const fade = 1 - prog(f, C.open - 2, 14);

  return (
    <Layer>
      {/* ticker eyebrow */}
      <div style={{ position: "absolute", left: 0, right: 0, top: groupCy - K.mark * sc / 2 - (L.v ? 90 : 76), display: "flex", justifyContent: "center", opacity: prog(f, C.word + 20, 30) * fade }}>
        <Eyebrow size={L.v ? 22 : 18}>{BRAND.ticker}</Eyebrow>
      </div>

      {open === 0 && (
        <div style={{ position: "absolute", left: markCx - markSize / 2, top: groupCy - markSize / 2 }}>
          <Mark size={markSize} frame={frameDraw} bars={bars} accent={prog(f, C.bars[2] + 10, 30)} />
        </div>
      )}
      {open > 0 && (
        <>
          {/* the mark's bars fade, the frame expands to the window */}
          <div style={{ position: "absolute", left: markCx - markSize / 2, top: groupCy - markSize / 2, opacity: fade }}>
            <Mark size={markSize} frame={0} bars={bars} accent={1} />
          </div>
          <div style={{
            position: "absolute",
            left: mix(fx, A.x, open), top: mix(fy, A.y, open), width: mix(fs, A.w, open), height: mix(fs, A.h, open),
            borderRadius: mix(fr, A.r, open), border: `${mix((markSize * 2.5) / 32, 1.5, open)}px solid ${open > 0.6 ? INK.line : INK.t1}`,
            background: `rgba(16,18,16,${open})`,
          }} />
        </>
      )}

      {/* wordmark: masked reveal from the mark's edge */}
      <div style={{ position: "absolute", left: wordLeft, top: groupCy - (K.word * sc) / 2 - K.word * sc * 0.06, overflow: "hidden", width: K.wordW * sc * 1.06 * slide, opacity: fade }}>
        <div style={{ transform: `translateX(${(1 - slide) * -40}px)` }}>
          <Wordmark size={K.word * sc} />
        </div>
      </div>

      {/* positioning line */}
      <div style={{ position: "absolute", left: 0, right: 0, top: groupCy + (L.v ? 110 : 90), display: "flex", flexDirection: "column", alignItems: "center", opacity: fade }}>
        {["An open liquidity marketplace,", "built on Solana."].map((t, i) => (
          <MaskLine key={i} f={f} at={C.line + i * 7} dur={32}>
            <Display size={L.v ? 58 : 60} color={i ? INK.muted : INK.t1} style={{ letterSpacing: "-0.035em" }}>{t}</Display>
          </MaskLine>
        ))}
      </div>

      {/* faint horizon the lockup sits on, drawn with the bars */}
      <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0, opacity: fade * (1 - lift) }}>
        <line x1={L.w / 2 - map(prog(f, 6, 50, EASE.expoOut), 0, 1, 0, L.w * 0.42)} x2={L.w / 2 + map(prog(f, 6, 50, EASE.expoOut), 0, 1, 0, L.w * 0.42)} y1={groupCy + K.mark / 2 + 60} y2={groupCy + K.mark / 2 + 60} stroke={INK.line} />
      </svg>
    </Layer>
  );
};
