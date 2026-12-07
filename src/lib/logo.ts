/**
 * Area-based logo sizing: every logo gets roughly the same ink area, so a narrow
 * stacked mark (Truppi, Spall's, Urban Foods) carries the same visual weight as a
 * long wordmark (BioBarra, Oh!MySnacks). Width = sqrt(area × aspect ratio), then
 * capped by the slot's max width and height while keeping the ratio.
 */
export function logoBox(width: number, height: number, opts: { area: number; maxWidth: number; maxHeight: number }) {
  const ratio = width > 0 && height > 0 ? width / height : 1;
  let w = Math.sqrt(opts.area * ratio);
  let h = w / ratio;
  if (w > opts.maxWidth) {
    w = opts.maxWidth;
    h = w / ratio;
  }
  if (h > opts.maxHeight) {
    h = opts.maxHeight;
    w = h * ratio;
  }
  return { width: Math.round(w), height: Math.round(h) };
}

/** scrolling brand rows (220×124 tiles) */
export const ROW_LOGO = { area: 7000, maxWidth: 160, maxHeight: 76 };
/** brands grid cards (logo slot about 80px tall) */
export const GRID_LOGO = { area: 7400, maxWidth: 190, maxHeight: 76 };
