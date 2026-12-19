import { WORLD_LIST } from './levels';
import { BlockType, Coord, CustomLevelDef, Direction, TileType, WorldId } from './types';

export const SHARE_CODE_PREFIX = 'KODI-';
const SHARE_FORMAT_VERSION = 1;

const TILE_TO_CODE: Record<TileType, number> = {
  empty: 0,
  floor: 1,
  wall: 2,
  water: 3,
  hurdle: 4,
  goal: 5,
  ice: 6,
  bridge: 7,
};

const CODE_TO_TILE: TileType[] = [
  'empty',
  'floor',
  'wall',
  'water',
  'hurdle',
  'goal',
  'ice',
  'bridge',
];

const WORLD_IDS: WorldId[] = WORLD_LIST.map((w) => w.id);

export const CUSTOM_ALLOWED_BLOCKS: BlockType[] = [
  'forward',
  'turn_right',
  'turn_left',
  'jump',
  'loop',
  'if_obstacle',
  'if_else',
  'while_clear',
  'if_wall',
  'until_goal',
  'call_fn',
];

export type DecodeShareResult =
  | { ok: true; level: CustomLevelDef }
  | { ok: false; error: string };

function computeChecksum(bytes: number[]): number {
  let crc = 0x5a;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc & 0x80) !== 0 ? ((crc << 1) ^ 0x31) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str: string): Uint8Array | null {
  if (!/^[A-Za-z0-9\-_]+$/.test(str)) return null;
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  try {
    if (typeof atob === 'function') {
      const binary = atob(padded);
      const out = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        out[i] = binary.charCodeAt(i);
      }
      return out;
    }
    return new Uint8Array(Buffer.from(padded, 'base64'));
  } catch {
    return null;
  }
}

function packCoord(c: Coord): number {
  return ((c.x & 0x0f) << 4) | (c.y & 0x0f);
}

function unpackCoord(byte: number): Coord {
  return { x: (byte >> 4) & 0x0f, y: byte & 0x0f };
}

function inBounds(c: Coord, cols: number, rows: number): boolean {
  return c.x >= 0 && c.x < cols && c.y >= 0 && c.y < rows;
}

/**
 * Encodes a CustomLevelDef into a compact, kid-friendly share code (KODI-...).
 */
export function encodeCustomLevelCode(level: CustomLevelDef): string {
  const rows = Math.min(12, Math.max(3, level.grid.length));
  const cols = Math.min(12, Math.max(3, level.grid[0]?.length ?? 5));
  const worldIdx = Math.max(0, WORLD_IDS.indexOf(level.world));

  const payload: number[] = [
    SHARE_FORMAT_VERSION,
    worldIdx,
    ((cols & 0x0f) << 4) | (rows & 0x0f),
    packCoord(level.start),
    ((level.start.dir & 0x03) << 4) | (level.goal.x & 0x0f),
    (level.goal.y & 0x0f) << 4,
  ];

  // Pack grid tiles 2 per byte (4 bits each)
  const flatTiles: number[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const t = level.grid[y]?.[x] ?? 'floor';
      flatTiles.push(TILE_TO_CODE[t] ?? 1);
    }
  }
  for (let i = 0; i < flatTiles.length; i += 2) {
    const hi = flatTiles[i] & 0x0f;
    const lo = i + 1 < flatTiles.length ? flatTiles[i + 1] & 0x0f : 0;
    payload.push((hi << 4) | lo);
  }

  const gems = (level.gems ?? []).slice(0, 30);
  payload.push(gems.length);
  for (const g of gems) payload.push(packCoord(g));

  const switches = (level.switches ?? []).slice(0, 12);
  payload.push(switches.length);
  for (const s of switches) payload.push(packCoord(s));

  const gates = (level.gates ?? []).slice(0, 12);
  payload.push(gates.length);
  for (const g of gates) payload.push(packCoord(g));

  const teleports = (level.teleports ?? []).slice(0, 3);
  payload.push(teleports.length);
  for (const tp of teleports) {
    payload.push(packCoord(tp.a));
    payload.push(packCoord(tp.b));
  }

  const cleanTitle = (level.title || 'שלב משותף').trim().slice(0, 32);
  const titleBytes = new TextEncoder().encode(cleanTitle).slice(0, 96);
  payload.push(titleBytes.length);
  for (let i = 0; i < titleBytes.length; i += 1) {
    payload.push(titleBytes[i]);
  }

  payload.push(computeChecksum(payload));
  return `${SHARE_CODE_PREFIX}${bytesToBase64Url(new Uint8Array(payload))}`;
}

/**
 * Decodes and validates a KODI-... share code back into a playable CustomLevelDef.
 */
