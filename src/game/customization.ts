import {
  AccessoryItem,
  AccessorySlot,
  CompanionPet,
  EvolutionStage,
  PetId,
  PlayerProgress,
} from './types';

export const EVOLUTION_STAGES: EvolutionStage[] = [
  {
    stage: 1,
    title: 'חניך סקרן',
    subtitle: 'צעד ראשון בעולם הקוד',
    minStars: 0,
    auraColor: '#38bdf8',
    armorColor: '#0284c7',
  },
  {
    stage: 2,
    title: 'סייר לוגי',
    subtitle: 'שולט בכיוונים ובמסלולים',
    minStars: 6,
    auraColor: '#34d399',
    armorColor: '#059669',
  },
  {
    stage: 3,
    title: 'אביר הקוד',
    subtitle: 'אלוף הלולאות והתבניות',
    minStars: 24,
    auraColor: '#a78bfa',
    armorColor: '#7c3aed',
  },
  {
    stage: 4,
    title: 'אמן האלגוריתמים',
    subtitle: 'מאסטר הלוגיקה של הממלכה',
    minStars: 60,
    auraColor: '#fbbf24',
    armorColor: '#d97706',
  },
];

export const ACCESSORIES: AccessoryItem[] = [
  // Starter items (unlocked from beginning so kids can customize immediately)
  {
    id: 'hat_explorer_cap',
    slot: 'hat',
    name: 'כובע מצחייה כתום',
    description: 'כובע הרפתקנים שמח לתחילת המסע',
    unlockType: 'starter',
    unlockValue: 0,
    accentColor: '#f97316',
  },
  {
    id: 'cape_leaf_pack',
    slot: 'cape',
    name: 'גלימת העלים',
    description: 'גלימה ירוקה קלילה מעמק הצעדים',
    unlockType: 'starter',
    unlockValue: 0,
    accentColor: '#22c55e',
  },

  // Campaign Level & Star Unlocks (120 levels across 10 worlds)
  {
    id: 'glasses_sun',
    slot: 'glasses',
    name: 'משקפי שמש מגניבים',
    description: 'נפתח בסיום שלב 1',
    unlockType: 'level',
    unlockValue: 1,
    accentColor: '#0ea5e9',
  },
  {
    id: 'tool_compass',
    slot: 'tool',
    name: 'מצפן האור',
    description: 'נפתח בסיום שלב 2',
    unlockType: 'level',
    unlockValue: 2,
    accentColor: '#eab308',
  },
  {
    id: 'hat_bunny_ears',
    slot: 'hat',
    name: 'אוזני קפיצה',
    description: 'נפתח בסיום שלב 12 — עמק הצעדים',
    unlockType: 'level',
    unlockValue: 12,
    accentColor: '#ec4899',
  },
  {
    id: 'cape_sky_wings',
    slot: 'cape',
    name: 'כנפי רוח',
    description: 'נפתח עם 9 כוכבים',
    unlockType: 'stars',
    unlockValue: 9,
    accentColor: '#38bdf8',
  },
  {
    id: 'glasses_cyber',
    slot: 'glasses',
    name: 'משקף לוגיקה זוהר',
    description: 'נפתח בסיום שלב 14',
    unlockType: 'level',
    unlockValue: 14,
    accentColor: '#06b6d4',
  },
  {
    id: 'tool_loop_wand',
    slot: 'tool',
    name: 'שרביט הלולאות',
    description: 'נפתח בסיום שלב 24 — גשר הלולאות',
    unlockType: 'level',
    unlockValue: 24,
    accentColor: '#8b5cf6',
  },
  {
    id: 'hat_knight_helm',
    slot: 'hat',
    name: 'קסדת אביר הקוד',
    description: 'נפתח עם 30 כוכבים',
    unlockType: 'stars',
    unlockValue: 30,
    accentColor: '#6366f1',
  },
  {
    id: 'cape_star_cloak',
    slot: 'cape',
    name: 'גלימת הכוכבים',
    description: 'נפתח בסיום שלב 26',
    unlockType: 'level',
    unlockValue: 26,
    accentColor: '#a855f7',
  },
  {
    id: 'tool_prism_shield',
    slot: 'tool',
    name: 'מגן הפריזמה',
    description: 'נפתח בסיום שלב 27',
    unlockType: 'level',
    unlockValue: 27,
    accentColor: '#14b8a6',
  },
  {
    id: 'hat_master_crown',
    slot: 'hat',
    name: 'כתר האלגוריתמים',
    description: 'נפתח בסיום שלב 36 — מבצר התנאים',
    unlockType: 'level',
    unlockValue: 36,
    accentColor: '#f59e0b',
  },
  {
    id: 'hat_glacier_tiara',
    slot: 'hat',
    name: 'כתר הקרחון',
    description: 'נפתח בסיום שלב 48 — פסגות הקרח',
    unlockType: 'level',
    unlockValue: 48,
    accentColor: '#06b6d4',
  },
  {
    id: 'hat_jungle_explorer',
    slot: 'hat',
    name: 'כובע חוקר הג׳ונגל',
    description: 'נפתח בסיום שלב 60 — ג׳ונגל הפונקציות',
    unlockType: 'level',
    unlockValue: 60,
    accentColor: '#65a30d',
  },
  {
    id: 'glasses_canyon_goggles',
    slot: 'glasses',
    name: 'משקפי קניון ההחלטות',
    description: 'נפתח בסיום שלב 72 — קניון ההחלטות',
    unlockType: 'level',
    unlockValue: 72,
    accentColor: '#ea580c',
  },
  {
    id: 'cape_coral_fins',
    slot: 'cape',
    name: 'סנפירי השונית',
    description: 'נפתח בסיום שלב 84 — שונית האלמוגים',
    unlockType: 'level',
    unlockValue: 84,
    accentColor: '#0d9488',
  },
  {
    id: 'tool_clockwork_key',
    slot: 'tool',
    name: 'מפתח השעונים המוזהב',
    description: 'נפתח בסיום שלב 96 — מגדל השעונים',
    unlockType: 'level',
    unlockValue: 96,
    accentColor: '#d97706',
  },
  {
    id: 'cape_nebula_aurora',
    slot: 'cape',
    name: 'גלימת ערפילית הכוכבים',
    description: 'נפתח בסיום שלב 108 — ערפילית הכוכבים',
    unlockType: 'level',
    unlockValue: 108,
    accentColor: '#7c3aed',
  },
  {
    id: 'hat_algorithm_grand',
    slot: 'hat',
    name: 'נזר אמן האלגוריתמים',
    description: 'נפתח בסיום שלב 120 — ליבת האלגוריתמים!',
    unlockType: 'level',
    unlockValue: 120,
    rare: true,
    accentColor: '#e11d48',
  },

  // Rare Daily & Streak Rewards
  {
    id: 'glasses_starlight',
    slot: 'glasses',
    name: 'משקפי כוכבים נדירים',
    description: 'פרס נדיר: השלמת אתגר יומי ראשון',
    unlockType: 'daily',
    unlockValue: 1,
    rare: true,
    accentColor: '#f59e0b',
  },
  {
    id: 'hat_sun_crown',
    slot: 'hat',
    name: 'כתר השמש היומי',
    description: 'פרס נדיר: רצף של 3 ימים באתגר היומי',
    unlockType: 'streak',
    unlockValue: 3,
    rare: true,
    accentColor: '#fb923c',
  },
  {
    id: 'cape_meteor',
    slot: 'cape',
    name: 'גלימת המטאור',
    description: 'פרס נדיר: רצף של 5 ימים באתגר היומי',
    unlockType: 'streak',
    unlockValue: 5,
    rare: true,
    accentColor: '#e11d48',
  },
  {
    id: 'tool_daily_orb',
    slot: 'tool',
    name: 'שרביט אור הזריחה',
    description: 'פרס נדיר: רצף של 7 ימים באתגר היומי',
    unlockType: 'streak',
    unlockValue: 7,
    rare: true,
    accentColor: '#fbbf24',
  },
];

