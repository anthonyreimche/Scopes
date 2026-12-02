// Canvas text sizing. ctx.font cannot resolve var(), so the scale core's
// small-text token sets (10px, 12px under Larger text) is read off the
// document element as a ratio and applied to every size the scopes draw.
// Cores before 3.2.9 have no token, so their Larger text class stands in at
// the same 12px over 10px.

const SMALL_TEXT_TOKEN = "--sl-text-xs";
const SMALL_TEXT_BASE_PX = 10;
const LARGER_TEXT_CLASS = "sl-larger-text";
const LARGER_TEXT_SCALE = 12 / SMALL_TEXT_BASE_PX;

/** The small-text token's value over its 10px default; 1 when absent or unreadable. */
export function parseTextScale(value: string): number {
  const px = Number.parseFloat(value);
  return Number.isFinite(px) && px > 0 ? px / SMALL_TEXT_BASE_PX : 1;
}

export function textScale(): number {
  const root = document.documentElement;
  const token = getComputedStyle(root).getPropertyValue(SMALL_TEXT_TOKEN);
  if (token.trim() !== "") return parseTextScale(token);
  return root.classList.contains(LARGER_TEXT_CLASS) ? LARGER_TEXT_SCALE : 1;
}

export const READOUT_PX = 10;
const READOUT_BAND_PX = 16;

/** The strip under a plot that holds the hover readout, so the text never sits on the trace or the graticule. */
export function readoutBand(scale: number): number {
  return Math.ceil(READOUT_BAND_PX * scale);
}

export function fontPx(basePx: number, scale: number): number {
  return Math.round(basePx * scale);
}
