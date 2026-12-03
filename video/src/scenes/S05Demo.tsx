import React from "react";
import { INK } from "../config/brand";
import { BRAND } from "../config/copy";
import { CUE } from "../config/timing";
import { EASE, mix, prog, type EaseFn } from "../lib/anim";
import { useLayout, type Layout } from "../lib/layout";
import { appRect } from "../lib/placement";
import { Blur, ClickRing, Cursor, Eyebrow, Layer, MaskLine, PreviewTag } from "../components/primitives";
import { AppChrome, CommitScreen, CreateScreen, MarketsScreen, PositionsScreen, centre, geo, type CreateState } from "../components/app";

const C = CUE.demo;

/** Every click in the demo (local frames). The sound timeline reads these. */
export const DEMO_CLICKS = [C.filter, 132, C.pool, C.poolPick, 304, 350, C.duration, C.submit, 462, C.commitClick] as const;
/** Typing: [start, chars, frames per char] */
export const DEMO_TYPING = [[C.target, 6, 5], [C.budget + 4, 5, 5], [C.amount, 4, 6]] as const;
/** Screen switches */
export const DEMO_SWITCHES = [C.create, C.commit, C.monitor] as const;

type Key = [number, number, number]; // frame, x, y

/** Cursor path, derived from the interface geometry so it always lands on the real targets. */
function cursorKeys(w: number, h: number, narrow: boolean): Key[] {
  const G = geo(w, narrow);
  const M = G.markets, Cg = G.create, Cm = G.commit;
  const kite: [number, number] = narrow ? [w / 2, M.rowsY + 2 * M.rowH + 60] : [640, M.rowsY + 2 * M.rowH + M.rowH / 2];
  const pick: [number, number] = [Cg.select.x + 220, Cg.select.y + Cg.select.h + 8 + 6 + 54 + 27];
  const iw = (Cg.dur.w - 8) / 4;
  const dur: [number, number] = [Cg.dur.x + 4 + iw * 2.5, Cg.dur.y + Cg.dur.h / 2];
  const [sx, sy] = centre(Cg.select), [tx, ty] = centre(Cg.target), [bx, by] = centre(Cg.budget), [ux, uy] = centre(Cg.submit);
  const [ix, iy] = centre(Cm.input), [cx, cy] = centre(Cm.btn);
  return [
    [0, w * 0.72, h * 0.86], [40, M.activeTab[0], M.activeTab[1]], [82, kite[0] - 120, kite[1] - 60], [100, kite[0], kite[1]],
    [125, M.createBtn[0], M.createBtn[1]], [150, M.createBtn[0], M.createBtn[1]], [164, sx - 60, sy], [192, pick[0], pick[1]],
    [240, pick[0] + 80, pick[1] + 30], [298, tx - 40, ty], [344, bx - 40, by], [388, dur[0], dur[1]], [412, ux, uy],
    [440, ux - 200, uy + 40], [458, ix - 40, iy], [520, cx + 20, cy - 40], [534, cx, cy], [580, cx + 120, cy + 90],
  ];
}

function track(keys: Key[], f: number, ease: EaseFn = EASE.inOut): [number, number] {
  if (f <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, x0, y0] = keys[i], [f1, x1, y1] = keys[i + 1];
    if (f <= f1) { const t = ease((f - f0) / (f1 - f0)); return [mix(x0, x1, t), mix(y0, y1, t)]; }
  }
  const k = keys[keys.length - 1];
  return [k[1], k[2]];
}