export function decodeCustomLevelCode(rawInput: string): DecodeShareResult {
  const cleaned = rawInput.replace(/\s+/g, '');
  if (!cleaned) {
    return { ok: false, error: 'הדביקו קוד שלב שקיבלתם מחבר (מתחיל ב-KODI-).' };
  }

  const upperPrefix = cleaned.slice(0, SHARE_CODE_PREFIX.length).toUpperCase();
  if (upperPrefix !== SHARE_CODE_PREFIX) {
    return { ok: false, error: 'קוד השלב צריך להתחיל ב-KODI-. בדקו שהעתקתם את כל הקוד.' };
  }

  const body = cleaned.slice(SHARE_CODE_PREFIX.length);
  const bytes = base64UrlToBytes(body);
  if (!bytes || bytes.length < 12) {
    return { ok: false, error: 'הקוד נראה קטוע או לא תקין. נסו להעתיק אותו שוב במלואו.' };
  }

  const payload = Array.from(bytes.slice(0, bytes.length - 1));
  const expectedCrc = bytes[bytes.length - 1];
  if (computeChecksum(payload) !== expectedCrc) {
    return { ok: false, error: 'יש תו שגוי או חסר בקוד השלב. בדקו את ההעתקה ונסו שוב.' };
  }

  let cursor = 0;
  const version = payload[cursor++];
  if (version !== SHARE_FORMAT_VERSION) {
    return { ok: false, error: 'גרסת קוד השלב הזו אינה נתמכת.' };
  }

  const worldIdx = payload[cursor++];
  const world: WorldId = WORLD_IDS[worldIdx] ?? 'meadow';
  const dimByte = payload[cursor++];
  const cols = (dimByte >> 4) & 0x0f;
  const rows = dimByte & 0x0f;
  if (cols < 3 || cols > 12 || rows < 3 || rows > 12) {
    return { ok: false, error: 'גודל הלוח שבקוד אינו תקין.' };
  }

  const startCoord = unpackCoord(payload[cursor++]);
  const dirGoalX = payload[cursor++];
  const startDir = ((dirGoalX >> 4) & 0x03) as Direction;
  const goalX = dirGoalX & 0x0f;
  const goalY = (payload[cursor++] >> 4) & 0x0f;
  const goal: Coord = { x: goalX, y: goalY };

  if (!inBounds(startCoord, cols, rows) || !inBounds(goal, cols, rows)) {
    return { ok: false, error: 'מיקום קודי או שער הניצחון שבקוד אינו תקין.' };
  }

  const totalTiles = cols * rows;
  const packedTileBytes = Math.ceil(totalTiles / 2);
  if (cursor + packedTileBytes > payload.length) {
    return { ok: false, error: 'נתוני הלוח בקוד חלקיים.' };
  }

  const grid: TileType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'floor' as TileType)
  );
  let tileIdx = 0;
  for (let b = 0; b < packedTileBytes; b += 1) {
    const packed = payload[cursor++];
    const hi = (packed >> 4) & 0x0f;
    const lo = packed & 0x0f;
    if (tileIdx < totalTiles) {
      const y = Math.floor(tileIdx / cols);
      const x = tileIdx % cols;
      grid[y][x] = CODE_TO_TILE[hi] ?? 'floor';
      tileIdx += 1;
    }
    if (tileIdx < totalTiles) {
      const y = Math.floor(tileIdx / cols);
      const x = tileIdx % cols;
      grid[y][x] = CODE_TO_TILE[lo] ?? 'floor';
      tileIdx += 1;
    }
  }
  grid[goal.y][goal.x] = 'goal';

  const readCoords = (): Coord[] | null => {
    if (cursor >= payload.length) return null;
    const count = payload[cursor++];
    if (cursor + count > payload.length) return null;
    const list: Coord[] = [];
    for (let i = 0; i < count; i += 1) {
      const c = unpackCoord(payload[cursor++]);
      if (inBounds(c, cols, rows)) list.push(c);
    }
    return list;
  };

  const gems = readCoords();
  const switches = readCoords();
  const gates = readCoords();
  if (!gems || !switches || !gates) {
    return { ok: false, error: 'הקוד פגום או לא שלם.' };
  }

  if (cursor >= payload.length) {
    return { ok: false, error: 'הקוד פגום או לא שלם.' };
  }
  const tpCount = payload[cursor++];
  if (cursor + tpCount * 2 > payload.length) {
    return { ok: false, error: 'נתוני הטלפורט בקוד אינם שלמים.' };
  }
  const teleports: NonNullable<CustomLevelDef['teleports']> = [];
  for (let i = 0; i < tpCount; i += 1) {
    const a = unpackCoord(payload[cursor++]);
    const b = unpackCoord(payload[cursor++]);
    if (inBounds(a, cols, rows) && inBounds(b, cols, rows)) {
      teleports.push({ id: `p${i + 1}`, color: '#a855f7', a, b });
    }
  }

  if (cursor >= payload.length) {
    return { ok: false, error: 'חסר שם שלב בקוד.' };
  }
  const titleLen = payload[cursor++];
  if (cursor + titleLen > payload.length) {
    return { ok: false, error: 'שם השלב בקוד חלקי.' };
  }
  const titleBytes = new Uint8Array(payload.slice(cursor, cursor + titleLen));
  const decodedTitle = new TextDecoder().decode(titleBytes).trim() || 'שלב משותף מחבר';

  const customLevel: CustomLevelDef = {
    id: 8500 + (Math.floor(Math.random() * 400) + 1),
    customId: `shared-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString().slice(0, 10),
    world,
    title: decodedTitle.slice(0, 32),
    story: 'שלב ששותף מחבר — בנו את התוכנית והגיעו אל שער הניצחון!',
    conceptTag: 'שלב משותף',
    hint: 'זהו שלב ששותף מחבר! בדקו את הדרך ואספו את כל הקריסטלים.',
    optimalBlockCount: Math.max(3, Math.abs(goal.x - startCoord.x) + Math.abs(goal.y - startCoord.y)),
    supportsFunction: true,
    allowedBlocks: CUSTOM_ALLOWED_BLOCKS,
    grid,
    start: { x: startCoord.x, y: startCoord.y, dir: startDir },
    goal,
    gems,
    switches,
    gates,
    teleports: teleports.length > 0 ? teleports : undefined,
  };

  return { ok: true, level: customLevel };
}
