/**
 * Reconstructed Reserve app for the product preview, rebuilt from the app's real components
 * (AppHeader, DemoBanner, MarketsTable, TokenIcon/PairIcon, StatusPill, DemoTag, create, market
 * detail and positions pages) at film scale. Same tokens, copy, demo data and number formats.
 *
 * Every element sits at a known coordinate (see `geo`) so the camera and cursor can target it.
 */
import React from "react";
import { FONT, INK, MONO } from "../config/brand";
import { COMMIT, KITE, MARKETS, NEW_CAMPAIGN, compactUsd, num, shareAfter, usd, type DemoMarket } from "../data/demo";
import { EASE, clamp, prog } from "../lib/anim";
import { Mark } from "./primitives";

export const abs = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h });

const sans = (s: number, c: string = INK.t1, w = 400): React.CSSProperties => ({ fontFamily: FONT, fontSize: s, color: c, fontWeight: w, letterSpacing: s > 28 ? "-0.035em" : "-0.01em", lineHeight: 1.15, whiteSpace: "nowrap" });
const mono = (s: number, c: string = INK.t1): React.CSSProperties => ({ fontFamily: MONO, fontSize: s, color: c, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em", lineHeight: 1.15, whiteSpace: "nowrap" });
const eyebrow = (s: number, c: string = INK.muted): React.CSSProperties => ({ fontFamily: MONO, fontSize: s, color: c, textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" });

/* ───────── shared pieces, as in the app ───────── */

const QUOTE_HUES: Record<string, number> = { SOL: 265, USDC: 215 };
export const TokenIcon: React.FC<{ sym: string; hue?: number; size: number; ring?: boolean }> = ({ sym, hue, size, ring }) => {
  const h = hue ?? QUOTE_HUES[sym] ?? 140;
  return (
    <div style={{ width: size, height: size, borderRadius: 99, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 500, fontSize: Math.round(size * 0.42), background: `hsl(${h} 14% 16%)`, color: `hsl(${h} 38% 78%)`, boxShadow: `inset 0 0 0 1px hsl(${h} 16% 26%)${ring ? `, 0 0 0 2px ${INK.bg}` : ""}` }}>{sym.slice(0, 1)}</div>
  );
};
export const PairIcon: React.FC<{ base: string; quote: string; hue?: number; size: number }> = ({ base, quote, hue, size }) => (
  <div style={{ position: "relative", width: Math.round(size * 1.7), height: size, flexShrink: 0 }}>
    <div style={{ position: "absolute", right: 0, top: 0 }}><TokenIcon sym={quote} size={size} /></div>
    <div style={{ position: "absolute", left: 0, top: 0, zIndex: 1 }}><TokenIcon sym={base} hue={hue} size={size} ring /></div>
  </div>
);
export const Pair: React.FC<{ base: string; quote: string; s: number }> = ({ base, quote, s }) => (
  <span style={sans(s, INK.t1, 500)}>{base}<span style={{ color: INK.muted, fontWeight: 400 }}> / {quote}</span></span>
);
export const StatusPill: React.FC<{ status: DemoMarket["status"]; s: number }> = ({ status, s }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.5, ...sans(s, status === "Active" ? INK.t1 : INK.muted) }}>
    <span style={{ width: s * 0.42, height: s * 0.42, borderRadius: 99, background: status === "Active" ? INK.accent : "transparent", border: status === "Upcoming" ? `1px solid ${INK.muted}` : "none" }} />{status}
  </div>
);
export const DemoTag: React.FC<{ s: number; children?: React.ReactNode }> = ({ s, children = "Demo data" }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.5, borderRadius: 5, border: "1px solid #3b3624", background: "#16150f", padding: `${s * 0.3}px ${s * 0.55}px`, ...eyebrow(s, INK.warn), letterSpacing: "0.06em" }}>
    <span style={{ width: s * 0.38, height: s * 0.38, borderRadius: 99, background: INK.warn }} />{children}
  </div>
);
export const Progress: React.FC<{ p: number; w: number; h?: number }> = ({ p, w, h = 4 }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: h, background: INK.line }}>
    <div style={{ position: "absolute", left: 0, top: 0, height: h, width: w * clamp(p), borderRadius: h, background: INK.accent }} />
  </div>
);
/** Primary buttons are light (#F5F5F3) with dark text, secondary are outlined: as on the site. */
export const Button: React.FC<{ x: number; y: number; w: number; h: number; label: string; doneLabel?: string; primary?: boolean; press?: number; done?: number; s: number; icon?: "plus" }> = ({ x, y, w, h, label, doneLabel, primary, press = 0, done = 0, s, icon }) => (
  <div style={{ ...abs(x, y, w, h), borderRadius: 7, background: primary ? (done > 0.5 ? INK.surface2 : INK.t1) : "transparent", border: primary && done <= 0.5 ? "none" : `1px solid ${done > 0.5 ? INK.accentDim : INK.line}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - press * 0.03})`, overflow: "hidden" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, ...sans(s, primary ? INK.bg : INK.t1, 500), opacity: 1 - done, transform: `translateY(${-done * 24}px)` }}>
      {icon === "plus" && <svg width={s * 0.8} height={s * 0.8} viewBox="0 0 16 16"><path d="M8 2 V14 M2 8 H14" stroke={INK.t1} strokeWidth={1.6} /></svg>}{label}
    </div>
    {done > 0 && (
      <div style={{ position: "absolute", display: "flex", alignItems: "center", gap: 10, ...sans(s, INK.t1, 500), opacity: done, transform: `translateY(${(1 - done) * 24}px)` }}>
        <svg width={s} height={s} viewBox="0 0 16 16"><path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke={INK.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={20} strokeDashoffset={20 * (1 - done)} /></svg>{doneLabel}
      </div>
    )}
  </div>
);
const Input: React.FC<{ x: number; y: number; w: number; h: number; s: number; prefix?: string; text: string; placeholder?: string; suffix?: React.ReactNode; focus?: boolean; big?: boolean }> = ({ x, y, w, h, s, prefix, text, placeholder = "", suffix, focus, big }) => (
  <div style={{ ...abs(x, y, w, h), borderRadius: 7, background: INK.bg, border: `1px solid ${focus ? INK.faint : INK.line}`, boxShadow: focus ? `0 0 0 3px rgba(126,229,176,0.10)` : undefined, display: "flex", alignItems: "center", padding: `0 ${s * 0.9}px`, gap: s * 0.5 }}>
    {prefix && <span style={mono(s, INK.faint)}>{prefix}</span>}
    <span style={mono(big ? s * 1.25 : s, text ? INK.t1 : INK.faint)}>{text || placeholder}</span>
    {focus && <span style={{ width: 2, height: s * 1.25, background: INK.t1, marginLeft: -s * 0.35 }} />}
    <span style={{ flex: 1 }} />
    {suffix}
  </div>
);
const Label: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; right?: React.ReactNode; w?: number }> = ({ x, y, s, children, right, w }) => (
  <div style={{ ...abs(x, y, w), display: "flex", justifyContent: "space-between" }}><span style={sans(s * 0.9, INK.t2)}>{children}</span>{right}</div>
);
const Seg: React.FC<{ x: number; y: number; w: number; h: number; s: number; items: string[]; active: number; p?: number }> = ({ x, y, w, h, s, items, active, p = 1 }) => {
  const iw = (w - 8) / items.length;
  return (
    <div style={{ ...abs(x, y, w, h), borderRadius: 7, border: `1px solid ${INK.line}` }}>
      {p > 0 && <div style={{ ...abs(4 + iw * active, 4, iw, h - 10), borderRadius: 5, background: INK.surface2, opacity: p }} />}
      {items.map((t, i) => <div key={t} style={{ ...abs(4 + iw * i, 0, iw, h - 2), display: "flex", alignItems: "center", justifyContent: "center", ...sans(s, i === active && p > 0.5 ? INK.t1 : INK.muted) }}>{t}</div>)}
    </div>
  );
};
const Row: React.FC<{ k: string; v: React.ReactNode; s: number; pad?: number; vColor?: string }> = ({ k, v, s, pad = 14, vColor = INK.t1 }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `${pad}px 0`, borderBottom: `1px solid ${INK.line}` }}>
    <span style={sans(s, INK.t2)}>{k}</span><span style={mono(s, vColor)}>{v}</span>
  </div>
);

