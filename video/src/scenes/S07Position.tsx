import React from "react";
import { INK } from "../config/brand";
import { CUE } from "../config/timing";
import { EASE, mix, prog } from "../lib/anim";
import { useLayout } from "../lib/layout";
import { Display, Eyebrow, Layer, MaskLine } from "../components/primitives";
import { infraAxisY } from "./S06Infra";

const C = CUE.position;

export const Position: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const cx = L.w / 2, cy = L.h / 2;
  // object-driven transition: Reserve's box from the diagram opens into the frame around the line
  const open = prog(f, 0, 34, EASE.quintOut);
  const rS = L.v ? 150 : 140, y0 = infraAxisY(L.v);
  const fw = L.v ? 940 : 1320, fh = L.v ? 300 : 280;
  const split = prog(f, C.split, 34, EASE.inOut);
  const close = prog(f, C.newWay - 14, 26, EASE.inOut);

  // the frame: first one box, then two halves that fill the screen
  const box = {
    x: mix(cx - rS / 2, cx - fw / 2, open), y: mix(y0 - rS / 2, cy - fh / 2, open),
    w: mix(rS, fw, open), h: mix(rS, fh, open),
  };
  const fullX = L.v ? 0 : 0;
  const frame = {
    x: mix(box.x, fullX + (L.v ? L.safe.left - 30 : L.safe.left - 40), split), y: mix(box.y, L.v ? L.safe.top : L.safe.top + 40, split),
    w: mix(box.w, L.v ? L.w - (L.safe.left - 30) * 2 : L.w - (L.safe.left - 40) * 2, split), h: mix(box.h, L.v ? L.h - L.safe.top - L.safe.bottom + 60 : L.h - (L.safe.top + 40) * 2, split),
  };
  const frameO = (1 - close) * (1 - prog(f, C.out, 10));
  // divider through the frame's middle
  const div = prog(f, C.split + 10, 30, EASE.inOut) * (1 - close);

  const big = L.v ? 120 : 156;
  const half = L.v ? 104 : 104;
  const sides = [
    { eb: "For projects", l: ["Built for", "developers."], at: C.dev },
    { eb: "For capital providers", l: ["Designed", "for capital."], at: C.cap },
  ];
  const sideOut = C.newWay - 20;

  return (
    <Layer>
      <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0, opacity: frameO }}>
        <rect x={frame.x} y={frame.y} width={frame.w} height={frame.h} rx={mix(22, 14, open)} fill="none" stroke={open < 0.4 ? INK.t1 : INK.line} strokeWidth={1.5} />
        {L.v
          ? <line x1={frame.x} x2={frame.x + frame.w * div} y1={frame.y + frame.h / 2} y2={frame.y + frame.h / 2} stroke={INK.line} strokeWidth={1.5} />
          : <line x1={frame.x + frame.w / 2} x2={frame.x + frame.w / 2} y1={frame.y} y2={frame.y + frame.h * div} stroke={INK.line} strokeWidth={1.5} />}
      </svg>

      {/* One marketplace. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: cy - big * 0.55, display: "flex", justifyContent: "center" }}>
        <MaskLine f={f} at={C.one} dur={34} out={C.split - 4} outDur={18}><Display size={big}>One marketplace.</Display></MaskLine>
      </div>

      {/* two sides */}
      {sides.map((s, i) => {
        const x = L.v ? frame.x + 50 : frame.x + (i ? frame.w / 2 : 0) + 64;
        const y = L.v ? frame.y + (i ? frame.h / 2 : 0) + frame.h / 4 - half : cy - half * 0.95;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y }}>
            <MaskLine f={f} at={s.at - 6} dur={24} out={sideOut} outDur={14} style={{ marginBottom: 26 }}><Eyebrow size={L.v ? 22 : 18} color={i ? INK.accent : INK.muted}>{s.eb}</Eyebrow></MaskLine>
            {s.l.map((t, j) => (
              <MaskLine key={j} f={f} at={s.at + j * 6} dur={32} out={sideOut + j * 2} outDur={16}><Display size={half} color={j ? INK.t1 : INK.muted}>{t}</Display></MaskLine>
            ))}
          </div>
        );
      })}

      {/* A new way to access liquidity. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: cy - (L.v ? 120 : 60), display: "flex", flexDirection: L.v ? "column" : "row", alignItems: "center", justifyContent: "center", gap: L.v ? 0 : 24 }}>
        {(L.v ? ["A new way", "to access", "liquidity."] : ["A new way", "to access", "liquidity."]).map((t, i) => (
          <MaskLine key={i} f={f} at={C.newWay + i * 8} dur={28} out={C.out + i * 2} outDur={16}>
            <Display size={L.v ? 104 : 96} color={i === 2 ? INK.t1 : INK.muted}>{t}</Display>
          </MaskLine>
        ))}
      </div>
    </Layer>
  );
};
