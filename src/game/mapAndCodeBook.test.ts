import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD_LIST, WORLDS } from './levels';
import {
  computeSagaMapLayout,
  detectLevelTransitionInfo,
  getActiveWorldForScroll,
  MAP_NODE_SAFE_BOTTOM,
  MAP_NODE_SAFE_TOP,
  sampleSagaSegmentPoint,
} from './mapLayout';
import { CODE_BOOK_ENTRIES, computeCodeBookDiscovery } from './codeBook';
import { HebrewNarrator, selectHebrewVoice, SpeechSynthLike } from '../utils/narration';

test('Saga map layout places all 10 World Gates with zero vertical overlap against all 120 level nodes', () => {
  const layout = computeSagaMapLayout(
    LEVELS,
    {
      1: { stars: 3, bestBlocks: 2 },
      2: { stars: 2, bestBlocks: 4 },
      13: { stars: 3, bestBlocks: 3 },
    },
    WORLDS
  );

  assert.equal(layout.nodes.length, LEVELS.length);
  assert.equal(layout.worldBands.length, WORLD_LIST.length);

  // Bottom-to-top ordering: Level 1 has larger yPx (bottom) than Level 120 (top)
  const firstNode = layout.nodes[0];
  const lastNode = layout.nodes[layout.nodes.length - 1];
  assert.equal(firstNode.level.id, 1);
  assert.equal(lastNode.level.id, LEVELS.length);
  assert.ok(firstNode.yPx > lastNode.yPx, 'Level 1 must sit lower on canvas than Level 120');

  // Verify mathematical zero-overlap between EVERY World Gate banner and EVERY level node
  for (const band of layout.worldBands) {
    const gateTop = band.bannerTopPx;
    const gateBottom = band.bannerTopPx + band.bannerHeightPx;

    for (const node of layout.nodes) {
      const nodeTop = node.yPx - MAP_NODE_SAFE_TOP;
      const nodeBottom = node.yPx + MAP_NODE_SAFE_BOTTOM;
      const overlaps = gateTop < nodeBottom && gateBottom > nodeTop;
      assert.equal(
        overlaps,
        false,
        `World gate "${band.world.id}" [${gateTop}, ${gateBottom}] overlaps level ${node.level.id} [${nodeTop}, ${nodeBottom}]`
      );
    }
  }

  // Verify per-world progress statistics
  const world1 = layout.worldBands.find((b) => b.world.id === 'meadow');
  const world2 = layout.worldBands.find((b) => b.world.id === 'bridge');
  assert.ok(world1 && world2);
  assert.equal(world1.stats.completedCount, 2);
  assert.equal(world1.stats.starsEarned, 5);
  assert.equal(world1.stats.totalLevels, 12);
  assert.equal(world1.stats.maxStars, 36);
  assert.equal(world1.stats.progressPct, Math.round((2 / 12) * 100));
  assert.equal(world2.stats.completedCount, 1);
  assert.equal(world2.stats.starsEarned, 3);
});

test('Sticky world scroll tracker resolves World 10 at top, World 1 at bottom, and intermediate worlds accurately', () => {
  const layout = computeSagaMapLayout(LEVELS, {}, WORLDS);
  const viewportHeight = 600;

  const topWorld = getActiveWorldForScroll(layout.worldBands, 0, viewportHeight);
  assert.equal(topWorld?.world.id, 'core');

  const bottomWorld = getActiveWorldForScroll(
    layout.worldBands,
    Math.max(0, layout.totalHeight - viewportHeight),
    viewportHeight
  );
  assert.equal(bottomWorld?.world.id, 'meadow');

  for (const band of layout.worldBands) {
    const midScroll = Math.max(0, (band.topPx + band.bottomPx) / 2 - 150);
    const active = getActiveWorldForScroll(layout.worldBands, midScroll, viewportHeight);
    assert.equal(active?.world.id, band.world.id);
  }
});

test('Code Book discovery unlocks concepts progressively and includes complete Hebrew content', () => {
  const startDiscovery = computeCodeBookDiscovery(1);
  assert.equal(startDiscovery.totalCount, CODE_BOOK_ENTRIES.length);
  assert.equal(startDiscovery.discoveredCount, 3); // forward, turn_right, turn_left

  const midDiscovery = computeCodeBookDiscovery(50);
  assert.ok(midDiscovery.discoveredCount > startDiscovery.discoveredCount);
  assert.ok(midDiscovery.discoveredCount < midDiscovery.totalCount);

  const endDiscovery = computeCodeBookDiscovery(LEVELS.length);
  assert.equal(endDiscovery.discoveredCount, endDiscovery.totalCount);

  for (const entry of CODE_BOOK_ENTRIES) {
    assert.ok(entry.title.trim().length > 0);
    assert.ok(entry.kidExplanation.trim().length > 10);
    assert.ok(entry.exampleSteps.length >= 1);
    assert.ok(entry.proTip.trim().length > 5);
    assert.ok(entry.narrationText.trim().length > 10);
  }
});

