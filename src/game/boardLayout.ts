export interface BoardLayoutInput {
  cols: number;
  rows: number;
  containerWidth: number;
  /** Optional bounded viewport height (pass null on auto-height mobile stacks to avoid shrink loops). */
  containerHeight?: number | null;
}

export const DEFAULT_CONTAINER_WIDTH = 560;
export const STANDARD_TILE_SIZE = 64;
export const MIN_TILE_SIZE = 34;

/**
 * Computes a consistent, responsive tile size in pixels for any puzzle grid.
 * Keeps standard levels (e.g. 6x3 Level 1, 5x5 Level 2, 7x5 Level 3) at a uniform
 * generous size, while smoothly fitting wide (13x3) or tall (7x8, 9x7) levels
 * inside the available container width and height without clipping or collapsing.
 */
export function computeBoardTileSize({
  cols,
  rows,
  containerWidth,
  containerHeight = null,
}: BoardLayoutInput): number {
  const safeCols = Math.max(1, cols);
  const safeRows = Math.max(1, rows);
  const effectiveWidth = containerWidth > 0 ? containerWidth : DEFAULT_CONTAINER_WIDTH;

  // Account for wrapper padding + puzzle-grid frame padding (p-2.5 = 20px) + border safety
  const horizontalInset = effectiveWidth < 440 ? 36 : 44;
  const maxFitWidth = Math.floor((effectiveWidth - horizontalInset) / safeCols);

  let maxFit = maxFitWidth;

  if (typeof containerHeight === 'number' && containerHeight > 0) {
    const verticalInset = 36;
    const maxFitHeight = Math.floor((containerHeight - verticalInset) / safeRows);
    maxFit = Math.min(maxFit, maxFitHeight);
  }

  return Math.max(MIN_TILE_SIZE, Math.min(STANDARD_TILE_SIZE, maxFit));
}
