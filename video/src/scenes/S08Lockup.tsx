import React from "react";
import { INK, MONO } from "../config/brand";
import { BRAND } from "../config/copy";
import { CUE } from "../config/timing";
import { EASE, prog } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { lockup } from "../lib/placement";
import { Display, Layer, Mark, MaskLine, Wordmark } from "../components/primitives";

const C = CUE.lockup;

export const Lockup: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const K = lockup(L);
  const sc = L.v ? 0.82 : 0.78;
  const cy = L.v ? L.h / 2 - 140 : L.h / 2 - 70;
  const frameDraw = prog(f, C.mark, 26, EASE.inOut);
  const bars = C.bars.map((b) => prog(f, b, 14, EASE.lock)) as [number, number, number];
  const slide = prog(f, C.word - 6, 44, EASE.quintOut);
  const total = K.total * sc;
  const markX = L.w / 2 - (K.mark * sc) / 2 + (-total / 2 + (K.mark * sc) / 2) * slide;
  const wordLeft = markX + K.mark * sc + K.gap * sc;
  const end = prog(f, 396, 24, EASE.inOut);

  const meta = [BRAND.ticker, BRAND.chain];
  const links = [BRAND.url, BRAND.x].filter((v): v is string => !!v);

  return (
    <Layer style={{ opacity: 1 - end }}>
      <div style={{ position: "absolute", left: markX, top: cy - (K.mark * sc) / 2 }}>
        <Mark size={K.mark * sc} frame={frameDraw} bars={bars} accent={prog(f, C.sig, 24)} />
      </div>
      <div style={{ position: "absolute", left: wordLeft, top: cy - (K.word * sc) / 2 - K.word * sc * 0.06, overflow: "hidden", width: K.wordW * sc * 1.06 * slide }}>
        <div style={{ transform: `translateX(${(1 - slide) * -40}px)` }}><Wordmark size={K.word * sc} /></div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: cy + (L.v ? 150 : 130), display: "flex", justifyContent: "center" }}>
        <MaskLine f={f} at={C.tag} dur={34}><Display size={L.v ? 76 : 68} color={INK.t1} style={{ letterSpacing: "-0.04em" }}>{BRAND.tagline}</Display></MaskLine>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: cy + (L.v ? 290 : 250), display: "flex", justifyContent: "center", gap: 22, fontFamily: MONO, fontSize: L.v ? 24 : 20, letterSpacing: "0.08em", textTransform: "uppercase", color: INK.muted }}>
        {meta.map((m, i) => (
          <React.Fragment key={m}>
            {i > 0 && <span style={{ color: INK.faint, opacity: prog(f, C.meta + i * 8, 20) }}>/</span>}
            <span style={{ opacity: prog(f, C.meta + i * 8, 20), color: m === BRAND.url ? INK.t1 : INK.muted }}>{m}</span>
          </React.Fragment>
        ))}
      </div>

      {links.length > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: cy + (L.v ? 350 : 300), display: "flex", justifyContent: "center", gap: L.v ? 36 : 44, fontFamily: MONO, fontSize: L.v ? 28 : 24, letterSpacing: "-0.01em", color: INK.t1 }}>
          {links.map((m, i) => <span key={m} style={{ opacity: prog(f, C.meta + 20 + i * 8, 24), transform: `translateY(${(1 - prog(f, C.meta + 20 + i * 8, 30, EASE.expoOut)) * 10}px)` }}>{m}</span>)}
        </div>
      )}

      <div style={{ position: "absolute", left: 0, right: 0, bottom: L.v ? L.safe.bottom - 60 : 64, display: "flex", justifyContent: "center", fontFamily: MONO, fontSize: L.v ? 18 : 16, letterSpacing: "0.06em", textTransform: "uppercase", color: INK.faint, opacity: prog(f, C.meta + 30, 30) }}>
        {BRAND.disclaimer}
      </div>
    </Layer>
  );
};
