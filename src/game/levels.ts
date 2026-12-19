import { LevelDef, WorldId } from './types';
import { WORLDS_1_TO_5 } from './worlds1to5';
import { WORLDS_6_TO_10 } from './worlds6to10';

export interface WorldMeta {
  id: WorldId;
  order: number;
  name: string;
  subtitle: string;
  conceptFocus: string;
  bgImage: string;
  accentColor: string;
  floorColor: string;
  floorBorder: string;
}

export const WORLD_LIST: WorldMeta[] = [
  {
    id: 'meadow',
    order: 1,
    name: 'עמק הצעדים',
    subtitle: 'יסודות הרצף, פניות וקפיצות מעל מכשולים',
    conceptFocus: 'רצף וכיוונים',
    bgImage: './src/assets/images/world_meadow_bg_1797580365537.jpg',
    accentColor: '#16a34a',
    floorColor: '#dcfce7',
    floorBorder: '#86efac',
  },
  {
    id: 'bridge',
    order: 2,
    name: 'גשר הלולאות',
    subtitle: 'זיהוי דפוסים וחזרות חכמות עם לולאות',
    conceptFocus: 'לולאות חזור',
    bgImage: './src/assets/images/world_bridge_bg_1797580365628.jpg',
    accentColor: '#0284c7',
    floorColor: '#e0f2fe',
    floorBorder: '#7dd3fc',
  },
  {
    id: 'citadel',
    order: 3,
    name: 'מבצר התנאים',
    subtitle: 'סיבתיות, מתגים, שערים וחיישן "אם יש מכשול"',
    conceptFocus: 'תנאים וסיבתיות',
    bgImage: './src/assets/images/world_citadel_bg_1797580367813.jpg',
    accentColor: '#7c3aed',
    floorColor: '#ede9fe',
    floorBorder: '#c4b5fd',
  },
  {
    id: 'glacier',
    order: 4,
    name: 'פסגות הקרח והטלפורט',
    subtitle: 'פיזיקת החלקה על קרח ושערי שיגור קוונטיים',
    conceptFocus: 'קרח וטלפורט',
    bgImage: './src/assets/images/world_glacier_bg_1797597084511.jpg',
    accentColor: '#0891b2',
    floorColor: '#ecfeff',
    floorBorder: '#67e8f9',
  },
  {
    id: 'jungle',
    order: 5,
    name: 'ג׳ונגל הפונקציות',
    subtitle: 'פירוק בעיות ובניית תת-שגרות עם "הפונקציה שלי"',
    conceptFocus: 'פונקציות',
    bgImage: './src/assets/images/world_jungle_bg_1797598662496.jpg',
    accentColor: '#15803d',
    floorColor: '#ecfccb',
    floorBorder: '#84cc16',
  },
  {
    id: 'canyon',
    order: 6,
    name: 'קניון ההחלטות',
    subtitle: 'פיצול לוגי דו-כיווני בעזרת בלוק "אם מכשול / אחרת"',
    conceptFocus: 'אם / אחרת',
    bgImage: './src/assets/images/world_canyon_bg_1797699347780.jpg',
    accentColor: '#ea580c',
    floorColor: '#ffedd5',
    floorBorder: '#fdba74',
  },
  {
    id: 'coral',
    order: 7,
    name: 'שונית האלמוגים',
    subtitle: 'תנועה דינמית באורכים משתנים עם לולאת "כל עוד פנוי"',
    conceptFocus: 'כל עוד פנוי',
    bgImage: './src/assets/images/world_coral_bg_1797699344425.jpg',
    accentColor: '#0d9488',
    floorColor: '#ccfbf1',
    floorBorder: '#5eead4',
  },
  {
    id: 'clockwork',
    order: 8,
    name: 'מגדל השעונים',
    subtitle: 'חיישן "אם יש קיר לפניי" ולולאות מקוננות',
    conceptFocus: 'חיישן קיר',
    bgImage: './src/assets/images/world_clockwork_bg_1797699346085.jpg',
    accentColor: '#b45309',
    floorColor: '#fef3c7',
    floorBorder: '#fcd34d',
  },
  {
    id: 'nebula',
    order: 9,
    name: 'ערפילית הכוכבים',
    subtitle: 'ניווט אוטונומי חכם בעזרת לולאת "עד השער"',
    conceptFocus: 'עד השער',
    bgImage: './src/assets/images/world_nebula_bg_1797699350423.jpg',
    accentColor: '#6d28d9',
    floorColor: '#f3e8ff',
    floorBorder: '#d8b4fe',
  },
  {
    id: 'core',
    order: 10,
    name: 'ליבת האלגוריתמים',
    subtitle: 'אתגר האמן הגדול — שילוב כל כוחות התכנות יחד',
    conceptFocus: 'מאסטר הקוד',
    bgImage: './src/assets/images/world_core_bg_1797699346596.jpg',
    accentColor: '#e11d48',
    floorColor: '#ffe4e6',
    floorBorder: '#fda4af',
  },
];

export const WORLDS: Record<WorldId, WorldMeta> = WORLD_LIST.reduce(
  (acc, world) => {
    acc[world.id] = world;
    return acc;
  },
  {} as Record<WorldId, WorldMeta>
);

export const LEVELS: LevelDef[] = [...WORLDS_1_TO_5, ...WORLDS_6_TO_10];
