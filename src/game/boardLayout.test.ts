import assert from 'node:assert/strict';
import test from 'node:test';
import { computeBoardTileSize, MIN_TILE_SIZE, STANDARD_TILE_SIZE } from './boardLayout';
import { LEVELS } from './levels';
import { BUG_HUNT_CHALLENGES } from './bugHunt';

test('Level 1 (6x3) and Level 2 (5x5) render at identical standard tile size on desktop and tablet', () => {
  const level1 = LEVELS.find((l) => l.id === 1)!;
  const level2 = LEVELS.find((l) => l.id === 2)!;

  for (const viewport of [
    { w: 780, h: 650 }, // 1440x900 desktop
    { w: 680, h: 490 }, // 1280x720 laptop
    { w: 540, h: 535 }, // 1024x768 tablet
  ]) {
    const t1 = computeBoardTileSize({
      cols: level1.grid[0].length,
      rows: level1.grid.length,
      containerWidth: viewport.w,
      containerHeight: viewport.h,
    });
    const t2 = computeBoardTileSize({
      cols: level2.grid[0].length,
      rows: level2.grid.length,
      containerWidth: viewport.w,
      containerHeight: viewport.h,
    });
    assert.equal(t1, STANDARD_TILE_SIZE);
    assert.equal(t2, STANDARD_TILE_SIZE);
  }
});

test('Detached or zero-width container observations never collapse tile size to minimum', () => {
  const tile = computeBoardTileSize({
    cols: 5,
    rows: 5,
    containerWidth: 0,
    containerHeight: 0,
  });
  assert.equal(tile, STANDARD_TILE_SIZE);
});

test('All 120 campaign levels and 10 bug hunt levels fit cleanly without clipping on desktop (1440x900) and laptop (1280x720)', () => {
  const allLevels = [...LEVELS, ...BUG_HUNT_CHALLENGES.map((b) => b.level)];
  const desktopContainer = { w: 780, h: 650 };
  const laptopContainer = { w: 680, h: 490 };

  for (const level of allLevels) {
    const rows = level.grid.length;
    const cols = level.grid[0].length;

    for (const box of [desktopContainer, laptopContainer]) {
      const tile = computeBoardTileSize({
        cols,
        rows,
        containerWidth: box.w,
        containerHeight: box.h,
      });
      assert.ok(tile >= 46, `Level ${level.id} (${cols}x${rows}) tile ${tile}px too small for ${box.w}x${box.h}`);
      assert.ok(tile <= STANDARD_TILE_SIZE, `Level ${level.id} tile ${tile}px exceeded max`);
      assert.ok(cols * tile + 20 <= box.w, `Level ${level.id} (${cols}x${rows}) width overflowed ${box.w}`);
      assert.ok(rows * tile + 20 <= box.h, `Level ${level.id} (${cols}x${rows}) height overflowed ${box.h}`);
    }
  }
});

test('Mobile viewport keeps Level 2 generous and never drops below MIN_TILE_SIZE on extreme grids', () => {
  const lvl2Mobile = computeBoardTileSize({
    cols: 5,
    rows: 5,
    containerWidth: 360,
    containerHeight: null,
  });
  assert.ok(lvl2Mobile >= 60, `Expected mobile Level 2 tile >= 60, got ${lvl2Mobile}`);

  const wideMobile = computeBoardTileSize({
    cols: 13,
    rows: 3,
    containerWidth: 360,
    containerHeight: null,
  });
  assert.equal(wideMobile, MIN_TILE_SIZE);
});
