import type { Layout } from "./layout";

/** Where the collapsed point of scene 03 sits; the reveal's mark is born there. */
export const pointPlacement = (L: Layout) => ({ x: L.w / 2, y: L.v ? L.h / 2 - 60 : L.h / 2 - 50 });

/** The app window in the product preview. The reveal's logo frame expands to exactly this rect. */
export const appRect = (L: Layout) =>
  L.v ? { x: 60, y: 330, w: 960, h: 1220, r: 22 } : { x: 210, y: 150, w: 1500, h: 840, r: 20 };

/** The reveal lockup: mark size and wordmark size share the site's ratio (22px mark : 17px type, 10px gap). */
export const lockup = (L: Layout) => {
  const mark = L.v ? 170 : 200;
  const word = mark * (17 / 22);
  const gap = mark * (10 / 22);
  const wordW = word * 3.28; // measured width of "reserve" in Geist 500 at −0.03em
  return { mark, word, gap, wordW, total: mark + gap + wordW };
};