export const COMPANION_PETS: CompanionPet[] = [
  {
    id: 'pet_owl',
    name: 'פיקסל הינשוף',
    description: 'חבר חכם שתמיד עוקב אחרי הקוד',
    unlockType: 'starter',
    unlockValue: 0,
    accentColor: '#38bdf8',
  },
  {
    id: 'pet_fox',
    name: 'לולו השועל',
    description: 'נפתח בסיום שלב 3',
    unlockType: 'level',
    unlockValue: 3,
    accentColor: '#f97316',
  },
  {
    id: 'pet_dragon',
    name: 'דרקו הדרקון',
    description: 'נדיר! נפתח ברצף 3 ימים או בסיום שלב 24',
    unlockType: 'streak',
    unlockValue: 3,
    accentColor: '#a855f7',
  },
];

export const SLOT_LABELS: Record<AccessorySlot, string> = {
  hat: 'כובעים וקסדות',
  glasses: 'משקפיים',
  cape: 'גלימות וכנפיים',
  tool: 'אביזרי כוח',
};

export function getTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.completedLevels).reduce(
    (sum, rec) => sum + (rec.stars || 0),
    0
  );
}

export function getEvolutionStage(totalStars: number): EvolutionStage {
  let current = EVOLUTION_STAGES[0];
  for (const stage of EVOLUTION_STAGES) {
    if (totalStars >= stage.minStars) {
      current = stage;
    }
  }
  return current;
}

