import {
  computeUnlockedAccessories,
  computeUnlockedPets,
  createInitialProgress,
} from './customization';
import {
  PlayerProfile,
  PlayerProgress,
  ProfileAvatarColor,
  ProfilesStore,
} from './types';

export const MAX_PROFILES = 6;

export interface ProfileColorTheme {
  id: ProfileAvatarColor;
  labelHe: string;
  bgClass: string;
  softBgClass: string;
  borderClass: string;
  textClass: string;
  hex: string;
}

export const PROFILE_AVATAR_COLORS: ProfileColorTheme[] = [
  {
    id: 'sky',
    labelHe: 'כחול שמיים',
    bgClass: 'bg-sky-500',
    softBgClass: 'bg-sky-50',
    borderClass: 'border-sky-300',
    textClass: 'text-sky-900',
    hex: '#0ea5e9',
  },
  {
    id: 'emerald',
    labelHe: 'ירוק יער',
    bgClass: 'bg-emerald-500',
    softBgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-300',
    textClass: 'text-emerald-900',
    hex: '#10b981',
  },
  {
    id: 'violet',
    labelHe: 'סגול חלל',
    bgClass: 'bg-violet-500',
    softBgClass: 'bg-violet-50',
    borderClass: 'border-violet-300',
    textClass: 'text-violet-900',
    hex: '#8b5cf6',
  },
  {
    id: 'amber',
    labelHe: 'כתום שמש',
    bgClass: 'bg-amber-500',
    softBgClass: 'bg-amber-50',
    borderClass: 'border-amber-300',
    textClass: 'text-amber-950',
    hex: '#f59e0b',
  },
  {
    id: 'rose',
    labelHe: 'ורוד פטל',
    bgClass: 'bg-rose-500',
    softBgClass: 'bg-rose-50',
    borderClass: 'border-rose-300',
    textClass: 'text-rose-900',
    hex: '#f43f5e',
  },
  {
    id: 'teal',
    labelHe: 'טורקיז אלמוגים',
    bgClass: 'bg-teal-500',
    softBgClass: 'bg-teal-50',
    borderClass: 'border-teal-300',
    textClass: 'text-teal-900',
    hex: '#14b8a6',
  },
];

export function getProfileColorTheme(color: ProfileAvatarColor): ProfileColorTheme {
  return PROFILE_AVATAR_COLORS.find((c) => c.id === color) ?? PROFILE_AVATAR_COLORS[0];
}