/* ───────── geometry: every target the cursor or camera needs ───────── */

export function geo(w: number, narrow: boolean) {
  const k = narrow ? 1.42 : 1.26; // film px per CSS px
  const px = narrow ? 36 : 48; // page padding
  const top = narrow ? 120 : 114; // below header + banner
  if (narrow) {
    return {
      k, px, top, headerH: 64, bannerH: 56,
      markets: { activeTab: [px + 4 + 86 + 66, top + 152 + 28] as const, createBtn: [w - px - 140, top + 30] as const, rowsY: top + 236, rowH: 150, filterY: top + 152 },
      create: {
        select: { x: px, y: top + 160, w: w - px * 2, h: 64 }, pool: { y: top + 270 },
        target: { x: px, y: top + 384, w: (w - px * 2 - 20) / 2, h: 64 }, budget: { x: px + (w - px * 2 + 20) / 2, y: top + 384, w: (w - px * 2 - 20) / 2, h: 64 },
        dur: { x: px, y: top + 506, w: (w - px * 2 - 20) / 2, h: 62 }, minp: { x: px + (w - px * 2 + 20) / 2, y: top + 506 },
        card: { x: px, y: top + 610, w: w - px * 2, h: 470 }, submit: { x: px + 28, y: top + 610 + 384, w: w - px * 2 - 56, h: 62 },
      },
      commit: { panel: { x: px, y: top + 520, w: w - px * 2, h: 560 }, input: { x: px + 28, y: top + 520 + 130, w: w - px * 2 - 56, h: 70 }, btn: { x: px + 28, y: top + 520 + 456, w: w - px * 2 - 56, h: 64 } },
      monitor: { card: { x: px, y: top + 200 }, bar: { x: px, y: top + 700, w: w - px * 2 } },
    };
  }
  return {
    k, px, top, headerH: 64, bannerH: 50,
    markets: { activeTab: [px + 4 + 74 + 54, top + 176 + 26] as const, createBtn: [w - px - 116, top + 72] as const, rowsY: top + 290, rowH: 72, filterY: top + 176 },
    create: {
      select: { x: 300, y: top + 160, w: 680, h: 56 }, pool: { y: top + 254 },
      target: { x: 300, y: top + 380, w: 330, h: 56 }, budget: { x: 650, y: top + 380, w: 330, h: 56 },
      dur: { x: 300, y: top + 520, w: 330, h: 54 }, minp: { x: 650, y: top + 520 },
      card: { x: 1030, y: top + 120, w: w - 1030 - px, h: 560 }, submit: { x: 1030 + 26, y: top + 120 + 480, w: w - 1030 - px - 52, h: 56 },
    },
    commit: { panel: { x: 1000, y: top + 150, w: w - 1000 - px, h: 520 }, input: { x: 1000 + 26, y: top + 150 + 120, w: w - 1000 - px - 52, h: 62 }, btn: { x: 1000 + 26, y: top + 150 + 400, w: w - 1000 - px - 52, h: 58 } },
    monitor: { card: { x: px, y: top + 210 }, bar: { x: px, y: top + 520, w: w - px * 2 } },
  };
}
export type Geo = ReturnType<typeof geo>;
export const centre = (r: { x: number; y: number; w: number; h: number }) => [r.x + r.w / 2, r.y + r.h / 2] as const;

