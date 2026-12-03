import { createContext, useContext } from "react";

/**
 * Landscape (16:9) is the master composition, designed at 1920×1080 and rendered at 2× for the
 * 3840×2160 master. Vertical (9:16) reuses the scenes but every scene reads this to recompose.
 */
export interface Layout {
  w: number; h: number;
  v: boolean; // vertical
  /** content stays inside these margins (vertical keeps clear of TikTok / Reels UI) */
  safe: { top: number; bottom: number; left: number; right: number };
}
export const LANDSCAPE: Layout = { w: 1920, h: 1080, v: false, safe: { top: 96, bottom: 96, left: 144, right: 144 } };
export const VERTICAL: Layout = { w: 1080, h: 1920, v: true, safe: { top: 250, bottom: 420, left: 90, right: 120 } };

export const LayoutContext = createContext<Layout>(LANDSCAPE);
export const useLayout = () => useContext(LayoutContext);
