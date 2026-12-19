import { DailyProgress, LevelDef, TileType } from './types';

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

function parseGrid(rows: string[]): TileType[][] {
  return rows.map((row) => row.split('').map((ch) => CHAR_MAP[ch] ?? 'empty'));
}

export const DAILY_TEMPLATES: Omit<LevelDef, 'id'>[] = [
  {
    world: 'bridge',
    title: 'אתגר היום: גשר המים',
    story: 'דלגו מעל תעלות המים והגיעו לשער עם כמה שפחות בלוקים!',
    conceptTag: 'אתגר יומי · לולאה וקפיצה',
    hint: 'השתמשו בבלוק "חזור על פעולה" ×2 עם קפיצה, ואז זוז קדימה.',
    optimalBlockCount: 3,
    allowedBlocks: ['forward', 'turn_right', 'turn_left', 'jump', 'loop'],
    grid: parseGrid([
      '........',
      '._~_~_G.',
      '........',
    ]),
    start: { x: 1, y: 1, dir: 1 },
    goal: { x: 6, y: 1 },
    gems: [
      { x: 3, y: 1 },
      { x: 5, y: 1 },
    ],
  },
  {
    world: 'meadow',
    title: 'אתגר היום: סיבוב בגינת החן',
    story: 'אספו את שני הקריסטלים בפנייה חכמה והיכנסו לשער!',
    conceptTag: 'אתגר יומי · כיוונים',
    hint: 'זוז קדימה פעמיים, הסתובב שמאלה, זוז קדימה פעמיים.',
    optimalBlockCount: 5,
    allowedBlocks: ['forward', 'turn_right', 'turn_left', 'loop'],
    grid: parseGrid([
      '.....',
      '...G.',
      '..._.',
      '.___.' ,
      '.....',
    ]),
    start: { x: 1, y: 3, dir: 1 },
    goal: { x: 3, y: 1 },
    gems: [
      { x: 2, y: 3 },
      { x: 3, y: 2 },
    ],
  },
  {
    world: 'citadel',
    title: 'אתגר היום: מסדרון המכשולים',
    story: 'בדקו מתי יש מכשול מול קודי ודלגו מעליו בעזרת תנאי אם!',
    conceptTag: 'אתגר יומי · תנאי אם',
    hint: 'חזור על פעולה ×3 (אם יש מכשול -> קפוץ, זוז קדימה).',
    optimalBlockCount: 4,
    allowedBlocks: ['forward', 'jump', 'loop', 'if_obstacle'],
    grid: parseGrid([
      '.........',
      '._^___^G.',
      '.........',
    ]),
    start: { x: 1, y: 1, dir: 1 },
    goal: { x: 7, y: 1 },
    gems: [
      { x: 3, y: 1 },
      { x: 5, y: 1 },
    ],
  },
  {
    world: 'bridge',
    title: 'אתגר היום: מדרגות השמיים',
    story: 'טפסו במדרגות העננים בעזרת תבנית חוזרת!',
    conceptTag: 'אתגר יומי · דפוסים',
    hint: 'חזור על פעולה ×2 (זוז קדימה, הסתובב שמאלה, זוז קדימה, הסתובב ימינה) + זוז קדימה.',
    optimalBlockCount: 6,
    allowedBlocks: ['forward', 'turn_right', 'turn_left', 'loop'],
    grid: parseGrid([
      '.....',
      '..._G',
      '..__.',
      '.__..',
      '.....',
    ]),
    start: { x: 1, y: 3, dir: 1 },
    goal: { x: 4, y: 1 },
    gems: [
      { x: 2, y: 2 },
      { x: 3, y: 1 },
    ],
  },
  {
    world: 'citadel',
    title: 'אתגר היום: מתג הפריזמה',
    story: 'פתחו את שער האנרגיה בעזרת המתג הצהוב!',
    conceptTag: 'אתגר יומי · מתגים ושערים',
    hint: 'זוז קדימה למתג, הסתובב ימינה פעמיים, זוז קדימה, שמאלה וקדימה.',
    optimalBlockCount: 8,
    allowedBlocks: ['forward', 'turn_right', 'turn_left', 'loop'],
    grid: parseGrid([
      '......',
      '.___G.',
      '._#.#.',
      '......',
    ]),
    start: { x: 1, y: 1, dir: 2 },
    goal: { x: 4, y: 1 },
    gems: [{ x: 2, y: 1 }],
    switches: [{ x: 1, y: 2 }],
    gates: [{ x: 3, y: 1 }],
  },
  {
    world: 'meadow',
    title: 'אתגר היום: דילוג וקריסטל',
    story: 'קפצו מעל הנחל, פנו ימינה ואספו את הקריסטלים!',
    conceptTag: 'אתגר יומי · קפיצה ופנייה',
    hint: 'קפוץ מעל הנחל, הסתובב ימינה, זוז קדימה פעמיים.',
    optimalBlockCount: 4,
    allowedBlocks: ['forward', 'turn_right', 'turn_left', 'jump'],
    grid: parseGrid([
      '......',
      '._~_..',
      '..._..',
      '...G..',
      '......',
    ]),
    start: { x: 1, y: 1, dir: 1 },
    goal: { x: 3, y: 3 },
    gems: [
      { x: 3, y: 1 },
      { x: 3, y: 2 },
    ],
  },
  {
    world: 'bridge',
    title: 'אתגר היום: הגשר הארוך',
    story: 'חצו את כל גשר העץ בעזרת לולאה אחת קצרה!',
    conceptTag: 'אתגר יומי · יעילות',
    hint: 'חזור על פעולה ×4 ובתוכו זוז קדימה.',
    optimalBlockCount: 2,
    allowedBlocks: ['forward', 'turn_right', 'turn_left', 'loop'],
    grid: parseGrid([
      '.......',
      '.====G.',
      '.......',
    ]),
    start: { x: 1, y: 1, dir: 1 },
    goal: { x: 5, y: 1 },
    gems: [
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 4, y: 1 },
    ],
  },
];

export const DAILY_LEVEL_ID = 9001;

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

export function getEffectiveStreak(daily: DailyProgress, todayKey: string): number {
  if (!daily.lastCompletedDate) return 0;
  if (
    daily.lastCompletedDate === todayKey ||
    daily.lastCompletedDate === getPreviousDateKey(todayKey)
  ) {
    return daily.currentStreak;
  }
  return 0;
}

export function isDailyCompletedToday(daily: DailyProgress, todayKey: string): boolean {
  return daily.lastCompletedDate === todayKey;
}

export function recordDailyCompletion(
  daily: DailyProgress,
  todayKey: string
): DailyProgress {
  if (daily.lastCompletedDate === todayKey) {
    return daily;
  }
  const prevKey = getPreviousDateKey(todayKey);
  const nextStreak =
    daily.lastCompletedDate === prevKey ? daily.currentStreak + 1 : 1;
  return {
    lastCompletedDate: todayKey,
    currentStreak: nextStreak,
    bestStreak: Math.max(daily.bestStreak, nextStreak),
    totalCompleted: daily.totalCompleted + 1,
  };
}

export function getDailyChallengeLevel(dateKey: string): LevelDef {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const template = DAILY_TEMPLATES[hash % DAILY_TEMPLATES.length];
  return {
    ...template,
    id: DAILY_LEVEL_ID,
  };
}