interface Cam { s: number; tx: number; ty: number; rx: number; ry: number }
function camAt(L: Layout, f: number): Cam {
  const W = appRect(L);
  const G = geo(W.w, L.v);
  const focus = (px: number, py: number, s: number, rx = 0, ry = 0): Cam => ({ s, tx: -(px - W.w / 2) * s, ty: -(py - W.h / 2) * s, rx, ry });
  const mid = focus(W.w / 2, W.h / 2, 1);
  const Cg = G.create, Cm = G.commit, Mo = G.monitor;
  const keys: [number, Cam][] = L.v
    ? [
      [0, mid], [44, focus(W.w / 2, W.h / 2, 0.95, 8, -6)], [132, focus(W.w / 2, W.h / 2, 0.97, 5, -3)],
      [156, mid], [240, focus(W.w / 2, Cg.select.y + 160, 1.08, 0, 3)], [304, focus(W.w / 2, Cg.target.y + 80, 1.16)], [410, focus(W.w / 2, Cg.target.y + 260, 1.12)],
      [452, mid], [478, focus(W.w / 2, Cm.panel.y + 200, 1.1, 4, 0)], [560, focus(W.w / 2, Cm.panel.y + 280, 1.1, 2, 0)],
      [596, mid], [650, focus(W.w / 2, Mo.bar.y - 60, 1.06)], [720, focus(W.w / 2, Mo.bar.y + 5, 1.9)],
    ]
    : [
      [0, mid], [44, focus(W.w / 2, W.h / 2, 0.93, 9, -7)], [132, focus(W.w / 2, W.h / 2, 0.96, 6, -4)],
      [156, mid], [240, focus(700, Cg.select.y + 130, 1.08, 0, 3)], [304, focus(760, Cg.target.y + 60, 1.18)], [410, focus(820, Cg.dur.y + 20, 1.16)],
      [452, mid], [478, focus(960, Cm.panel.y + 220, 1.08, 3, 4)], [560, focus(980, Cm.panel.y + 270, 1.1, 2, 3)],
      [596, mid], [650, focus(W.w / 2, Mo.bar.y - 40, 1.05)], [720, focus(W.w / 2, Mo.bar.y + 5, 1.85)],
    ];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, a] = keys[i], [f1, b] = keys[i + 1];
    if (f <= f1) {
      const t = EASE.inOut(Math.max(0, (f - f0) / (f1 - f0)));
      return { s: mix(a.s, b.s, t), tx: mix(a.tx, b.tx, t), ty: mix(a.ty, b.ty, t), rx: mix(a.rx, b.rx, t), ry: mix(a.ry, b.ry, t) };
    }
  }
  return keys[keys.length - 1][1];
}

const typed = (full: string, f: number, at: number, rate: number) => {
  const digits = full.replace(/\D/g, "");
  const n = Math.max(0, Math.min(digits.length, Math.floor((f - at) / rate) + 1));
  if (f < at) return "";
  return Number(digits.slice(0, n)).toLocaleString("en-US");
};
const press = (f: number, at: number) => (f >= at && f < at + 10 ? Math.sin(((f - at) / 10) * Math.PI) : 0);

const STEPS = [
  { at: C.discover, n: "01", t: "Discover liquidity campaigns" },
  { at: C.create, n: "02", t: "Create a campaign" },
  { at: C.terms, n: "03", t: "Define target liquidity and rewards" },
  { at: C.commit, n: "04", t: "Commit eligible liquidity" },
  { at: C.monitor, n: "05", t: "Monitor progress and position" },
];

