import { parseGrid } from './levelHelpers';
import { CodeBlock, LevelDef } from './types';

export interface BugHuntChallenge {
  id: string;
  order: number;
  title: string;
  difficulty: 'מתחיל' | 'מתקדם' | 'מומחה';
  bugSymptom: string;
  conceptFocus: string;
  level: LevelDef;
  starterProgram: CodeBlock[];
  starterFunctionBody?: CodeBlock[];
  /** Reference fixed solution verified by unit tests */
  referenceFix: CodeBlock[];
  referenceFixFunction?: CodeBlock[];
}

let bhUid = 1;
const b = (
  type: CodeBlock['type'],
  extra?: Partial<Pick<CodeBlock, 'count' | 'children' | 'elseChildren'>>
): CodeBlock => ({
  id: `bh-${bhUid++}`,
  type,
  ...extra,
});

export const BUG_HUNT_CHALLENGES: BugHuntChallenge[] = [
  {
    id: 'bug_01_wrong_turn',
    order: 1,
    title: 'הפנייה ההפוכה',
    difficulty: 'מתחיל',
    bugSymptom: 'קודי מסתובב לכיוון הלא נכון ונתקע בקיר! החליפו את בלוק הפנייה השגוי.',
    conceptFocus: 'כיוונים ורצף',
    level: {
      id: 901,
      world: 'meadow',
      title: 'בלש קוד #1: הפנייה ההפוכה',
      story: 'מצאו את הבאג בתוכנית של קודי כדי שיאסוף את הקריסטל ויגיע לדגל!',
      conceptTag: 'תיקון באג כיוון',
      hint: 'קודי פונה שמאלה במקום ימינה! מחקו את "הסתובב שמאלה" והכניסו "הסתובב ימינה".',
      optimalBlockCount: 4,
      allowedBlocks: ['forward', 'turn_right', 'turn_left'],
      grid: parseGrid(['.....', '._._.', '.___.', '...G.', '.....']),
      start: { x: 1, y: 2, dir: 1 },
      goal: { x: 3, y: 3 },
      gems: [{ x: 3, y: 2 }],
    },
    starterProgram: [b('forward'), b('forward'), b('turn_left'), b('forward')],
    referenceFix: [b('forward'), b('forward'), b('turn_right'), b('forward')],
  },
  {
    id: 'bug_02_missing_jump',
    order: 2,
    title: 'שכחנו לקפוץ!',
    difficulty: 'מתחיל',
    bugSymptom: 'קודי מתנגש במשוכה באמצע השביל. החליפו צעד אחד בקפיצה!',
    conceptFocus: 'קפיצה מעל מכשול',
    level: {
      id: 902,
      world: 'meadow',
      title: 'בלש קוד #2: שכחנו לקפוץ!',
      story: 'בדרך לדגל מחכה משוכה! מצאו איזו פקודה צריך להחליף ב"קפוץ".',
      conceptTag: 'תיקון מכשול',
      hint: 'קודי צועד משבצת אחת, ואז עומד מול משוכה — החליפו את 2 הצעדים האמצעיים בבלוק "קפוץ".',
      optimalBlockCount: 3,
      allowedBlocks: ['forward', 'jump'],
      grid: parseGrid(['.......', '.__^_G.', '.......']),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 5, y: 1 },
      gems: [{ x: 4, y: 1 }],
    },
    starterProgram: [b('forward'), b('forward'), b('forward'), b('forward')],
    referenceFix: [b('forward'), b('jump'), b('forward')],
  },
  {
    id: 'bug_03_loop_count',
    order: 3,
    title: 'לולאה קצרה מדי',
    difficulty: 'מתחיל',
    bugSymptom: 'קודי עוצר רגע לפני הדגל! בדקו כמה פעמים הלולאה צריכה לחזור.',
    conceptFocus: 'מספר חזרות בלולאה',
    level: {
      id: 903,
      world: 'bridge',
      title: 'בלש קוד #3: לולאה קצרה מדי',
      story: 'הלולאה של קודי כמעט מושלמת — רק המספר שלה קצת קטן מדי!',
      conceptTag: 'תיקון מונה לולאה',
      hint: 'שנו את מספר החזרות בלולאה מ-3 ל-5 כדי שקודי יגיע עד הדגל.',
      optimalBlockCount: 2,
      allowedBlocks: ['forward', 'loop'],
      grid: parseGrid(['........', '._____G.', '........']),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 6, y: 1 },
      gems: [{ x: 3, y: 1 }, { x: 5, y: 1 }],
    },
    starterProgram: [b('loop', { count: 3, children: [b('forward')] })],
    referenceFix: [b('loop', { count: 5, children: [b('forward')] })],
  },
  {
    id: 'bug_04_loop_overflow',
    order: 4,
    title: 'קפיצה אחת יותר מדי',
    difficulty: 'מתחיל',
    bugSymptom: 'קודי נופל למים בסוף הגשר כי הלולאה רצה יותר מדי פעמים!',
    conceptFocus: 'גבולות לולאה',
    level: {
      id: 904,
      world: 'bridge',
      title: 'בלש קוד #4: קפיצה אחת יותר מדי',
      story: 'זהירות — מים מאחורי הגשר! קצרו את הלולאה ופנו ימינה בזמן.',
      conceptTag: 'תיקון חריגה בלולאה',
      hint: 'הקטינו את הלולאה מ-4 חזרות ל-3 חזרות כדי שקודי יפנה ימינה לפני המים.',
      optimalBlockCount: 4,
      allowedBlocks: ['forward', 'turn_right', 'loop'],
      grid: parseGrid(['.......', '.____~.', '...._.', '....G.', '.......'].map((r) => r.padEnd(7, '.'))),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 4, y: 3 },
      gems: [{ x: 4, y: 1 }, { x: 4, y: 2 }],
    },
    starterProgram: [
      b('loop', { count: 4, children: [b('forward')] }),
      b('turn_right'),
      b('forward'),
      b('forward'),
    ],
    referenceFix: [
      b('loop', { count: 3, children: [b('forward')] }),
      b('turn_right'),
      b('forward'),
      b('forward'),
    ],
  },
  {
    id: 'bug_05_sensor_action',
    order: 5,
    title: 'החיישן המבולבל',
    difficulty: 'מתקדם',
    bugSymptom: 'כשיש מכשול לפני קודי, הוא מסתובב במקום לקפוץ מעליו!',
    conceptFocus: 'תנאי "אם יש מכשול"',
    level: {
      id: 905,
      world: 'citadel',
      title: 'בלש קוד #5: החיישן המבולבל',
      story: 'החיישן מזהה את המשוכות נהדר, אבל הפקודה שבתוכו שגויה!',
      conceptTag: 'תיקון תנאי חיישן',
      hint: 'החליפו את "הסתובב ימינה" בתוך בלוק ה"אם יש מכשול" בפקודה "קפוץ".',
      optimalBlockCount: 4,
      allowedBlocks: ['forward', 'turn_right', 'jump', 'loop', 'if_obstacle'],
      grid: parseGrid(['........', '._^__^G.', '........']),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 6, y: 1 },
      gems: [{ x: 3, y: 1 }, { x: 4, y: 1 }],
    },
    starterProgram: [
      b('loop', {
        count: 4,
        children: [
          b('if_obstacle', { children: [b('turn_right')] }),
          b('forward'),
        ],
      }),
    ],
    referenceFix: [
      b('loop', {
        count: 4,
        children: [
          b('if_obstacle', { children: [b('jump')] }),
          b('forward'),
        ],
      }),
    ],
  },
  {
    id: 'bug_06_switch_missed',
    order: 6,
    title: 'השער נשאר נעול',
    difficulty: 'מתקדם',
    bugSymptom: 'קודי הולך ישר אל השער הנעול בלי לדרוך קודם על המתג!',
    conceptFocus: 'סדר פעולות ומתגים',
    level: {
      id: 906,
      world: 'citadel',
      title: 'בלש קוד #6: השער נשאר נעול',
      story: 'שנו את המסלול כך שקודי ידרוך קודם על המתג, ואז יעבור בשער הפתוח.',
      conceptTag: 'תיקון סדר מתג ושער',
      hint: 'במקום ללכת קדימה מיד, פנו למטה אל המתג, חזרו למעלה והמשיכו ימינה אל השער!',
      optimalBlockCount: 7,
      allowedBlocks: ['forward', 'turn_right', 'turn_left', 'loop'],
      grid: parseGrid(['.......', '.___G..', '._###..', '.......']),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 4, y: 1 },
      gems: [{ x: 1, y: 2 }, { x: 3, y: 1 }],
      switches: [{ x: 1, y: 2 }],
      gates: [{ x: 3, y: 1 }],
    },
    starterProgram: [b('forward'), b('forward'), b('forward')],
    referenceFix: [
      b('turn_right'),
      b('forward'),
      b('turn_left'),
      b('turn_left'),
      b('forward'),
      b('turn_right'),
      b('loop', { count: 3, children: [b('forward')] }),
    ],
  },
  {
    id: 'bug_07_ice_slide',
    order: 7,
    title: 'החלקה מוגזמת על הקרח',
    difficulty: 'מתקדם',
    bugSymptom: 'צעד אחד על הקרח כבר מעביר את קודי לצד השני — צעדים מיותרים שולחים אותו למים!',
    conceptFocus: 'אריחי קרח מחליקים',
    level: {
      id: 907,
      world: 'glacier',
      title: 'בלש קוד #7: החלקה מוגזמת',
      story: 'זכרו שקרח מחליק לבד! מחקו את הצעדים המיותרים לפני הפנייה.',
      conceptTag: 'תיקון החלקת קרח',
      hint: 'מחקו שני בלוקים של "זוז קדימה" לפני הפנייה ימינה — צעד אחד מחליק על כל הקרח!',
      optimalBlockCount: 4,
      allowedBlocks: ['forward', 'turn_right', 'turn_left'],
      grid: parseGrid(['.......', '._III_~', '....._.', '.....G.', '.......']),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 5, y: 3 },
      gems: [{ x: 5, y: 1 }, { x: 5, y: 2 }],
    },
    starterProgram: [
      b('forward'),
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('forward'),
      b('forward'),
    ],
    referenceFix: [b('forward'), b('turn_right'), b('forward'), b('forward')],
  },
  {
    id: 'bug_08_if_else_swapped',
    order: 8,
    title: 'אם ואחרת התהפכו!',
    difficulty: 'מתקדם',
    bugSymptom: 'הפקודות בתוך ענפי "אם מכשול" ו"אחרת" הוחלפו בטעות!',
    conceptFocus: 'פיצול "אם / אחרת"',
    level: {
      id: 908,
      world: 'canyon',
      title: 'בלש קוד #8: אם ואחרת התהפכו',
      story: 'קודי קופץ כשאין מכשול ונתקע כשיש מכשול — החליפו בין שני הענפים!',
      conceptTag: 'תיקון פיצול לוגי',
      hint: 'בענף "אם מכשול" שימו "קפוץ", ובענף "אחרת" שימו "זוז קדימה".',
      optimalBlockCount: 4,
      allowedBlocks: ['forward', 'jump', 'loop', 'if_else'],
      grid: parseGrid(['........', '._^__^G.', '........']),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 6, y: 1 },
      gems: [{ x: 3, y: 1 }, { x: 4, y: 1 }],
    },
    starterProgram: [
      b('loop', {
        count: 3,
        children: [
          b('if_else', {
            children: [b('forward')],
            elseChildren: [b('jump')],
          }),
        ],
      }),
    ],
    referenceFix: [
      b('loop', {
        count: 3,
        children: [
          b('if_else', {
            children: [b('jump')],
            elseChildren: [b('forward')],
          }),
        ],
      }),
    ],
  },
  {
    id: 'bug_09_broken_function',
    order: 9,
    title: 'באג בתוך הפונקציה',
    difficulty: 'מומחה',
    bugSymptom: 'התוכנית הראשית קוראת לפונקציה 3 פעמים, אבל בתוך הפונקציה חסר סיבוב נכון!',
    conceptFocus: 'תיקון תת-שגרה (פונקציה)',
    level: {
      id: 909,
      world: 'jungle',
      title: 'בלש קוד #9: באג בתוך הפונקציה',
      story: 'תקנו את הפונקציה של קודי כך שכל הפעלה שלה תטפס מדרגה אחת למעלה וימינה!',
      conceptTag: 'דיבאגינג בפונקציות',
      hint: 'בפונקציה שלי, הפנייה השנייה צריכה להיות "הסתובב שמאלה" במקום "הסתובב ימינה".',
      optimalBlockCount: 6,
      supportsFunction: true,
      allowedBlocks: ['forward', 'turn_right', 'turn_left', 'loop', 'call_fn'],
      grid: parseGrid([
        '......',
        '..._G.',
        '..__..',
        '.__...',
        '._....',
        '......',
      ]),
      start: { x: 1, y: 4, dir: 0 },
      goal: { x: 4, y: 1 },
      gems: [{ x: 2, y: 3 }, { x: 3, y: 2 }],
    },
    starterProgram: [b('loop', { count: 3, children: [b('call_fn')] })],
    starterFunctionBody: [
      b('forward'),
      b('turn_right'),
      b('forward'),
      b('turn_right'),
    ],
    referenceFix: [b('loop', { count: 3, children: [b('call_fn')] })],
    referenceFixFunction: [
      b('forward'),
      b('turn_right'),
      b('forward'),
      b('turn_left'),
    ],
  },
  {
    id: 'bug_10_autonomous_wall',
    order: 10,
    title: 'הרובוט שפונה לצד ההפוך',
    difficulty: 'מומחה',
    bugSymptom: 'בלולאת "עד השער", חיישן הקיר מסובב את קודי שמאלה לתוך קיר במקום ימינה!',
    conceptFocus: 'לולאת "עד השער" וחיישן קיר',
    level: {
      id: 910,
      world: 'nebula',
      title: 'בלש קוד #10: הרובוט האוטונומי',
      story: 'תקנו את חיישן הקיר בתוך לולאת "עד השער" כדי שקודי יקיף את המבוך וינצח!',
      conceptTag: 'דיבאגינג אלגוריתמי',
      hint: 'בתוך "אם יש קיר מלפנים" החליפו את "הסתובב שמאלה" ב"הסתובב ימינה".',
      optimalBlockCount: 4,
      allowedBlocks: ['forward', 'turn_right', 'turn_left', 'if_wall', 'until_goal'],
      grid: parseGrid(['......', '.____.', '.###_.', '.###_.', '.#G__.', '......']),
      start: { x: 1, y: 1, dir: 1 },
      goal: { x: 2, y: 4 },
      gems: [{ x: 4, y: 1 }, { x: 4, y: 4 }],
    },
    starterProgram: [
      b('until_goal', {
        children: [
          b('if_wall', { children: [b('turn_left')] }),
          b('forward'),
        ],
      }),
    ],
    referenceFix: [
      b('until_goal', {
        children: [
          b('if_wall', { children: [b('turn_right')] }),
          b('forward'),
        ],
      }),
    ],
  },
];

/** Deep-clones a block tree with fresh IDs so each launch/reset starts cleanly */
export function cloneBlockTree(blocks: CodeBlock[], prefix = 'blk-bug'): CodeBlock[] {
  let seq = 1;
  const cloneList = (list: CodeBlock[]): CodeBlock[] =>
    list.map((item) => ({
      id: `${prefix}-${seq++}-${Math.random().toString(36).slice(2, 6)}`,
      type: item.type,
      count: item.count,
      children: item.children ? cloneList(item.children) : undefined,
      elseChildren: item.elseChildren ? cloneList(item.elseChildren) : undefined,
    }));
  return cloneList(blocks);
}
