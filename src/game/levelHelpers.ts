import { TileType } from './types';

// Legend for compact grid parser:
// '.' = empty, '_' = floor, '#' = wall, '~' = water, '^' = hurdle, '=' = bridge, 'I' = ice, 'G' = goal
const CHAR_MAP: Record<string, TileType> = {
  '.': 'empty',
  _: 'floor',
  '#': 'wall',
  '~': 'water',
  '^': 'hurdle',
  '=': 'bridge',
  I: 'ice',
  G: 'goal',
};

export function parseGrid(rows: string[]): TileType[][] {
  return rows.map((row) =>
    row.split('').map((ch) => CHAR_MAP[ch] ?? 'empty')
  );
}