export function sanitizeProfileName(raw: string, fallback = 'שחקן 1'): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function normalizeProgress(
  parsed: Partial<PlayerProgress> | null | undefined,
  options?: { inferSeenIntroFromHistory?: boolean }
): PlayerProgress {
  const base = createInitialProgress();
  if (!parsed || typeof parsed !== 'object') {
    return base;
  }

  const completedLevels =
    parsed.completedLevels && typeof parsed.completedLevels === 'object'
      ? parsed.completedLevels
      : base.completedLevels;
  const completedBugHunts =
    parsed.completedBugHunts && typeof parsed.completedBugHunts === 'object'
      ? parsed.completedBugHunts
      : {};

  const hasPriorHistory =
    Object.values(completedLevels).some((r) => (r?.stars ?? 0) > 0) ||
    Object.keys(completedBugHunts).length > 0 ||
    (parsed.highestUnlockedLevel ?? 1) > 1;

  const hasSeenIntroVideo =
    typeof parsed.hasSeenIntroVideo === 'boolean'
      ? parsed.hasSeenIntroVideo
      : options?.inferSeenIntroFromHistory
      ? hasPriorHistory
      : false;

  const merged: PlayerProgress = {
    completedLevels,
    unlockedAccessories: Array.isArray(parsed.unlockedAccessories)
      ? parsed.unlockedAccessories
      : base.unlockedAccessories,
    equipped: {
      hat: parsed.equipped?.hat ?? base.equipped.hat,
      cape: parsed.equipped?.cape ?? base.equipped.cape,
      glasses: parsed.equipped?.glasses ?? base.equipped.glasses,
      tool: parsed.equipped?.tool ?? base.equipped.tool,
    },
    unlockedPets: Array.isArray(parsed.unlockedPets)
      ? parsed.unlockedPets
      : base.unlockedPets,
    equippedPet:
      parsed.equippedPet === undefined ? base.equippedPet : parsed.equippedPet,
    daily: {
      lastCompletedDate: parsed.daily?.lastCompletedDate ?? base.daily.lastCompletedDate,
      currentStreak: parsed.daily?.currentStreak ?? base.daily.currentStreak,
      bestStreak: parsed.daily?.bestStreak ?? base.daily.bestStreak,
      totalCompleted: parsed.daily?.totalCompleted ?? base.daily.totalCompleted,
    },
    unlockedAchievements:
      parsed.unlockedAchievements && typeof parsed.unlockedAchievements === 'object'
        ? parsed.unlockedAchievements
        : base.unlockedAchievements,
    customLevels: Array.isArray(parsed.customLevels) ? parsed.customLevels : [],
    highestUnlockedLevel: Math.max(1, parsed.highestUnlockedLevel ?? 1),
    muted: Boolean(parsed.muted),
    autoNarrate: Boolean(parsed.autoNarrate),
    audioMixer: {
      musicVolume:
        typeof parsed.audioMixer?.musicVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.audioMixer.musicVolume))
          : base.audioMixer.musicVolume,
      musicMuted:
        typeof parsed.audioMixer?.musicMuted === 'boolean'
          ? parsed.audioMixer.musicMuted
          : Boolean(parsed.muted),
      sfxVolume:
        typeof parsed.audioMixer?.sfxVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.audioMixer.sfxVolume))
          : base.audioMixer.sfxVolume,
      sfxMuted:
        typeof parsed.audioMixer?.sfxMuted === 'boolean'
          ? parsed.audioMixer.sfxMuted
          : Boolean(parsed.muted),
      narrationVolume:
        typeof parsed.audioMixer?.narrationVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.audioMixer.narrationVolume))
          : base.audioMixer.narrationVolume,
      narrationMuted:
        typeof parsed.audioMixer?.narrationMuted === 'boolean'
          ? parsed.audioMixer.narrationMuted
          : Boolean(parsed.muted),
    },
    completedBugHunts,
    playerName: typeof parsed.playerName === 'string' ? parsed.playerName.slice(0, 40) : '',
    hasSeenIntroVideo,
  };

  merged.unlockedAccessories = computeUnlockedAccessories(merged);
  merged.unlockedPets = computeUnlockedPets(merged);
  return merged;
}

