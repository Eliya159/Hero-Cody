import { createInitialProgress } from '../game/customization';
import {
  createProfilesStoreFromLegacy,
  getActiveProfile,
  normalizeProfilesStore,
  normalizeProgress,
  updateActiveProfileProgress,
} from '../game/profiles';
import { PlayerProgress, ProfilesStore } from '../game/types';

export const LEGACY_STORAGE_KEY = 'kodi_hero_progress_v1';
export const PROFILES_STORAGE_KEY = 'kodi_hero_profiles_v2';

export function loadProfilesStore(): ProfilesStore {
  if (typeof window === 'undefined') {
    return createProfilesStoreFromLegacy(null);
  }
  try {
    const rawV2 = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (rawV2) {
      return normalizeProfilesStore(JSON.parse(rawV2));
    }

    // Seamless one-time migration from legacy single-player storage
    const rawLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawLegacy) {
      const legacyParsed = JSON.parse(rawLegacy) as Partial<PlayerProgress>;
      const migrated = createProfilesStoreFromLegacy(legacyParsed);
      saveProfilesStore(migrated);
      return migrated;
    }

    return createProfilesStoreFromLegacy(null);
  } catch {
    return createProfilesStoreFromLegacy(null);
  }
}

export function saveProfilesStore(store: ProfilesStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') {
    return createInitialProgress();
  }
  try {
    const store = loadProfilesStore();
    return getActiveProfile(store).progress;
  } catch {
    return normalizeProgress(null);
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    const store = loadProfilesStore();
    const next = updateActiveProfileProgress(store, () => progress);
    saveProfilesStore(next);
  } catch {
    // Ignore storage quota errors silently
  }
}