test('HebrewNarrator selects he-IL voice, handles toggle/end/mute lifecycle, and degrades gracefully', () => {
  const fakeVoices = [
    { name: 'English US', lang: 'en-US' },
    { name: 'Carmit', lang: 'he-IL' },
  ] as unknown as SpeechSynthesisVoice[];

  const chosen = selectHebrewVoice(fakeVoices);
  assert.equal(chosen?.lang, 'he-IL');

  let spoken: Array<{ text: string; lang: string; onend?: (() => void) | null }> = [];
  let cancelCount = 0;

  const fakeSynth: SpeechSynthLike = {
    cancel: () => {
      cancelCount += 1;
    },
    speak: (u) => {
      spoken.push(u as unknown as { text: string; lang: string; onend?: (() => void) | null });
    },
    getVoices: () => fakeVoices,
  };

  const narrator = new HebrewNarrator(fakeSynth, (text) => ({
    text,
    lang: '',
    rate: 1,
    pitch: 1,
    voice: null,
    onend: null,
    onerror: null,
  } as unknown as SpeechSynthesisUtterance));

  const seenIds: Array<string | null> = [];
  const unsub = narrator.subscribe((id) => seenIds.push(id));

  assert.equal(narrator.isSupported(), true);
  assert.equal(narrator.toggleSpeak('story-1', 'שלום קודי'), true);
  assert.equal(narrator.speakingId, 'story-1');
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].lang, 'he-IL');

  // Toggle same id stops playback
  assert.equal(narrator.toggleSpeak('story-1', 'שלום קודי'), false);
  assert.equal(narrator.speakingId, null);
  assert.ok(cancelCount >= 2);

  // Speak again and finish naturally via onend
  narrator.speak('hint-1', 'נסו לולאה');
  assert.equal(narrator.speakingId, 'hint-1');
  spoken[1].onend?.();
  assert.equal(narrator.speakingId, null);

  // Mute blocks new speech and stops active speech
  narrator.speak('book-loop', 'לולאת חזור');
  assert.equal(narrator.speakingId, 'book-loop');
  narrator.muted = true;
  assert.equal(narrator.speakingId, null);
  assert.equal(narrator.speak('book-loop', 'לולאת חזור'), false);

  unsub();
  assert.ok(seenIds.includes('story-1'));

  // Unsupported browser fallback
  const unsupported = new HebrewNarrator(null);
  assert.equal(unsupported.isSupported(), false);
  assert.equal(unsupported.speak('x', 'בדיקה'), false);
});

test('Saga road segment sampling evaluates cubic Bezier endpoints, midpoint, clamping, and direction accurately', () => {
  const layout = computeSagaMapLayout(LEVELS, {}, WORLDS);
  const boundarySegments = layout.segments.filter((s) => s.isWorldBoundary);
  assert.equal(boundarySegments.length, WORLD_LIST.length - 1);
  assert.deepEqual(
    boundarySegments.map((s) => s.targetId),
    [13, 25, 37, 49, 61, 73, 85, 97, 109]
  );

  const sampleSeg = {
    fromXPct: 30,
    fromYPx: 1000,
    toXPct: 70,
    toYPx: 800,
  };

  const start = sampleSagaSegmentPoint(sampleSeg, 0);
  assert.equal(start.xPct, 30);
  assert.equal(start.yPx, 1000);

  const mid = sampleSagaSegmentPoint(sampleSeg, 0.5);
  assert.equal(mid.xPct, 50);
  assert.equal(mid.yPx, 900);
  assert.ok(mid.dx > 0, 'Moving from x=30 to x=70 should have positive dx at midpoint');

  const end = sampleSagaSegmentPoint(sampleSeg, 1);
  assert.equal(end.xPct, 70);
  assert.equal(end.yPx, 800);

  // Clamping out-of-range t values
  const under = sampleSagaSegmentPoint(sampleSeg, -0.5);
  assert.equal(under.xPct, 30);
  assert.equal(under.yPx, 1000);

  const over = sampleSagaSegmentPoint(sampleSeg, 1.8);
  assert.equal(over.xPct, 70);
  assert.equal(over.yPx, 800);
});

test('detectLevelTransitionInfo identifies same-world steps, forward world unlocks, and backward world jumps', () => {
  const sameWorld = detectLevelTransitionInfo(1, 2, LEVELS);
  assert.equal(sameWorld.isWorldChange, false);
  assert.equal(sameWorld.isWorldUnlock, false);
  assert.equal(sameWorld.unlockedWorldId, null);

  const unlockWorld2 = detectLevelTransitionInfo(12, 13, LEVELS);
  assert.equal(unlockWorld2.isWorldChange, true);
  assert.equal(unlockWorld2.isWorldUnlock, true);
  assert.equal(unlockWorld2.unlockedWorldId, 'bridge');

  const unlockWorld10 = detectLevelTransitionInfo(108, 109, LEVELS);
  assert.equal(unlockWorld10.isWorldChange, true);
  assert.equal(unlockWorld10.isWorldUnlock, true);
  assert.equal(unlockWorld10.unlockedWorldId, 'core');

  const backwardCrossWorld = detectLevelTransitionInfo(13, 12, LEVELS);
  assert.equal(backwardCrossWorld.isWorldChange, true);
  assert.equal(backwardCrossWorld.isWorldUnlock, false);
  assert.equal(backwardCrossWorld.unlockedWorldId, null);
});
