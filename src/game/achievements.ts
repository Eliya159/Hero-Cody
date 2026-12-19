import { AchievementDef, CodeBlock, PlayerProgress } from './types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_win',
    title: 'צעד ראשון בקוד',
    description: 'סיימתם את השלב הראשון שלכם בהצלחה',
    color: '#0ea5e9',
    icon: 'star',
  },
  {
    id: 'three_stars_3',
    title: 'אלוף הדיוק',
    description: 'השגתם 3 כוכבים ב-3 שלבים שונים',
    color: '#f59e0b',
    icon: 'trophy',
  },
  {
    id: 'loop_master',
    title: 'חכם הלולאות',
    description: 'פתרתם שלב בעזרת בלוק חזור על פעולה',
    color: '#8b5cf6',
    icon: 'loop',
  },
  {
    id: 'daily_day1',
    title: 'מתחיל יום בחיוך',
    description: 'השלמתם את האתגר היומי הראשון שלכם',
    color: '#10b981',
    icon: 'calendar',
  },
  {
    id: 'daily_streak3',
    title: 'שלושה ימים ברצף',
    description: 'שיחקתם והשלמתם אתגר יומי 3 ימים ברציפות',
    color: '#f97316',
    icon: 'flame',
  },
  {
    id: 'daily_streak7',
    title: 'שיאן השבוע',
    description: 'רצף מדהים של 7 ימים באתגר היומי',
    color: '#e11d48',
    icon: 'award',
  },
  {
    id: 'creator_first',
    title: 'אדריכל המפות',
    description: 'יצרתם ושמרתם שלב אישי ראשון ביוצר השלבים',
    color: '#14b8a6',
    icon: 'hammer',
  },
  {
    id: 'collector_6',
    title: 'אספן הסטייל',
    description: 'פתחתם 6 אביזרי לבוש או חיות מלוות לקודי',
    color: '#ec4899',
    icon: 'sparkles',
  },
  {
    id: 'fn_master',
    title: 'בונה הפונקציות',
    description: 'השלמתם שלב בעזרת בלוק הפעל פונקציה',
    color: '#4f46e5',
    icon: 'puzzle',
  },
  {
    id: 'glacier_hero',
    title: 'כובש פסגות הקרח',
    description: 'סיימתם בהצלחה את שלב 48 בעולם הקרח והטלפורט',
    color: '#0891b2',
    icon: 'snowflake',
  },
  {
    id: 'jungle_master',
    title: 'חוקר ג׳ונגל הפונקציות',
    description: 'סיימתם בהצלחה את שלב 60 בג׳ונגל הפונקציות',
    color: '#15803d',
    icon: 'compass',
  },
  {
    id: 'if_else_pro',
    title: 'אלוף ההחלטות',
    description: 'פתרתם שלב בעזרת בלוק הפיצול "אם מכשול / אחרת"',
    color: '#ea580c',
    icon: 'sun',
  },
  {
    id: 'canyon_master',
    title: 'סייר קניון ההחלטות',
    description: 'סיימתם בהצלחה את שלב 72 בקניון ההחלטות',
    color: '#c2410c',
    icon: 'sun',
  },
  {
    id: 'coral_master',
    title: 'צוללן השונית',
    description: 'סיימתם בהצלחה את שלב 84 בשונית האלמוגים',
    color: '#0d9488',
    icon: 'waves',
  },
  {
    id: 'clockwork_master',
    title: 'שען המגדל',
    description: 'סיימתם בהצלחה את שלב 96 במגדל השעונים',
    color: '#b45309',
    icon: 'cog',
  },
  {
    id: 'until_goal_pro',
    title: 'נווט אוטונומי',
    description: 'פתרתם שלב בעזרת לולאת "עד השער"',
    color: '#6d28d9',
    icon: 'rocket',
  },
  {
    id: 'nebula_master',
    title: 'חלוץ הערפילית',
    description: 'סיימתם בהצלחה את שלב 108 בערפילית הכוכבים',
    color: '#7c3aed',
    icon: 'rocket',
  },
  {
    id: 'grand_master',
    title: 'אמן האלגוריתמים האגדי',
    description: 'כבשתם את כל 10 העולמות וסיימתם את שלב 120!',
    color: '#e11d48',
    icon: 'crown',
  },
  {
    id: 'bug_detective',
    title: 'בלש הבאגים',
    description: 'מצאתם ותיקנתם 3 באגים במצב "מצא את הבאג"',
    color: '#f43f5e',
    icon: 'bug',
  },
  {
    id: 'bug_master',
    title: 'מחסל הבאגים האגדי',
    description: 'פתרתם את כל 10 משימות הבלשות ב"מצא את הבאג"!',
    color: '#be123c',
    icon: 'bug',
  },
];

