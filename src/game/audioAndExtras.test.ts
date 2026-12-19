import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateAchievements } from './achievements';
import { BUG_HUNT_CHALLENGES, cloneBlockTree } from './bugHunt';
import { computeCertificates } from './certificates';
import { createInitialProgress } from './customization';
import { simulateProgram } from './engine';
import { LEVELS, WORLD_LIST } from './levels';
import { midiToFreq, MusicTrackId, WORLD_MUSIC_THEMES } from '../utils/worldMusic';

test('All 10 Bug Hunt missions fail with starter code and win with reference fix', () => {
  assert.equal(BUG_HUNT_CHALLENGES.length, 10, 'Expected exactly 10 Bug Hunt challenges');

  for (const challenge of BUG_HUNT_CHALLENGES) {
    const buggyRun = simulateProgram(
      challenge.level,
      challenge.starterProgram,
      challenge.starterFunctionBody ?? []
    );
    assert.notEqual(
      buggyRun.outcome,
      'win',
      `Starter program for ${challenge.id} (${challenge.title}) should fail, but it won!`
    );

    const fixedRun = simulateProgram(
      challenge.level,
      challenge.referenceFix,
      challenge.referenceFixFunction ?? []
    );
    assert.equal(
      fixedRun.outcome,
      'win',
      `Reference fix for ${challenge.id} (${challenge.title}) should win, got ${fixedRun.outcome} (${fixedRun.failReason ?? ''})`
    );
  }
});

test('cloneBlockTree deep-clones nested blocks with fresh unique IDs', () => {
  const challenge = BUG_HUNT_CHALLENGES[7]; // if_else inside loop
  const cloned = cloneBlockTree(challenge.starterProgram);
  assert.equal(cloned.length, challenge.starterProgram.length);
  assert.notEqual(cloned[0].id, challenge.starterProgram[0].id);
  assert.equal(cloned[0].type, 'loop');
  assert.equal(cloned[0].count, challenge.starterProgram[0].count);
  assert.ok(cloned[0].children && cloned[0].children.length === 1);
  assert.notEqual(cloned[0].children![0].id, challenge.starterProgram[0].children![0].id);

  // Mutating clone does not affect original
  cloned[0].count = 9;
  assert.notEqual(challenge.starterProgram[0].count, 9);
});

test('Every world plus title and bug_hunt has a distinct music theme with valid structure', () => {
  const requiredTracks: MusicTrackId[] = [
    'title',
    'bug_hunt',
    ...WORLD_LIST.map((w) => w.id),
  ];

  const instruments = new Set<string>();
  const melodyFingerprints = new Set<string>();

  for (const trackId of requiredTracks) {
    const theme = WORLD_MUSIC_THEMES[trackId];
    assert.ok(theme, `Missing music theme for ${trackId}`);
    assert.ok(theme.titleHe.trim().length > 0, `Empty titleHe for ${trackId}`);
    assert.ok(theme.instrumentLabelHe.trim().length > 0, `Empty instrumentLabelHe for ${trackId}`);
    assert.ok(theme.bpm >= 70 && theme.bpm <= 160, `Out-of-range BPM for ${trackId}`);
    assert.equal(theme.melody.length, 16, `Expected 16 melody steps for ${trackId}`);
    assert.equal(theme.bass.length, 16, `Expected 16 bass steps for ${trackId}`);
    assert.ok(theme.melody.some((n) => n > 0), `Melody has no notes for ${trackId}`);
    assert.ok(theme.bass.some((n) => n > 0), `Bass has no notes for ${trackId}`);

    instruments.add(theme.leadInstrument);
    melodyFingerprints.add(theme.melody.join(','));
  }

  assert.equal(instruments.size, requiredTracks.length, 'Each track should have a unique lead instrument');
  assert.equal(melodyFingerprints.size, requiredTracks.length, 'Each track should have a unique melody');
  assert.equal(Math.round(midiToFreq(69)), 440, 'MIDI 69 (A4) must equal 440Hz');
  assert.equal(Math.round(midiToFreq(81)), 880, 'MIDI 81 (A5) must equal 880Hz');
});

test('computeCertificates unlocks journey certificate after 1 level and world certificate after completing all world levels', () => {
  const initial = createInitialProgress();
  const initialCerts = computeCertificates(initial);
  assert.equal(initialCerts.length, 1 + WORLD_LIST.length);
  assert.ok(initialCerts.every((c) => !c.isUnlocked), 'No certificates should be unlocked initially');

  // Complete level 1 -> journey cert unlocks, meadow stays locked
  const afterOne = {
    ...initial,
    completedLevels: { 1: { stars: 3 as const, bestBlocks: 2 } },
  };
  const certsAfterOne = computeCertificates(afterOne);
  assert.equal(certsAfterOne[0].id, 'journey_explorer');
  assert.equal(certsAfterOne[0].isUnlocked, true);
  assert.equal(certsAfterOne.find((c) => c.worldId === 'meadow')?.isUnlocked, false);

  // Complete all meadow levels -> meadow world cert unlocks, bridge stays locked
  const meadowLevels = LEVELS.filter((l) => l.world === 'meadow');
  const completedMeadow: Record<number, { stars: 0 | 1 | 2 | 3; bestBlocks: number }> = {};
  for (const lvl of meadowLevels) {
    completedMeadow[lvl.id] = { stars: 3, bestBlocks: lvl.optimalBlockCount };
  }
  const afterMeadow = {
    ...initial,
    completedLevels: completedMeadow,
  };
  const certsAfterMeadow = computeCertificates(afterMeadow);
  const meadowCert = certsAfterMeadow.find((c) => c.worldId === 'meadow');
  const bridgeCert = certsAfterMeadow.find((c) => c.worldId === 'bridge');

  assert.ok(meadowCert?.isUnlocked, 'Meadow certificate should unlock when all meadow levels are complete');
  assert.equal(meadowCert?.completedCount, meadowLevels.length);
  assert.equal(meadowCert?.starsEarned, meadowLevels.length * 3);
  assert.equal(bridgeCert?.isUnlocked, false, 'Bridge certificate should remain locked');
});

test('Bug Hunt achievements unlock at 3 bugs fixed and 10 bugs fixed', () => {
  const progress = createInitialProgress();

  // Fix 3 bugs -> bug_detective unlocks
  const threeBugs = {
    ...progress,
    completedBugHunts: {
      bug_01_wrong_turn: { fixedAt: '2026-12-18', bestBlocks: 4 },
      bug_02_missing_jump: { fixedAt: '2026-12-18', bestBlocks: 3 },
      bug_03_loop_count: { fixedAt: '2026-12-18', bestBlocks: 2 },
    },
  };
  const eval3 = evaluateAchievements(threeBugs, '2026-12-18');
  assert.ok(eval3.newlyUnlockedIds.includes('bug_detective'));
  assert.ok(!eval3.newlyUnlockedIds.includes('bug_master'));

  // Fix all 10 bugs -> bug_master unlocks too
  const allTen: Record<string, { fixedAt: string; bestBlocks: number }> = {};
  for (const c of BUG_HUNT_CHALLENGES) {
    allTen[c.id] = { fixedAt: '2026-12-18', bestBlocks: c.level.optimalBlockCount };
  }
  const eval10 = evaluateAchievements(
    { ...progress, completedBugHunts: allTen },
    '2026-12-18'
  );
  assert.ok(eval10.newlyUnlockedIds.includes('bug_detective'));
  assert.ok(eval10.newlyUnlockedIds.includes('bug_master'));
});