export const Demo: React.FC<{ f: number }> = ({ f }) => {
  const L = useLayout();
  const A = appRect(L);
  const narrow = L.v;
  const cam = camAt(L, f);
  const camPrev = camAt(L, f - 1);
  const camSpeed = Math.hypot(cam.tx - camPrev.tx, cam.ty - camPrev.ty) + Math.abs(cam.s - camPrev.s) * 400;

  // screens and their switch transitions (precision snap: 14 frames, slide + blur)
  const SW = 16;
  const screenT = (from: number, to: number) => {
    const pin = from === 0 ? 1 : prog(f, from - 4, SW, EASE.expoOut);
    const pout = to >= C.end ? 0 : prog(f, to - 6, SW - 4, EASE.expoIn);
    const vis = f >= from - 6 && f < to + SW;
    const speed = (from === 0 ? 0 : Math.abs(prog(f + 0.5, from - 4, SW, EASE.expoOut) - prog(f - 0.5, from - 4, SW, EASE.expoOut))) + Math.abs(prog(f + 0.5, to - 6, SW - 4, EASE.expoIn) - prog(f - 0.5, to - 6, SW - 4, EASE.expoIn));
    return { vis, style: { position: "absolute" as const, inset: 0, opacity: pin * (1 - pout), transform: `translateX(${(1 - pin) * 70 - pout * 70}px)` }, speed: speed * 70 };
  };
  const sMarkets = screenT(0, C.create);
  const sCreate = screenT(C.create, C.commit);
  const sCommit = screenT(C.commit, C.monitor);
  const sMonitor = screenT(C.monitor, C.end);

  const navTarget = f < C.create ? 0 : f < C.commit ? 1 : f < C.monitor ? 0 : 2;
  const navPrev = f < C.create ? 0 : f < C.commit ? 0 : f < C.monitor ? 1 : 0;
  const committedDone = prog(f, C.commitClick + 6, 16, EASE.expoOut);
  const clock = Math.round(8 * prog(f, C.progress, 96, EASE.inOut));
  const switchAt = f < C.create ? 0 : f < C.commit ? C.create : f < C.monitor ? C.commit : C.monitor;
  const navP = mix(navPrev, navTarget, prog(f, switchAt - 4, 18, EASE.inOut));

  const st: CreateState = {
    dropdown: prog(f, C.pool + 2, 12, EASE.expoOut) * (1 - prog(f, C.poolPick + 2, 10, EASE.expoIn)),
    picked: f >= C.poolPick + 4 ? 1 : 0,
    hoverPick: prog(f, 186, 8),
    target: typed("250000", f, C.target, 5),
    budget: typed("18000", f, C.budget + 4, 5),
    durP: prog(f, C.duration, 10, EASE.expoOut),
    focus: f >= 304 && f < 350 ? "target" : f >= 350 && f < 392 ? "budget" : f >= C.pool - 2 && f < C.poolPick + 6 ? "select" : "none",
    submitPress: press(f, C.submit),
    done: prog(f, C.submit + 8, 16, EASE.expoOut),
  };

  const CK = cursorKeys(A.w, A.h, narrow);
  const [cx, cy] = track(CK, f);
  const clickP = DEMO_CLICKS.reduce((m, c) => Math.max(m, press(f, c)), 0);
  const cursorO = prog(f, 10, 16) * (1 - prog(f, 584, 14));

  // the end: push into the progress bar, which becomes the next scene's axis
  const endP = prog(f, 668, 52, EASE.expoIn);
  const lineP = prog(f, 680, 40, EASE.inOut);
  const axisY = L.v ? 820 : 440;

  const step = [...STEPS].reverse().find((s) => f >= s.at) ?? STEPS[0];
  const stepIdx = STEPS.indexOf(step);

  return (
    <Layer>
      {/* step label: mono index + sentence, swapped with a mask */}
      <div style={{ position: "absolute", left: L.v ? L.safe.left - 30 : A.x, top: L.v ? 180 : 74, opacity: 1 - endP }}>
        {STEPS.map((s, i) => (
          (f >= s.at - 2 && (i === STEPS.length - 1 || f < STEPS[i + 1].at + 16)) && (
            <div key={s.n} style={{ position: "absolute", left: 0, top: 0, display: "flex", gap: 18, alignItems: "baseline" }}>
              <MaskLine f={f} at={s.at} dur={22} out={i < STEPS.length - 1 ? STEPS[i + 1].at - 4 : undefined} outDur={12}>
                <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                  <Eyebrow size={L.v ? 22 : 17} color={INK.accent}>{s.n}</Eyebrow>
                  <div style={{ fontFamily: '"Geist Variable"', fontSize: L.v ? 38 : 30, fontWeight: 500, letterSpacing: "-0.03em", color: INK.t1, whiteSpace: "nowrap" }}>{s.t}</div>
                </div>
              </MaskLine>
            </div>
          )
        ))}
      </div>
      {/* progress ticks for the five steps */}
      <div style={{ position: "absolute", left: L.v ? L.safe.left - 30 : A.x + A.w - 5 * 46, top: L.v ? 260 : 92, display: "flex", gap: 10, opacity: 1 - endP }}>
        {STEPS.map((s, i) => <div key={s.n} style={{ width: 36, height: 2, background: i <= stepIdx ? INK.t1 : INK.line }} />)}
      </div>

      {/* the app window under the camera */}
      <div style={{ position: "absolute", left: A.x, top: A.y, width: A.w, height: A.h, perspective: 2600, opacity: 1 - prog(f, 690, 24) }}>
        <Blur speed={camSpeed * 0.18 + endP * 8} style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translate(${cam.tx}px, ${cam.ty}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) scale(${cam.s})`, transformOrigin: "50% 50%" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: A.r, border: `1.5px solid ${INK.line}`, background: INK.bg2, overflow: "hidden", boxShadow: "0 60px 120px rgba(0,0,0,0.55)" }}>
            <AppChrome w={A.w} narrow={narrow} active={navTarget} navP={navP} clock={f >= C.monitor ? clock : 0} wallet={50_000 - 5_000 * (committedDone > 0.5 ? 1 : 0)} positions={committedDone > 0.5 ? 1 : 0} />
            {sMarkets.vis && <Blur speed={sMarkets.speed} style={sMarkets.style}><MarketsScreen f={f} w={A.w} narrow={narrow} filterAt={C.filter} hover={prog(f, C.hoverRow, 10) * (1 - prog(f, 118, 10))} createPress={press(f, 132)} /></Blur>}
            {sCreate.vis && <Blur speed={sCreate.speed} style={sCreate.style}><CreateScreen w={A.w} narrow={narrow} st={st} /></Blur>}
            {sCommit.vis && <Blur speed={sCommit.speed} style={sCommit.style}>
              <CommitScreen w={A.w} narrow={narrow} amount={typed("5000", f, C.amount, 6)} focus={f >= 462 && f < C.commitClick} press={press(f, C.commitClick)} done={committedDone}
                added={prog(f, C.committed, 34, EASE.quintOut)} />
            </Blur>}
            {sMonitor.vis && <Blur speed={sMonitor.speed} style={sMonitor.style}>
              <PositionsScreen w={A.w} narrow={narrow} clock={clock} chartP={prog(f, C.monitor + 30, 30)} />
            </Blur>}
            {cursorO > 0 && <>
              {DEMO_CLICKS.map((c) => <ClickRing key={c} f={f} at={c} x={track(CK, c)[0]} y={track(CK, c)[1]} />)}
              <Cursor x={cx} y={cy} press={clickP} opacity={cursorO} scale={L.v ? 1.2 : 1} />
            </>}
          </div>
        </Blur>
      </div>

      <PreviewTag x={L.v ? 60 : 40} y={L.v ? 246 : 1080 - 64} text={`${BRAND.previewLabel} · ${BRAND.demoLabel}`} size={L.v ? 20 : 15} opacity={prog(f, 6, 20) * (1 - endP)} anchor="right" />

      {/* the progress bar extends into the infrastructure axis */}
      {lineP > 0 && (
        <svg width={L.w} height={L.h} style={{ position: "absolute", inset: 0 }}>
          <line x1={L.w / 2 - mix(L.w * 0.3, L.w * 0.5, lineP)} x2={L.w / 2 + mix(L.w * 0.3, L.w * 0.5, lineP)} y1={mix(L.h / 2 + (L.v ? 120 : 40), axisY, lineP)} y2={mix(L.h / 2 + (L.v ? 120 : 40), axisY, lineP)} stroke={INK.accent} strokeWidth={mix(10, 1.5, lineP)} opacity={prog(f, 680, 12)} strokeLinecap="round" />
        </svg>
      )}
    </Layer>
  );
};
