import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_TEMPLATES,
  getDailyChallengeLevel,
  getEffectiveStreak,
  isDailyCompletedToday,
  recordDailyCompletion,
} from './daily';
import {
  computeUnlockedAccessories,
  computeUnlockedPets,
  createInitialProgress,
} from './customization';
import { evaluateAchievements } from './achievements';
import { simulateProgram } from './engine';
import { CodeBlock, CustomLevelDef, LevelDef } from './types';

let uid = 0;
const b = (type: CodeBlock['type'], count?: number, children?: CodeBlock[]): CodeBlock => ({
  id: `daily-test-${++uid}`,
  type,
  count,
  children,
});

const DAILY_SOLUTIONS: CodeBlock[][] = [
  // 0: גשר המים
  [b('loop', 2, [b('jump')]), b('forward')],
  // 1: סיבוב בגינת החן
  [b('forward'), b('forward'), b('turn_left'), b('forward'), b('forward')],
  // 2: מסדרון המכשולים
  [b('loop', 3, [b('if_obstacle', undefined, [b('jump')]), b('forward')])],
  // 3: מדרגות השמיים
  [b('loop', 2, [b('forward'), b('turn_left'), b('forward'), b('turn_right')]), b('forward')],
  // 4: מתג הפריזמה
  [
    b('forward'),
    b('turn_right'),
    b('turn_right'),
    b('forward'),
    b('turn_right'),
    b('loop', 3, [b('forward')]),
  ],
  // 5: דילוג וקריסטל
  [b('jump'), b('turn_right'), b('forward'), b('forward')],
  // 6: הגשר הארוך
  [b('loop', 4, [b('forward')])],
];

test('all 7 daily challenge templates have valid 3-star solutions and companion pet tracking', () => {
  assert.equal(DAILY_TEMPLATES.length, 7);
  DAILY_TEMPLATES.forEach((tpl, idx) => {
    const level: LevelDef = { ...tpl, id: 9001 + idx };
    const sim = simulateProgram(level, DAILY_SOLUTIONS[idx]);
    assert.equal(sim.outcome, 'win', `Daily template ${idx} (${tpl.title}) failed: ${sim.failReason}`);
    assert.equal(sim.starsEarned, 3, `Daily template ${idx} earned ${sim.starsEarned} stars instead of 3`);
    const lastFrame = sim.frames[sim.frames.length - 1];
    assert.ok(sim.frames.length >= 2);
    assert.equal(sim.frames[0].petX, level.start.x);
    assert.equal(sim.frames[0].petY, level.start.y);
    assert.notEqual(
      `${lastFrame.petX},${lastFrame.petY}`,
      `${lastFrame.x},${lastFrame.y}`,
      'Companion pet should follow behind Kodi on move/jump'
    );
  });
});

test('daily challenge selection is deterministic per date and streaks progress & reset properly', () => {
  const lvlA1 = getDailyChallengeLevel('2026-12-18');
  const lvlA2 = getDailyChallengeLevel('2026-12-18');
  assert.equal(lvlA1.title, lvlA2.title);

  let daily = createInitialProgress().daily;
  assert.equal(getEffectiveStreak(daily, '2026-12-18'), 0);
  assert.equal(isDailyCompletedToday(daily, '2026-12-18'), false);

  daily = recordDailyCompletion(daily, '2026-12-18');
  assert.equal(daily.currentStreak, 1);
  assert.equal(daily.bestStreak, 1);
  assert.equal(daily.totalCompleted, 1);
  assert.equal(isDailyCompletedToday(daily, '2026-12-18'), true);

  // Completing again on same day is idempotent
  daily = recordDailyCompletion(daily, '2026-12-18');
  assert.equal(daily.currentStreak, 1);
  assert.equal(daily.totalCompleted, 1);

  // Consecutive days increment streak
  daily = recordDailyCompletion(daily, '2026-12-19');
  daily = recordDailyCompletion(daily, '2026-12-20');
  assert.equal(daily.currentStreak, 3);
  assert.equal(daily.bestStreak, 3);
  assert.equal(getEffectiveStreak(daily, '2026-12-21'), 3);

  // Skipping a day resets effective streak and next completion starts at 1 while preserving bestStreak
  assert.equal(getEffectiveStreak(daily, '2026-12-22'), 0);
  daily = recordDailyCompletion(daily, '2026-12-22');
  assert.equal(daily.currentStreak, 1);
  assert.equal(daily.bestStreak, 3);
});

test('rare rewards, companion pets, and hero achievements unlock properly', () => {
  let p = createInitialProgress();
  assert.deepEqual(p.unlockedPets, ['pet_owl']);

  // Daily day 1 -> rare glasses + daily_day1 medal
  p.daily = recordDailyCompletion(p.daily, '2026-12-18');
  p.unlockedAccessories = computeUnlockedAccessories(p);
  assert.ok(p.unlockedAccessories.includes('glasses_starlight'));

  // 3-day streak -> sun crown + dragon pet + streak3 medal
  p.daily = recordDailyCompletion(p.daily, '2026-12-19');
  p.daily = recordDailyCompletion(p.daily, '2026-12-20');
  p.unlockedAccessories = computeUnlockedAccessories(p);
  p.unlockedPets = computeUnlockedPets(p);
  assert.ok(p.unlockedAccessories.includes('hat_sun_crown'));
  assert.ok(p.unlockedPets.includes('pet_dragon'));

  // Custom level creation + loop win -> creator_first + loop_master + collector_6
  const customLvl: CustomLevelDef = {
    ...DAILY_TEMPLATES[0],
    id: 8001,
    customId: 'c1',
    createdAt: '2026-12-20',
  };
  p.customLevels = [customLvl];
  p.completedLevels[1] = { stars: 3, bestBlocks: 3 };
  p.completedLevels[2] = { stars: 3, bestBlocks: 5 };
  p.completedLevels[3] = { stars: 3, bestBlocks: 7 };
  p.unlockedAccessories = computeUnlockedAccessories(p);
  p.unlockedPets = computeUnlockedPets(p);

  const achRes = evaluateAchievements(p, '2026-12-20', {
    wonProgram: [b('loop', 2, [b('forward')])],
  });
  assert.ok(achRes.newlyUnlockedIds.includes('first_win'));
  assert.ok(achRes.newlyUnlockedIds.includes('three_stars_3'));
  assert.ok(achRes.newlyUnlockedIds.includes('loop_master'));
  assert.ok(achRes.newlyUnlockedIds.includes('daily_day1'));
  assert.ok(achRes.newlyUnlockedIds.includes('daily_streak3'));
  assert.ok(achRes.newlyUnlockedIds.includes('creator_first'));
  assert.ok(achRes.newlyUnlockedIds.includes('collector_6'));

  p.completedLevels[120] = { stars: 3, bestBlocks: 6 };
  const masterRes = evaluateAchievements(p, '2026-12-20', {
    wonProgram: [
      b('until_goal', undefined, [{ id: 'ie', type: 'if_else', children: [b('jump')], elseChildren: [b('forward')] }]),
    ],
  });
  assert.ok(masterRes.newlyUnlockedIds.includes('if_else_pro'));
  assert.ok(masterRes.newlyUnlockedIds.includes('until_goal_pro'));
  assert.ok(masterRes.newlyUnlockedIds.includes('grand_master'));
});