/* ───────── app chrome: AppHeader + DemoBanner ───────── */

export const AppChrome: React.FC<{ w: number; narrow: boolean; active: number; navP: number; clock: number; wallet: number; positions: number }> = ({ w, narrow, active, navP, clock, wallet, positions }) => {
  const G = geo(w, narrow);
  const s = narrow ? 19 : 17;
  const tabs = ["Markets", "Create Campaign", "My Positions", "Portfolio"];
  const tabW = narrow ? [110, 0, 0, 0] : [104, 172, 150, 110];
  const x0 = narrow ? 0 : 190;
  const tabX = (i: number) => x0 + tabW.slice(0, i).reduce((a, b) => a + b, 0);
  const ulX = tabX(Math.floor(navP)) + (tabX(Math.ceil(navP)) - tabX(Math.floor(navP))) * (navP % 1);
  const ulW = tabW[Math.floor(navP)] + (tabW[Math.ceil(navP)] - tabW[Math.floor(navP)]) * (navP % 1);
  return (
    <>
      <div style={{ ...abs(0, 0, w, G.headerH), borderBottom: `1px solid ${INK.line}` }}>
        <div style={{ ...abs(G.px - 8, 19), display: "flex", alignItems: "center", gap: 11 }}>
          <Mark size={26} /><span style={{ ...sans(20, INK.t1, 500), letterSpacing: "-0.03em" }}>reserve</span>
        </div>
        {!narrow && tabs.map((t, i) => (
          <div key={t} style={{ ...abs(tabX(i), 0, tabW[i], G.headerH), display: "flex", alignItems: "center", justifyContent: "center", gap: 6, ...sans(s, i === active ? INK.t1 : INK.muted) }}>
            {t}{i === 2 && positions > 0 && <span style={mono(13, INK.accent)}>{positions}</span>}
          </div>
        ))}
        {!narrow && <div style={{ ...abs(ulX + 14, G.headerH - 1, ulW - 28, 1.5), background: INK.t1 }} />}
        <div style={{ ...abs(w - G.px - (narrow ? 300 : 280), 12, narrow ? 300 : 280, 40), borderRadius: 7, border: `1px solid ${INK.line}`, display: "flex", alignItems: "center", gap: 10, padding: "0 14px" }}>
          <span style={{ width: 8, height: 8, borderRadius: 9, background: INK.accent }} />
          <span style={mono(narrow ? 19 : 17)}>{usd(wallet)}</span><span style={mono(narrow ? 15 : 14, INK.muted)}>demo·wallet</span>
          <span style={{ flex: 1 }} /><svg width={12} height={12} viewBox="0 0 16 16"><path d="M3 6 L8 11 L13 6" stroke={INK.muted} strokeWidth={1.6} fill="none" /></svg>
        </div>
      </div>
      <div style={{ ...abs(0, G.headerH, w, G.bannerH), borderBottom: "1px solid #2a2718", background: "#11100b", display: "flex", alignItems: "center", padding: `0 ${G.px}px`, gap: 14 }}>
        <span style={eyebrow(narrow ? 15 : 13, INK.warn)}>Demonstration mode</span>
        <span style={{ ...sans(narrow ? 16 : 15, "#cfc5a5"), overflow: "hidden", textOverflow: "ellipsis" }}>{narrow ? "Simulated. Nothing is submitted to Solana." : "Markets, balances and transactions are simulated in your browser. Nothing is submitted to Solana."}</span>
        <span style={{ flex: 1 }} />
        <span style={mono(narrow ? 15 : 14, "#a79d7f")}>Demo clock <span style={{ color: INK.warn }}>+{clock}d</span></span>
      </div>
    </>
  );
};

/* ───────── 1. Markets ───────── */