function programUsesType(blocks: CodeBlock[], targetType: CodeBlock['type']): boolean {
  for (const b of blocks) {
    if (b.type === targetType) return true;
    if (b.children && programUsesType(b.children, targetType)) return true;
    if (b.elseChildren && programUsesType(b.elseChildren, targetType)) return true;
  }
  return false;
}

export function evaluateAchievements(
  progress: PlayerProgress,
  todayKey: string,
  context?: { wonProgram?: CodeBlock[] }
): { updated: Record<string, string>; newlyUnlockedIds: string[] } {
  const existing = { ...progress.unlockedAchievements };
  const newlyUnlockedIds: string[] = [];

  const grant = (id: string, condition: boolean) => {
    if (condition && !existing[id]) {
      existing[id] = todayKey;
      newlyUnlockedIds.push(id);
    }
  };

  const completedList = Object.values(progress.completedLevels);
  const wonCount = completedList.filter((r) => r.stars > 0).length;
  const threeStarCount = completedList.filter((r) => r.stars === 3).length;

  grant('first_win', wonCount >= 1);
  grant('three_stars_3', threeStarCount >= 3);
  grant(
    'loop_master',
    Boolean(context?.wonProgram && programUsesType(context.wonProgram, 'loop'))
  );
  grant('daily_day1', progress.daily.totalCompleted >= 1);
  grant('daily_streak3', progress.daily.bestStreak >= 3);
  grant('daily_streak7', progress.daily.bestStreak >= 7);
  grant('creator_first', progress.customLevels.length >= 1);
  grant(
    'collector_6',
    progress.unlockedAccessories.length + progress.unlockedPets.length >= 6
  );
  grant(
    'fn_master',
    Boolean(context?.wonProgram && programUsesType(context.wonProgram, 'call_fn'))
  );
  grant('glacier_hero', (progress.completedLevels[48]?.stars ?? 0) > 0);
  grant('jungle_master', (progress.completedLevels[60]?.stars ?? 0) > 0);
  grant(
    'if_else_pro',
    Boolean(context?.wonProgram && programUsesType(context.wonProgram, 'if_else'))
  );
  grant('canyon_master', (progress.completedLevels[72]?.stars ?? 0) > 0);
  grant('coral_master', (progress.completedLevels[84]?.stars ?? 0) > 0);
  grant('clockwork_master', (progress.completedLevels[96]?.stars ?? 0) > 0);
  grant(
    'until_goal_pro',
    Boolean(context?.wonProgram && programUsesType(context.wonProgram, 'until_goal'))
  );
  grant('nebula_master', (progress.completedLevels[108]?.stars ?? 0) > 0);
  grant('grand_master', (progress.completedLevels[120]?.stars ?? 0) > 0);

  const fixedBugsCount = Object.keys(progress.completedBugHunts ?? {}).length;
  grant('bug_detective', fixedBugsCount >= 3);
  grant('bug_master', fixedBugsCount >= 10);

  return { updated: existing, newlyUnlockedIds };
}
