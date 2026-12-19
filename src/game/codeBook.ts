import { WorldId } from './types';

export type CodeBookChapterId = 'movement' | 'loops' | 'logic' | 'advanced';

export type CodeBookVisualType =
  | 'forward'
  | 'turn_right'
  | 'turn_left'
  | 'jump'
  | 'loop'
  | 'if_obstacle'
  | 'if_else'
  | 'while_clear'
  | 'if_wall'
  | 'until_goal'
  | 'call_fn'
  | 'tile_ice'
  | 'tile_teleport'
  | 'tile_switch';

export interface CodeBookChapter {
  id: CodeBookChapterId;
  label: string;
  accentColor: string;
}

export interface CodeBookEntry {
  id: string;
  title: string;
  chapter: CodeBookChapterId;
  visualType: CodeBookVisualType;
  accentColor: string;
  unlockLevel: number;
  worldId: WorldId;
  worldLabel: string;
  kidExplanation: string;
  exampleLabel: string;
  exampleSteps: string[];
  proTip: string;
  narrationText: string;
}

export const CODE_BOOK_CHAPTERS: CodeBookChapter[] = [
  { id: 'movement', label: 'תנועה ופעולות', accentColor: '#0284c7' },
  { id: 'loops', label: 'לולאות חכמות', accentColor: '#d97706' },
  { id: 'logic', label: 'חיישנים ותנאים', accentColor: '#7c3aed' },
  { id: 'advanced', label: 'פונקציות ואלמנטים', accentColor: '#0f766e' },
];