export const MarketsScreen: React.FC<{ f: number; w: number; narrow: boolean; filterAt: number; hover: number; createPress: number }> = ({ f, w, narrow, filterAt, hover, createPress }) => {
  const G = geo(w, narrow);
  const M = G.markets;
  const s = narrow ? 19 : 17;
  const filtered = prog(f, filterAt, 22, EASE.inOut);
  const fIdx = filtered > 0.5 ? 1 : 0;
  const tabs: [string, number][] = [["All", 10], ["Active", 5], ["Upcoming", 3], ["Completed", 2]];
  const rowIn = (i: number) => prog(f, 6 + i * 4, 28, EASE.expoOut);
  const X = G.px;
  return (
    <>
      <div style={{ ...abs(X, G.top + 24), ...sans(narrow ? 50 : 50, INK.t1, 500), letterSpacing: "-0.045em" }}>Markets</div>
      {!narrow && <div style={{ ...abs(X, G.top + 94), ...sans(s, INK.muted) }}>Liquidity campaigns open for commitments. Select a market to review its terms and commit.</div>}
      {narrow && <div style={{ ...abs(X, G.top + 96) }}><DemoTag s={14} /></div>}
      <Button x={M.createBtn[0] - (narrow ? 140 : 116)} y={M.createBtn[1] - 25} w={narrow ? 280 : 232} h={50} label="Create campaign" icon="plus" s={s} press={createPress} />
      {/* toolbar */}
      <div style={{ ...abs(X, M.filterY), display: "flex", border: `1px solid ${INK.line}`, borderRadius: 8, padding: 4, gap: 2 }}>
        {tabs.map(([t, n], i) => (
          <div key={t} style={{ padding: narrow ? "10px 14px" : "9px 14px", borderRadius: 6, display: "flex", gap: 8, alignItems: "baseline", background: i === fIdx ? INK.surface2 : "transparent", ...sans(s, i === fIdx ? INK.t1 : INK.muted) }}>
            {t}<span style={mono(s * 0.75, i === fIdx ? INK.accent : INK.faint)}>{n}</span>
          </div>
        ))}
      </div>
      {!narrow && (
        <div style={{ ...abs(w - X - 380, M.filterY, 380, 54), border: `1px solid ${INK.line}`, borderRadius: 8, display: "flex", alignItems: "center", gap: 12, padding: "0 16px", ...sans(s, INK.faint) }}>
          <svg width={16} height={16} viewBox="0 0 16 16"><circle cx={7} cy={7} r={5} stroke={INK.muted} fill="none" strokeWidth={1.5} /><path d="M11 11 L14 14" stroke={INK.muted} strokeWidth={1.5} /></svg>
          Search token, pair, pool
        </div>
      )}
      {!narrow && (
        <>
          <div style={{ ...abs(X, M.rowsY - 44, w - X * 2) }}>
            {[["Market", 0], ["Liquidity committed", 390], ["Target liquidity", 710], ["Reward budget", 880], ["Duration", 1060], ["Status", 1160]].map(([t, x]) => <span key={t as string} style={{ ...abs(x as number, 0), ...sans(15.5, INK.muted) }}>{t}</span>)}
          </div>
          <div style={{ ...abs(X, M.rowsY - 10, w - X * 2, 1), background: INK.line }} />
        </>
      )}
      {(() => {
        let y = M.rowsY;
        return MARKETS.map((m, i) => {
          const gone = m.status !== "Active" ? filtered : 0;
          const top = y; y += M.rowH * (1 - gone);
          const p = rowIn(i);
          const hv = i === 2 ? hover : 0;
          const pct = m.committed / m.target;
          const o = p * (1 - gone);
          if (o <= 0.001) return null;
          if (narrow) {
            return (
              <div key={m.base} style={{ ...abs(X, top, w - X * 2, M.rowH - 14), opacity: o, transform: `translateY(${(1 - p) * 30}px)`, borderRadius: 12, border: `1px solid ${hv > 0.5 ? INK.faint : INK.line}`, background: hv > 0 ? INK.surface : INK.bg2 }}>
                <div style={{ ...abs(22, 22), display: "flex", gap: 14, alignItems: "center" }}><PairIcon base={m.base} quote={m.quote} hue={m.hue} size={36} /><Pair base={m.base} quote={m.quote} s={24} /></div>
                <div style={abs(w - X * 2 - 160, 30)}><StatusPill status={m.status} s={18} /></div>
                <div style={{ ...abs(22, 80), ...mono(21) }}>{compactUsd(m.committed)}<span style={{ color: INK.muted, fontSize: 17 }}> of {compactUsd(m.target)} · {m.days}d</span></div>
                <div style={abs(22, 116)}><Progress p={pct * p} w={w - X * 2 - 44} h={4} /></div>
              </div>
            );
          }
          return (
            <div key={m.base} style={{ ...abs(X - 14, top, w - X * 2 + 28, M.rowH), opacity: o, transform: `translateY(${(1 - p) * 26}px)`, background: hv > 0 ? `rgba(21,24,21,${hv})` : "transparent", borderRadius: 8, borderBottom: `1px solid ${INK.line2}` }}>
              <div style={{ ...abs(14, 14), display: "flex", gap: 14, alignItems: "center" }}>
                <PairIcon base={m.base} quote={m.quote} hue={m.hue} size={32} />
                <div><Pair base={m.base} quote={m.quote} s={20} /><div style={{ ...mono(14, INK.faint), marginTop: 5 }}>{m.pool} · {m.fee}</div></div>
              </div>
              <div style={abs(14 + 390, 14, 260)}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span style={mono(19)}>{compactUsd(m.committed)}</span><span style={mono(14, INK.muted)}>{Math.round(pct * 100)}%</span></div>
                <div style={{ marginTop: 12 }}><Progress p={pct * p} w={260} h={4} /></div>
              </div>
              <div style={{ ...abs(14 + 710, 24), ...mono(19) }}>{compactUsd(m.target)}</div>
              <div style={abs(14 + 880, 14)}><div style={mono(19)}>{compactUsd(m.reward)}</div><div style={{ ...mono(14, INK.faint), marginTop: 5 }}>in {m.rewardToken}</div></div>
              <div style={{ ...abs(14 + 1060, 24), ...mono(19) }}>{m.days}d</div>
              <div style={abs(14 + 1160, 24)}><StatusPill status={m.status} s={18} /></div>
              <div style={{ ...abs(w - X * 2 - 40 + hv * 4, 24), ...sans(18, hv > 0.5 ? INK.t1 : INK.muted) }}>View ›</div>
            </div>
          );
        });
      })()}
    </>
  );
};

