import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatTutorialTime,
  getIntroSceneAtTime,
  INTRO_SCENES,
  TOTAL_INTRO_DURATION_MS,
} from './introTutorial';
import {
  addProfile,
  createProfilesStoreFromLegacy,
  deleteProfile,
  getActiveProfile,
  MAX_PROFILES,
  normalizeProfilesStore,
  PROFILE_AVATAR_COLORS,
  switchProfile,
  updateActiveProfileProgress,
  updateProfileMeta,
} from './profiles';

test('Multi-player profiles migrate legacy progress without losing stars or interrupting veteran players', () => {
  const legacyStore = createProfilesStoreFromLegacy({
    completedLevels: { 1: { stars: 3, bestBlocks: 2 }, 2: { stars: 2, bestBlocks: 4 } },
    highestUnlockedLevel: 3,
    playerName: 'נועה',
  });

  assert.equal(legacyStore.profiles.length, 1);
  const active = getActiveProfile(legacyStore);
  assert.equal(active.name, 'נועה');
  assert.equal(active.progress.highestUnlockedLevel, 3);
  assert.equal(active.progress.completedLevels[1].stars, 3);
  assert.equal(active.progress.hasSeenIntroVideo, true, 'Veteran players should not be forced into first-time intro video');

  // Fresh player with no prior history should see intro video
  const freshStore = createProfilesStoreFromLegacy(null);
  assert.equal(getActiveProfile(freshStore).progress.hasSeenIntroVideo, false);
});

test('Profiles support create, switch, isolated progress, edit, delete safety, and MAX_PROFILES cap', () => {
  let store = createProfilesStoreFromLegacy(null);
  const firstId = store.activeProfileId;

  // Reject empty/whitespace profile name
  const emptyRes = addProfile(store, '   ', 'emerald');
  assert.equal(emptyRes.created, null);
  assert.ok(emptyRes.error);

  // Add second profile (sibling)
  const addRes = addProfile(store, 'דניאל', 'emerald');
  assert.ok(addRes.created);
  store = addRes.store;
  assert.equal(store.profiles.length, 2);
  assert.equal(store.activeProfileId, addRes.created.id);
  assert.equal(getActiveProfile(store).progress.playerName, 'דניאל');
  assert.equal(getActiveProfile(store).progress.hasSeenIntroVideo, false);

  // Progress update on Daniel does not leak into Profile 1
  store = updateActiveProfileProgress(store, (prev) => ({
    ...prev,
    highestUnlockedLevel: 5,
    completedLevels: { 1: { stars: 3, bestBlocks: 2 } },
  }));
  assert.equal(getActiveProfile(store).progress.highestUnlockedLevel, 5);

  // Switch back to Profile 1 -> still at level 1
  store = switchProfile(store, firstId);
  assert.equal(store.activeProfileId, firstId);
  assert.equal(getActiveProfile(store).progress.highestUnlockedLevel, 1);

  // Edit profile name & color
  store = updateProfileMeta(store, firstId, { name: 'מאיה', avatarColor: 'violet' });
  assert.equal(getActiveProfile(store).name, 'מאיה');
  assert.equal(getActiveProfile(store).avatarColor, 'violet');
  assert.equal(getActiveProfile(store).progress.playerName, 'מאיה');

  // Fill up to MAX_PROFILES
  while (store.profiles.length < MAX_PROFILES) {
    const color = PROFILE_AVATAR_COLORS[store.profiles.length % PROFILE_AVATAR_COLORS.length].id;
    const res = addProfile(store, `תלמיד ${store.profiles.length + 1}`, color);
    assert.ok(res.created);
    store = res.store;
  }
  assert.equal(store.profiles.length, MAX_PROFILES);

  // Exceeding MAX_PROFILES is rejected cleanly
  const overflow = addProfile(store, 'שחקן מיותר', 'rose');
  assert.equal(overflow.created, null);
  assert.ok(overflow.error);

  // Delete down to 1 profile; deleting the last remaining profile is blocked
  while (store.profiles.length > 1) {
    const idToRemove = store.activeProfileId;
    const delRes = deleteProfile(store, idToRemove);
    assert.equal(delRes.deleted, true);
    store = delRes.store;
    assert.ok(store.profiles.some((p) => p.id === store.activeProfileId));
  }
  const blockedDelete = deleteProfile(store, store.activeProfileId);
  assert.equal(blockedDelete.deleted, false);
  assert.equal(blockedDelete.store.profiles.length, 1);

  // Normalization recovers cleanly from malformed storage
  const recovered = normalizeProfilesStore({ bad: true });
  assert.equal(recovered.profiles.length, 1);
});

test('Intro tutorial timeline maps timestamps accurately across all 4 chapters and formats clock', () => {
  assert.equal(INTRO_SCENES.length, 4);
  assert.equal(TOTAL_INTRO_DURATION_MS, 24000);

  const start = getIntroSceneAtTime(0);
  assert.equal(start.scene.id, 'meet_kodi');
  assert.equal(start.sceneIndex, 0);
  assert.ok(start.subtitleText.includes('קודי'));

  const second = getIntroSceneAtTime(7500);
  assert.equal(second.scene.id, 'build_blocks');
  assert.equal(second.sceneIndex, 1);

  const third = getIntroSceneAtTime(15500);
  assert.equal(third.scene.id, 'run_collect');
  assert.equal(third.sceneIndex, 2);

  const end = getIntroSceneAtTime(99999);
  assert.equal(end.scene.id, 'worlds_rewards');
  assert.equal(end.sceneIndex, 3);
  assert.equal(end.sceneProgress, 1);

  assert.equal(formatTutorialTime(0), '0:00');
  assert.equal(formatTutorialTime(12500), '0:12');
  assert.equal(formatTutorialTime(24000), '0:24');
});