export function getNextEvolutionStage(totalStars: number): EvolutionStage | null {
  return EVOLUTION_STAGES.find((s) => s.minStars > totalStars) ?? null;
}

export function computeUnlockedAccessories(progress: PlayerProgress): string[] {
  const totalStars = getTotalStars(progress);
  const completedSet = new Set(
    Object.entries(progress.completedLevels)
      .filter(([, rec]) => rec.stars > 0)
      .map(([lvlId]) => Number(lvlId))
  );

  const unlocked = new Set<string>(progress.unlockedAccessories);
  for (const item of ACCESSORIES) {
    if (item.unlockType === 'starter') {
      unlocked.add(item.id);
    } else if (item.unlockType === 'level' && completedSet.has(item.unlockValue)) {
      unlocked.add(item.id);
    } else if (item.unlockType === 'stars' && totalStars >= item.unlockValue) {
      unlocked.add(item.id);
    } else if (
      item.unlockType === 'daily' &&
      progress.daily.totalCompleted >= item.unlockValue
    ) {
      unlocked.add(item.id);
    } else if (
      item.unlockType === 'streak' &&
      progress.daily.bestStreak >= item.unlockValue
    ) {
      unlocked.add(item.id);
    }
  }
  return Array.from(unlocked);
}

export function computeUnlockedPets(progress: PlayerProgress): PetId[] {
  const completedSet = new Set(
    Object.entries(progress.completedLevels)
      .filter(([, rec]) => rec.stars > 0)
      .map(([lvlId]) => Number(lvlId))
  );
  const unlocked = new Set<PetId>(progress.unlockedPets);
  for (const pet of COMPANION_PETS) {
    if (pet.unlockType === 'starter') {
      unlocked.add(pet.id);
    } else if (pet.unlockType === 'level' && completedSet.has(pet.unlockValue)) {
      unlocked.add(pet.id);
    } else if (
      pet.unlockType === 'streak' &&
      (progress.daily.bestStreak >= pet.unlockValue || completedSet.has(24))
    ) {
      unlocked.add(pet.id);
    }
  }
  return Array.from(unlocked);
}

export function createInitialProgress(): PlayerProgress {
  return {
    completedLevels: {},
    unlockedAccessories: ['hat_explorer_cap', 'cape_leaf_pack'],
    equipped: {
      hat: 'hat_explorer_cap',
      cape: 'cape_leaf_pack',
      glasses: null,
      tool: null,
    },
    unlockedPets: ['pet_owl'],
    equippedPet: 'pet_owl',
    daily: {
      lastCompletedDate: null,
      currentStreak: 0,
      bestStreak: 0,
      totalCompleted: 0,
    },
    unlockedAchievements: {},
    customLevels: [],
    highestUnlockedLevel: 1,
    muted: false,
    autoNarrate: false,
    audioMixer: {
      musicVolume: 0.45,
      musicMuted: false,
      sfxVolume: 0.85,
      sfxMuted: false,
      narrationVolume: 0.95,
      narrationMuted: false,
    },
    completedBugHunts: {},
    playerName: '',
    hasSeenIntroVideo: false,
  };
}