export function createDefaultProfile(
  overrides?: Partial<Pick<PlayerProfile, 'id' | 'name' | 'avatarColor' | 'progress'>>
): PlayerProfile {
  const id = overrides?.id ?? `prof_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const name = sanitizeProfileName(overrides?.name ?? 'שחקן 1', 'שחקן 1');
  const avatarColor: ProfileAvatarColor = overrides?.avatarColor ?? 'sky';
  const baseProgress = overrides?.progress ?? createInitialProgress();
  const progress: PlayerProgress = {
    ...baseProgress,
    playerName: baseProgress.playerName.trim() ? baseProgress.playerName : name === 'שחקן 1' ? '' : name,
  };
  return {
    id,
    name,
    avatarColor,
    createdAt: new Date().toISOString().slice(0, 10),
    progress,
  };
}

export function createProfilesStoreFromLegacy(
  legacyProgress?: Partial<PlayerProgress> | null
): ProfilesStore {
  const normalized = normalizeProgress(legacyProgress, {
    inferSeenIntroFromHistory: true,
  });
  const initialName = normalized.playerName.trim() || 'שחקן 1';
  const profile = createDefaultProfile({
    id: 'prof_primary',
    name: initialName,
    avatarColor: 'sky',
    progress: normalized,
  });
  return {
    version: 2,
    activeProfileId: profile.id,
    profiles: [profile],
  };
}

export function normalizeProfilesStore(raw: unknown): ProfilesStore {
  if (!raw || typeof raw !== 'object') {
    return createProfilesStoreFromLegacy(null);
  }
  const candidate = raw as Partial<ProfilesStore>;
  if (!Array.isArray(candidate.profiles) || candidate.profiles.length === 0) {
    return createProfilesStoreFromLegacy(null);
  }

  const validColors = new Set<ProfileAvatarColor>(PROFILE_AVATAR_COLORS.map((c) => c.id));
  const seenIds = new Set<string>();
  const profiles: PlayerProfile[] = [];

  for (let i = 0; i < candidate.profiles.length && profiles.length < MAX_PROFILES; i++) {
    const item = candidate.profiles[i];
    if (!item || typeof item !== 'object') continue;
    const rawId = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `prof_${i + 1}`;
    const id = seenIds.has(rawId) ? `${rawId}_${i + 1}` : rawId;
    seenIds.add(id);

    const avatarColor: ProfileAvatarColor = validColors.has(item.avatarColor)
      ? item.avatarColor
      : PROFILE_AVATAR_COLORS[i % PROFILE_AVATAR_COLORS.length].id;
    const name = sanitizeProfileName(item.name ?? '', `שחקן ${i + 1}`);
    const progress = normalizeProgress(item.progress, { inferSeenIntroFromHistory: true });

    profiles.push({
      id,
      name,
      avatarColor,
      createdAt:
        typeof item.createdAt === 'string' && item.createdAt.length > 0
          ? item.createdAt
          : new Date().toISOString().slice(0, 10),
      progress,
    });
  }

  if (profiles.length === 0) {
    return createProfilesStoreFromLegacy(null);
  }

  const activeExists = profiles.some((p) => p.id === candidate.activeProfileId);
  return {
    version: 2,
    activeProfileId: activeExists ? candidate.activeProfileId! : profiles[0].id,
    profiles,
  };
}

export function getActiveProfile(store: ProfilesStore): PlayerProfile {
  return store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0];
}

export function addProfile(
  store: ProfilesStore,
  name: string,
  avatarColor: ProfileAvatarColor
): { store: ProfilesStore; created: PlayerProfile | null; error?: string } {
  if (store.profiles.length >= MAX_PROFILES) {
    return {
      store,
      created: null,
      error: `אפשר ליצור עד ${MAX_PROFILES} פרופילי שחקנים במכשיר אחד.`,
    };
  }

  const trimmed = name.trim().replace(/\s+/g, ' ').slice(0, 24);
  if (!trimmed) {
    return {
      store,
      created: null,
      error: 'הקלידו שם לשחקן החדש.',
    };
  }

  const freshProgress = createInitialProgress();
  freshProgress.playerName = trimmed;
  freshProgress.hasSeenIntroVideo = false;

  const created = createDefaultProfile({
    name: trimmed,
    avatarColor,
    progress: freshProgress,
  });

  return {
    store: {
      ...store,
      activeProfileId: created.id,
      profiles: [...store.profiles, created],
    },
    created,
  };
}

export function switchProfile(store: ProfilesStore, profileId: string): ProfilesStore {
  if (!store.profiles.some((p) => p.id === profileId)) return store;
  if (store.activeProfileId === profileId) return store;
  return {
    ...store,
    activeProfileId: profileId,
  };
}

export function updateProfileMeta(
  store: ProfilesStore,
  profileId: string,
  updates: { name?: string; avatarColor?: ProfileAvatarColor }
): ProfilesStore {
  return {
    ...store,
    profiles: store.profiles.map((p) => {
      if (p.id !== profileId) return p;
      const nextName =
        updates.name !== undefined ? sanitizeProfileName(updates.name, p.name) : p.name;
      const nextColor = updates.avatarColor ?? p.avatarColor;
      return {
        ...p,
        name: nextName,
        avatarColor: nextColor,
        progress: {
          ...p.progress,
          playerName: nextName,
        },
      };
    }),
  };
}

export function updateActiveProfileProgress(
  store: ProfilesStore,
  updater: (prev: PlayerProgress) => PlayerProgress
): ProfilesStore {
  return {
    ...store,
    profiles: store.profiles.map((p) => {
      if (p.id !== store.activeProfileId) return p;
      const nextProgress = updater(p.progress);
      // Sync certificate playerName back to profile name if user customized it on a default slot
      const syncedName =
        nextProgress.playerName.trim().length > 0 && p.name === 'שחקן 1'
          ? sanitizeProfileName(nextProgress.playerName, p.name)
          : p.name;
      return {
        ...p,
        name: syncedName,
        progress: nextProgress,
      };
    }),
  };
}

export function deleteProfile(
  store: ProfilesStore,
  profileId: string
): { store: ProfilesStore; deleted: boolean } {
  if (store.profiles.length <= 1) {
    return { store, deleted: false };
  }
  const nextProfiles = store.profiles.filter((p) => p.id !== profileId);
  if (nextProfiles.length === store.profiles.length) {
    return { store, deleted: false };
  }
  const nextActiveId =
    store.activeProfileId === profileId ? nextProfiles[0].id : store.activeProfileId;

  return {
    store: {
      ...store,
      activeProfileId: nextActiveId,
      profiles: nextProfiles,
    },
    deleted: true,
  };
}