export const CODE_BOOK_ENTRIES: CodeBookEntry[] = [
  // Chapter 1: Movement & Actions
  {
    id: 'forward',
    title: 'זוז קדימה',
    chapter: 'movement',
    visualType: 'forward',
    accentColor: '#0ea5e9',
    unlockLevel: 1,
    worldId: 'meadow',
    worldLabel: 'עולם 1 · כרי הדשא',
    kidExplanation:
      'מזיז את קודי צעד אחד בדיוק לכיוון שאליו החץ שלו מצביע. זו אבן הבניין הראשונה בכל תוכנית!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['זוז קדימה', 'זוז קדימה', 'קודי מתקדם 2 משבצות ישר'],
    proTip: 'אם יש הרבה צעדים רצופים באותו כיוון — שווה לשים את הפקודה בתוך לולאה!',
    narrationText:
      'פקודת זוז קדימה מזיזה את קודי צעד אחד לכיוון שאליו הוא פונה. אם צריך ללכת הרבה צעדים ישר, אפשר לשים אותה בתוך לולאה.',
  },
  {
    id: 'turn_right',
    title: 'הסתובב ימינה',
    chapter: 'movement',
    visualType: 'turn_right',
    accentColor: '#10b981',
    unlockLevel: 1,
    worldId: 'meadow',
    worldLabel: 'עולם 1 · כרי הדשא',
    kidExplanation:
      'מסובב את קודי רבע סיבוב ימינה במקום, בלי לעבור משבצת. חשוב לזכור שאחרי סיבוב צריך להוסיף צעד קדימה.',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['הסתובב ימינה', 'זוז קדימה', 'קודי פונה ימינה ומתקדם'],
    proTip: 'הסתכלו תמיד על החץ הקטן ליד קודי — הוא מראה לאן הוא מסתכל כרגע.',
    narrationText:
      'פקודת הסתובב ימינה מסובבת את קודי במקום בלי לזוז למשבצת אחרת. אחרי הסיבוב מוסיפים זוז קדימה כדי להתקדם בכיוון החדש.',
  },
  {
    id: 'turn_left',
    title: 'הסתובב שמאלה',
    chapter: 'movement',
    visualType: 'turn_left',
    accentColor: '#14b8a6',
    unlockLevel: 1,
    worldId: 'meadow',
    worldLabel: 'עולם 1 · כרי הדשא',
    kidExplanation:
      'מסובב את קודי רבע סיבוב שמאלה במקום. שני סיבובים לאותו כיוון מסובבים את קודי לגמרי אחורה!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['הסתובב שמאלה', 'זוז קדימה', 'קודי פונה שמאלה ומתקדם'],
    proTip: 'דמיינו שאתם עומדים במקום של קודי ומסתכלים לכיוון החץ שלו כדי לדעת מה זה שמאל וימין.',
    narrationText:
      'פקודת הסתובב שמאלה מסובבת את קודי רבע סיבוב שמאלה במקום. שני סיבובים ברצף הופכים את הכיוון שלו לגמרי אחורה.',
  },
  {
    id: 'jump',
    title: 'קפוץ מעל מכשול',
    chapter: 'movement',
    visualType: 'jump',
    accentColor: '#f59e0b',
    unlockLevel: 7,
    worldId: 'meadow',
    worldLabel: 'עולם 1 · כרי הדשא',
    kidExplanation:
      'מקפיץ את קודי שתי משבצות קדימה מעל משוכה או נחל קטן, ונוחת בבטחה בצד השני.',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['זוז קדימה', 'קפוץ', 'קודי מדלג מעל המשוכה'],
    proTip: 'אי אפשר לקפוץ מעל קיר גבוה או לנחות על מים — בדקו שהמשבצת שאחרי המכשול פנויה!',
    narrationText:
      'פקודת קפוץ מדלגת עם קודי שתי משבצות קדימה מעל משוכה או מכשול נמוך, ונוחתת בצד השני.',
  },

  // Chapter 2: Smart Loops
  {
    id: 'loop',
    title: 'לולאת חזור (×N)',
    chapter: 'loops',
    visualType: 'loop',
    accentColor: '#f97316',
    unlockLevel: 13,
    worldId: 'bridge',
    worldLabel: 'עולם 2 · גשר הלולאות',
    kidExplanation:
      'מריצה את כל הפקודות שנמצאות בתוכה מספר פעמים שתבחרו (2 עד 5). כך כותבים קוד קצר, חכם ומסודר!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['חזור 4 פעמים:', '  ↳ זוז קדימה', 'קודי הולך 4 צעדים בעזרת 2 בלוקים בלבד!'],
    proTip: 'אפשר לשים לולאה בתוך לולאה (לולאה מקוננת) כדי לצייר ריבועים ומסלולים ארוכים במעט פקודות.',
    narrationText:
      'לולאת חזור מפעילה שוב ושוב את כל הפקודות שנמצאות בתוכה לפי המספר שבחרתם. כך פותרים שלבים ארוכים במעט מאוד פקודות ומרוויחים שלושה כוכבים.',
  },
  {
    id: 'while_clear',
    title: 'כל עוד הדרך פנויה',
    chapter: 'loops',
    visualType: 'while_clear',
    accentColor: '#0d9488',
    unlockLevel: 73,
    worldId: 'coral',
    worldLabel: 'עולם 7 · שונית האלמוגים',
    kidExplanation:
      'לולאה חכמה שממשיכה לרוץ אוטומטית כל עוד המשבצת שלפני קודי בטוחה ופנויה — ועוצרת לבד רגע לפני קיר או מים.',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['כל עוד הדרך פנויה:', '  ↳ זוז קדימה', 'קודי רץ עד קצה המסדרון ועוצר בזמן!'],
    proTip: 'מעולה כשלא רוצים לספור משבצות! רק שימו לב להוסיף פנייה אחרי שהלולאה מסתיימת.',
    narrationText:
      'לולאת כל עוד הדרך פנויה ממשיכה לבצע את הפקודות שבתוכה עד שהמשבצת הבאה חסומה. קודי עוצר לבד ממש לפני הקיר.',
  },
  {
    id: 'until_goal',
    title: 'עד שמגיעים ליעד',
    chapter: 'loops',
    visualType: 'until_goal',
    accentColor: '#7c3aed',
    unlockLevel: 97,
    worldId: 'nebula',
    worldLabel: 'עולם 9 · ערפילית הכוכבים',
    kidExplanation:
      'לולאת-על שחוזרת על התוכנית שבתוכה שוב ושוב עד שקודי נוגע בדגל היעד. מושלמת לאלגוריתמים אוטונומיים!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: [
      'עד שמגיעים ליעד:',
      '  ↳ אם יש קיר → הסתובב ימינה',
      '  ↳ זוז קדימה',
    ],
    proTip: 'שלבו בתוכה תנאים (כמו ״אם יש קיר״ או ״אם יש מכשול״) כדי שקודי ימצא את הדרך כמו רובוט אמיתי.',
    narrationText:
      'לולאת עד שמגיעים ליעד חוזרת על הפקודות שבתוכה עד שקודי מגיע לדגל הניצחון. בשילוב עם תנאים, קודי הופך לרובוט חכם שמוצא את דרכו בעצמו.',
  },

  // Chapter 3: Sensors & Conditions
  {
    id: 'if_obstacle',
    title: 'אם יש מכשול מלפנים',
    chapter: 'logic',
    visualType: 'if_obstacle',
    accentColor: '#8b5cf6',
    unlockLevel: 25,
    worldId: 'citadel',
    worldLabel: 'עולם 3 · מצודת החיישנים',
    kidExplanation:
      'חיישן שבודק אם ממש לפני קודי יש משוכה או מים. אם כן — קודי מבצע את הפקודה שבתוך הבלוק; אם הדרך פנויה — הוא מדלג עליה.',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['אם יש מכשול:', '  ↳ קפוץ', 'זוז קדימה'],
    proTip: 'שימו את בלוק התנאי בתוך לולאה כדי שקודי יבדוק כל צעד בדרך ויקפוץ רק כשבאמת צריך!',
    narrationText:
      'חיישן אם יש מכשול מלפנים בודק אם יש משוכה לפני קודי. רק כשיש מכשול הוא מבצע את הפקודה שבפנים, כמו קפיצה.',
  },
  {
    id: 'if_else',
    title: 'אם יש מכשול / אחרת',
    chapter: 'logic',
    visualType: 'if_else',
    accentColor: '#ea580c',
    unlockLevel: 61,
    worldId: 'canyon',
    worldLabel: 'עולם 6 · קניון ההחלטות',
    kidExplanation:
      'בלוק החלטה עם שני ענפים: אם יש מכשול לפני קודי הוא מבצע את ענף ה״אם״, ואחרת (כשהדרך פנויה) הוא מבצע את ענף ה״אחרת״.',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['אם יש מכשול → קפוץ', 'אחרת → זוז קדימה'],
    proTip: 'קודי תמיד בוחר בדיוק אחד משני הענפים בכל בדיקה — אף פעם לא את שניהם יחד!',
    narrationText:
      'בלוק אם ואחרת נותן לקודי שתי אפשרויות. אם יש מכשול לפניו הוא בוחר בענף הראשון, ואם הדרך פנויה הוא בוחר בענף האחרת.',
  },
  {
    id: 'if_wall',
    title: 'אם יש קיר מלפנים',
    chapter: 'logic',
    visualType: 'if_wall',
    accentColor: '#d97706',
    unlockLevel: 85,
    worldId: 'clockwork',
    worldLabel: 'עולם 8 · מגדל השעונים',
    kidExplanation:
      'חיישן שמרגיש כשקודי עומד מול קיר, שער נעול או קצה הלוח — וכך הוא יודע להסתובב בפינה במקום להיתקע.',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['אם יש קיר:', '  ↳ הסתובב ימינה', 'זוז קדימה'],
    proTip: 'מצוין לניווט במבוכים מפותלים: בכל פעם שקודי מגיע לקיר, החיישן מסובב אותו להמשך השביל.',
    narrationText:
      'חיישן אם יש קיר מלפנים מזהה קירות, שערים נעולים ואת קצה הלוח. הוא עוזר לקודי להסתובב בפינות של מבוכים בלי להיתקע.',
  },

  // Chapter 4: Functions & Special World Elements
  {
    id: 'call_fn',
    title: 'הפונקציה שלי (הפעל)',
    chapter: 'advanced',
    visualType: 'call_fn',
    accentColor: '#4f46e5',
    unlockLevel: 49,
    worldId: 'jungle',
    worldLabel: 'עולם 5 · ג׳ונגל הפונקציות',
    kidExplanation:
      'מאפשרת לארוז סדרת פקודות חוזרת בתוך ״הפונקציה שלי״ ולהפעיל את כולה בבלוק אחד קצר בכל מקום בתוכנית!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: [
      'בפונקציה שלי: זוז קדימה + קפוץ + הסתובב ימינה',
      'בתוכנית: חזור 3 פעמים ← הפעל פונקציה',
    ],
    proTip: 'ראיתם דפוס שחוזר על עצמו בשלב? בנו אותו פעם אחת בפונקציה וקראו לו שוב ושוב.',
    narrationText:
      'הפונקציה שלי מאפשרת לשמור רצף של פקודות במקום אחד, ולהפעיל את כולן יחד באמצעות בלוק אחד קצר. זהו אחד הסודות הגדולים של מתכנתים מקצועיים.',
  },
  {
    id: 'tile_ice',
    title: 'אריחי קרח מחליקים',
    chapter: 'advanced',
    visualType: 'tile_ice',
    accentColor: '#0284c7',
    unlockLevel: 37,
    worldId: 'glacier',
    worldLabel: 'עולם 4 · קרחון הקסם',
    kidExplanation:
      'כשקודי דורך על אריח קרח חלק, הוא ממשיך להחליק קדימה באותו כיוון עד שהוא מגיע לרצפה רגילה או נעצר לפני מכשול!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['צעד אחד על הקרח ← החלקה מהירה לאורך כל המסלול'],
    proTip: 'צעד אחד חכם על קרח יכול לחסוך 4 צעדים רגילים ולעזור להשיג 3 כוכבים.',
    narrationText:
      'אריחי הקרח חלקלקים במיוחד. כשקודי נכנס לאריח קרח, הוא מחליק קדימה ברצף עד שהוא מגיע לרצפה רגילה או לקיר.',
  },
  {
    id: 'tile_teleport',
    title: 'שערי טלפורט (פורטל)',
    chapter: 'advanced',
    visualType: 'tile_teleport',
    accentColor: '#9333ea',
    unlockLevel: 41,
    worldId: 'glacier',
    worldLabel: 'עולם 4 · קרחון הקסם',
    kidExplanation:
      'זוג שערים זוהרים באותו צבע: כשקודי נכנס לשער אחד הוא משתגר מיידית אל השער התאום שלו בצד השני של המפה!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['זוז לתוך הפורטל הסגול ← הופעה מיידית בפורטל התאום'],
    proTip: 'קודי שומר על הכיוון שאליו הוא פנה גם אחרי השיגור — תכננו את הצעד הבא בהתאם.',
    narrationText:
      'שערי הטלפורט מגיעים בזוגות באותו הצבע. כשקודי דורך על שער אחד הוא משתגר מיד אל השער השני ושומר על כיוון ההליכה שלו.',
  },
  {
    id: 'tile_switch',
    title: 'מתגים ושערים נעולים',
    chapter: 'advanced',
    visualType: 'tile_switch',
    accentColor: '#e11d48',
    unlockLevel: 29,
    worldId: 'citadel',
    worldLabel: 'עולם 3 · מצודת החיישנים',
    kidExplanation:
      'שערים נעולים חוסמים את המעבר עד שקודי דורך על כפתור המתג הכתום. ברגע שלוחצים על המתג — כל השערים נפתחים!',
    exampleLabel: 'דוגמה קצרה',
    exampleSteps: ['הגיעו למתג הכתום ← השערים נפתחים ← המשיכו אל הדגל'],
    proTip: 'חפשו את המתג במפה לפני שמתחילים לבנות את התוכנית, ותכננו מסלול שעובר דרכו קודם.',
    narrationText:
      'מתגים פותחים שערים נעולים במפה. הובילו את קודי לדרוך על המתג הכתום כדי לפתוח את השער ולהמשיך ליעד.',
  },
];

export interface CodeBookDiscoverySummary {
  discoveredCount: number;
  totalCount: number;
  entriesWithStatus: Array<CodeBookEntry & { isDiscovered: boolean }>;
}

export function computeCodeBookDiscovery(
  highestUnlockedLevel: number
): CodeBookDiscoverySummary {
  const safeLevel = Math.max(1, highestUnlockedLevel);
  const entriesWithStatus = CODE_BOOK_ENTRIES.map((entry) => ({
    ...entry,
    isDiscovered: entry.unlockLevel <= safeLevel,
  }));
  const discoveredCount = entriesWithStatus.filter((e) => e.isDiscovered).length;

  return {
    discoveredCount,
    totalCount: CODE_BOOK_ENTRIES.length,
    entriesWithStatus,
  };
}