/* ───────── 2–3. Create a campaign ───────── */

export interface CreateState {
  dropdown: number; picked: number; hoverPick: number;
  target: string; budget: string; durP: number;
  focus: "select" | "target" | "budget" | "none";
  submitPress: number; done: number;
}

export const CreateScreen: React.FC<{ w: number; narrow: boolean; st: CreateState }> = ({ w, narrow, st }) => {
  const G = geo(w, narrow);
  const Cg = G.create;
  const s = narrow ? 19 : 17;
  const X = G.px;
  const picked = st.picked > 0.5;
  const tgt = Number(st.target.replace(/,/g, "")) || 0;
  const bud = Number(st.budget.replace(/,/g, "")) || 0;
  const durs = ["14d", "30d", "60d", "90d"];
  const sec = (n: string, t: string, y: number) => narrow ? null : (
    <>
      <div style={{ ...abs(X, y - 26, 932, 1), background: INK.line }} />
      <div style={{ ...abs(X, y), display: "flex", gap: 12, alignItems: "baseline" }}><span style={mono(15, INK.accent)}>{n}</span><span style={sans(s + 1)}>{t}</span></div>
    </>
  );
  const pairs = [["KITE", "USDC", 160], ["VALE", "USDC", 95], ["AURA", "SOL", 38], ["NOVA", "USDC", 12]] as const;
  const card = Cg.card;
  return (
    <>
      <div style={{ ...abs(X, G.top + 24), ...sans(50, INK.t1, 500), letterSpacing: "-0.045em" }}>Create a campaign</div>
      {!narrow && <div style={{ ...abs(X, G.top + 94), ...sans(s, INK.muted) }}>Define the liquidity you need, fund a reward budget and set commitment terms.</div>}
      {!narrow && <div style={abs(w - X - 150, G.top + 92)}><DemoTag s={14}>Demo mode</DemoTag></div>}
      {sec("01", "Token and pool", Cg.select.y - 26)}
      {sec("02", "Liquidity and rewards", Cg.target.y - 26)}
      {sec("03", "Schedule and terms", Cg.dur.y - 26)}

      <Label x={Cg.select.x} y={Cg.select.y - 30} s={s}>Token pair</Label>
      <div style={{ ...abs(Cg.select.x, Cg.select.y, Cg.select.w, Cg.select.h), borderRadius: 7, background: INK.bg, border: `1px solid ${st.focus === "select" ? INK.faint : INK.line}`, display: "flex", alignItems: "center", gap: 12, padding: "0 16px" }}>
        {picked ? <><PairIcon base="VALE" quote="USDC" hue={NEW_CAMPAIGN.hue} size={28} /><Pair base="VALE" quote="USDC" s={s + 1} /><span style={{ ...mono(14, INK.faint), marginLeft: 8 }}>Vale (demo)</span></> : <span style={mono(s, INK.faint)}>Select token and quote asset</span>}
        <span style={{ flex: 1 }} /><svg width={13} height={13} viewBox="0 0 16 16" style={{ transform: `rotate(${st.dropdown * 180}deg)` }}><path d="M3 6 L8 11 L13 6" stroke={INK.muted} strokeWidth={1.6} fill="none" /></svg>
      </div>
      <Label x={Cg.select.x} y={Cg.pool.y - 30} s={s}>Eligible pool type</Label>
      <Seg x={Cg.select.x} y={Cg.pool.y} w={Cg.select.w} h={52} s={s * 0.95} items={narrow ? ["Concentrated", "Constant", "Dynamic"] : ["Concentrated liquidity", "Constant product", "Dynamic liquidity"]} active={0} />

      <Label x={Cg.target.x} y={Cg.target.y - 30} s={s}>Target liquidity</Label>
      <Input x={Cg.target.x} y={Cg.target.y} w={Cg.target.w} h={Cg.target.h} s={s} prefix="$" text={st.target} placeholder="0" focus={st.focus === "target"} />
      <Label x={Cg.budget.x} y={Cg.budget.y - 30} s={s}>Reward budget</Label>
      <Input x={Cg.budget.x} y={Cg.budget.y} w={Cg.budget.w} h={Cg.budget.h} s={s} prefix="$" text={st.budget} placeholder="0" focus={st.focus === "budget"} />
      {!narrow && <div style={{ ...abs(Cg.target.x, Cg.target.y + Cg.target.h + 12), ...sans(14.5, INK.faint) }}>USD value of liquidity you want committed.</div>}
      {!narrow && <div style={{ ...abs(Cg.budget.x, Cg.budget.y + Cg.budget.h + 12), ...sans(14.5, INK.faint) }}>Funded up front and released across the campaign.</div>}

      <Label x={Cg.dur.x} y={Cg.dur.y - 30} s={s}>Duration</Label>
      <Seg x={Cg.dur.x} y={Cg.dur.y} w={Cg.dur.w} h={Cg.dur.h} s={s * 0.95} items={durs} active={2} p={st.durP} />
      <Label x={Cg.minp.x} y={Cg.minp.y - 30} s={s}>Minimum commitment period</Label>
      <Input x={Cg.minp.x} y={Cg.minp.y} w={Cg.dur.w} h={Cg.dur.h} s={s} text="14" suffix={<span style={sans(s * 0.9, INK.faint)}>days</span>} />

      {st.dropdown > 0 && (
        <div style={{ ...abs(Cg.select.x, Cg.select.y + Cg.select.h + 8, Cg.select.w, 4 * 54 + 12), borderRadius: 10, border: `1px solid ${INK.line}`, background: INK.surface, padding: 6, opacity: st.dropdown, transform: `translateY(${(1 - st.dropdown) * -10}px)`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)", zIndex: 5 }}>
          {pairs.map(([b, q, h], i) => (
            <div key={b} style={{ height: 54, borderRadius: 6, display: "flex", alignItems: "center", gap: 12, padding: "0 12px", background: i === 1 ? `rgba(245,245,243,${0.05 * st.hoverPick})` : "transparent" }}>
              <PairIcon base={b} quote={q} hue={h} size={26} /><Pair base={b} quote={q} s={s} /><span style={{ flex: 1 }} /><span style={mono(13, INK.faint)}>{b === "VALE" ? "New" : "Existing campaign"}</span>
            </div>
          ))}
        </div>
      )}

      {/* summary card, as in the app */}
      <div style={{ ...abs(card.x, card.y, card.w, card.h), borderRadius: 14, border: `1px solid ${INK.line}`, background: INK.bg2, overflow: "hidden" }}>
        <div style={{ ...abs(0, 0, card.w, 64), borderBottom: `1px solid ${INK.line}`, display: "flex", alignItems: "center", gap: 12, padding: "0 26px" }}>
          {picked ? <PairIcon base="VALE" quote="USDC" hue={NEW_CAMPAIGN.hue} size={28} /> : <PairIcon base="?" quote="USDC" hue={140} size={28} />}
          <Pair base={picked ? "VALE" : "TOKEN"} quote="USDC" s={s + 2} />
          <span style={{ flex: 1 }} />
          {st.done > 0.5 && <StatusPill status="Active" s={16} />}
        </div>
        <div style={abs(26, 80, card.w - 52)}>
          <Row k="Starts" v={NEW_CAMPAIGN.starts} s={s * 0.95} pad={narrow ? 10 : 13} />
          <Row k="Expires" v={st.durP > 0.5 ? NEW_CAMPAIGN.expires : "—"} vColor={st.durP > 0.5 ? INK.t1 : INK.faint} s={s * 0.95} pad={narrow ? 10 : 13} />
          <Row k="Target liquidity" v={tgt ? usd(tgt) : "—"} vColor={tgt ? INK.t1 : INK.faint} s={s * 0.95} pad={narrow ? 10 : 13} />
          <Row k="Released per day" v={bud && st.durP > 0.5 ? usd(bud / 60, true) : "—"} vColor={bud && st.durP > 0.5 ? INK.t1 : INK.faint} s={s * 0.95} pad={narrow ? 10 : 13} />
          {!narrow && <Row k="Rewards paid in" v="USDC" s={s * 0.95} pad={13} />}
          {!narrow && <Row k="Protocol fee" v="To be determined" s={s * 0.95} pad={13} vColor={INK.muted} />}
        </div>
        <div style={{ ...abs(26, Cg.submit.y - card.y - (narrow ? 70 : 76), card.w - 52, narrow ? 54 : 60), borderRadius: 10, border: `1px solid ${INK.line}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px" }}>
          <span style={sans(s * 0.95, INK.t2)}>Funding required now</span><span style={mono(s, bud ? INK.t1 : INK.faint)}>{bud ? usd(bud) : "$0"}</span>
        </div>
      </div>
      <Button x={Cg.submit.x} y={Cg.submit.y} w={Cg.submit.w} h={Cg.submit.h} label="Review and fund" doneLabel="Campaign funded · demo" primary press={st.submitPress} done={st.done} s={s + 1} />
    </>
  );
};

/* ───────── 4. Commit liquidity (KITE / USDC market page) ───────── */

export const CommitScreen: React.FC<{ w: number; narrow: boolean; amount: string; focus: boolean; press: number; done: number; added: number }> = ({ w, narrow, amount, focus, press, done, added }) => {
  const G = geo(w, narrow);
  const Cm = G.commit;
  const s = narrow ? 19 : 17;
  const X = G.px;
  const committed = KITE.committed + COMMIT.amount * added;
  const pct = committed / KITE.target;
  const amt = Number(amount.replace(/,/g, "")) || 0;
  const leftW = narrow ? w - X * 2 : 900;
  const P = Cm.panel;
  return (
    <>
      <div style={{ ...abs(X, G.top + 22), ...sans(s, INK.muted) }}>← Markets</div>
      <div style={{ ...abs(X, G.top + 62), display: "flex", gap: 16, alignItems: "center" }}>
        <PairIcon base="KITE" quote="USDC" hue={KITE.hue} size={narrow ? 48 : 46} />
        <div>
          <div style={{ ...sans(narrow ? 46 : 46, INK.t1, 500), letterSpacing: "-0.04em" }}>KITE<span style={{ color: INK.muted, fontWeight: 400 }}> / USDC</span></div>
          <div style={{ ...mono(narrow ? 15 : 15, INK.faint), marginTop: 6 }}>{narrow ? "Concentrated · 0.25% fee" : "Concentrated liquidity · 0.25% fee · Kite (demo)"}</div>
        </div>
      </div>
      <div style={{ ...abs(w - X - (narrow ? 280 : 260), G.top + 82), display: "flex", gap: 16, alignItems: "center" }}><DemoTag s={14} /><StatusPill status="Active" s={s} /></div>
      <div style={{ ...abs(X, G.top + 150, w - X * 2, 1), background: INK.line }} />

      <div style={abs(X, G.top + 182, leftW)}>
        <div style={sans(s, INK.t2)}>Liquidity committed</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 10 }}>
          <span style={{ ...mono(narrow ? 64 : 70), letterSpacing: "-0.03em" }}>{usd(committed)}</span>
          <span style={mono(s, INK.muted)}>{(pct * 100).toFixed(1)}% of {usd(KITE.target)}</span>
        </div>
        <div style={{ marginTop: 22 }}><Progress p={pct} w={leftW} h={6} /></div>
      </div>
      {!narrow && (
        <div style={abs(X, G.top + 350, leftW)}>
          <div style={{ ...eyebrow(14), marginBottom: 12 }}>Campaign terms</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 44, borderTop: `1px solid ${INK.line}` }}>
            <Row k="Target liquidity" v={usd(KITE.target)} s={s} />
            <Row k="Remaining capacity" v={usd(KITE.target - committed)} s={s} />
            <Row k="Reward budget" v={`${usd(KITE.reward)} · USDC`} s={s} />
            <Row k="Released per day" v={usd(COMMIT.perDay, true)} s={s} />
            <Row k="Campaign duration" v={`${KITE.days} days`} s={s} />
            <Row k="Minimum commitment period" v={`${COMMIT.lockDays} days`} s={s} />
          </div>
        </div>
      )}

      <div style={{ ...abs(P.x, P.y, P.w, P.h), borderRadius: 14, border: `1px solid ${INK.line}`, background: INK.bg2, overflow: "hidden" }}>
        <div style={{ ...abs(0, 0, P.w, 66), borderBottom: `1px solid ${INK.line}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px" }}>
          <span style={sans(s + 3, INK.t1, 500)}>Commit liquidity</span><span style={eyebrow(13)}>USD value</span>
        </div>
        <div style={{ ...abs(26, Cm.input.y - P.y - 34, Cm.input.w), display: "flex", justifyContent: "space-between" }}>
          <span style={sans(s * 0.95, INK.t2)}>Amount</span><span style={mono(s * 0.85, INK.muted)}>Balance {usd(50_000 - COMMIT.amount * added)}</span>
        </div>
      </div>
      <Input x={Cm.input.x} y={Cm.input.y} w={Cm.input.w} h={Cm.input.h} s={s + 2} prefix="$" text={amount} focus={focus} big
        suffix={<span style={{ ...eyebrow(12, INK.muted), border: `1px solid ${INK.line}`, borderRadius: 5, padding: "6px 8px" }}>Max</span>} />
      <div style={{ ...abs(Cm.input.x, Cm.input.y + Cm.input.h + 12), ...sans(14.5, INK.faint) }}>Minimum $500 · {usd(KITE.target - committed)} capacity left</div>
      <div style={abs(Cm.input.x, Cm.input.y + Cm.input.h + 44, Cm.input.w)}>
        <div style={{ borderTop: `1px solid ${INK.line}` }} />
        <Row k="Share of campaign" v={amt ? `${(shareAfter * 100).toFixed(2)}%` : "—"} vColor={amt ? INK.t1 : INK.faint} s={s} pad={narrow ? 12 : 13} />
        <Row k="Withdrawable from" v={COMMIT.unlocks} s={s} pad={narrow ? 12 : 13} />
        <Row k="Incentives" v="Pro rata · USDC" s={s} pad={narrow ? 12 : 13} />
      </div>
      <Button x={Cm.btn.x} y={Cm.btn.y} w={Cm.btn.w} h={Cm.btn.h} label="Review commitment" doneLabel="Commitment confirmed · demo" primary press={press} done={done} s={s + 1} />
    </>
  );
};

/* ───────── 5. My positions ───────── */

export const PositionsScreen: React.FC<{ w: number; narrow: boolean; clock: number; chartP: number }> = ({ w, narrow, clock, chartP }) => {
  const G = geo(w, narrow);
  const Mo = G.monitor;
  const s = narrow ? 19 : 17;
  const X = G.px;
  const claimable = COMMIT.perDay * shareAfter * clock;
  const remainingH = Math.max(0, (14 - clock) * 24 - 1);
  const rem = `${Math.floor(remainingH / 24)}d ${Math.round(remainingH % 24)}h`;
  const campaignPct = (KITE.committed + COMMIT.amount) / KITE.target + 0.0105 * clock; // other demo providers join as the clock runs
  const cw = w - X * 2;
  const cols = narrow
    ? [["Committed", usd(COMMIT.amount), `${(shareAfter * 100).toFixed(2)}% of campaign`], ["Claimable", usd(claimable, true), "accrues pro rata"], ["Unlocks", COMMIT.unlocks, `in ${rem}`]]
    : [["Committed", usd(COMMIT.amount), `${(shareAfter * 100).toFixed(2)}% of campaign`], ["Claimable", usd(claimable, true), `${usd(0, true)} claimed`], ["Unlocks", COMMIT.unlocks, `in ${rem}`]];
  return (
    <>
      <div style={{ ...abs(X, G.top + 24), ...sans(50, INK.t1, 500), letterSpacing: "-0.045em" }}>My positions</div>
      {!narrow && <div style={{ ...abs(X, G.top + 94), ...sans(s, INK.muted) }}>Commitments you hold and campaigns you created. Incentives accrue pro rata while a campaign is active.</div>}
      <div style={{ ...abs(X, G.top + (narrow ? 104 : 140), cw, 46), borderBottom: `1px solid ${INK.line}`, display: "flex", gap: 34 }}>
        {[["Commitments", 1], ["My campaigns", 1]].map(([t, n], i) => (
          <div key={t as string} style={{ position: "relative", ...sans(s + 1, i ? INK.muted : INK.t1), display: "flex", gap: 8, alignItems: "baseline" }}>
            {t}<span style={mono(13, i ? INK.faint : INK.accent)}>{n}</span>
            {i === 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: -21, height: 1.5, background: INK.t1 }} />}
          </div>
        ))}
      </div>
      <div style={{ ...abs(Mo.card.x, Mo.card.y, cw, narrow ? 400 : 140), borderRadius: 14, border: `1px solid ${INK.line}`, background: INK.bg2 }}>
        <div style={{ ...abs(28, narrow ? 26 : 38), display: "flex", gap: 14, alignItems: "center" }}>
          <PairIcon base="KITE" quote="USDC" hue={KITE.hue} size={36} />
          <div><Pair base="KITE" quote="USDC" s={s + 3} /><div style={{ marginTop: 8 }}><StatusPill status="Active" s={s * 0.95} /></div></div>
        </div>
        {cols.map(([k, v, sub], i) => {
          const x = narrow ? 28 + (i % 2) * ((cw - 56) / 2) : 440 + i * 300;
          const y = narrow ? 120 + Math.floor(i / 2) * 120 : 32;
          return (
            <div key={k} style={abs(x, y)}>
              <div style={sans(s * 0.92, INK.t2)}>{k}</div>
              <div style={{ ...mono(28, k === "Claimable" ? INK.accent : INK.t1), marginTop: 8 }}>{v}</div>
              <div style={{ ...mono(14.5, INK.faint), marginTop: 8 }}>{sub}</div>
            </div>
          );
        })}
        {!narrow && <div style={{ ...abs(cw - 230, 46), display: "flex", gap: 12 }}>
          {["Claim", "Withdraw"].map((t, i) => <div key={t} style={{ padding: "11px 18px", borderRadius: 7, border: `1px solid ${INK.line}`, ...sans(s, i === 0 && claimable > 0 ? INK.t1 : INK.faint) }}>{t}</div>)}
        </div>}
      </div>
      {/* campaign progress, as the demo clock runs */}
      <div style={abs(Mo.bar.x, Mo.bar.y, Mo.bar.w)}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
          <span style={eyebrow(narrow ? 15 : 14)}>KITE / USDC · campaign progress</span>
          <span style={mono(narrow ? 26 : 26)}>{(campaignPct * 100).toFixed(1)}%<span style={{ color: INK.muted }}> of {usd(KITE.target)}</span></span>
        </div>
        <Progress p={campaignPct} w={Mo.bar.w} h={10} />
        <div style={{ position: "relative", height: 34, marginTop: 12 }}>
          {Array.from({ length: 9 }).map((_, d) => {
            const x = (Mo.bar.w * d) / 8;
            return <div key={d} style={{ position: "absolute", left: x - (d === 8 ? 60 : d === 0 ? 0 : 30), ...mono(13, d <= clock ? INK.muted : INK.faint) }}>{d === 0 ? "today" : `+${d}d`}</div>;
          })}
        </div>
        <div style={{ ...mono(14, INK.faint), marginTop: narrow ? 30 : 18, opacity: chartP }}>Demo clock advanced in the preview. Values are simulated.</div>
      </div>
    </>
  );
};
