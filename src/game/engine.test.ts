import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD_LIST } from './levels';
import { simulateProgram, countProgramBlocks } from './engine';
import { CodeBlock } from './types';
import {
  ACCESSORIES,
  computeUnlockedAccessories,
  createInitialProgress,
  getEvolutionStage,
  getTotalStars,
} from './customization';

let uid = 0;
const b = (
  type: CodeBlock['type'],
  count?: number,
  children?: CodeBlock[],
  elseChildren?: CodeBlock[]
): CodeBlock => ({
  id: `test-${++uid}`,
  type,
  count,
  children,
  elseChildren,
});

const ifelse = (thenChildren: CodeBlock[], elseChildren: CodeBlock[]): CodeBlock =>
  b('if_else', undefined, thenChildren, elseChildren);

interface CanonicalSolution {
  program: CodeBlock[];
  functionBody?: CodeBlock[];
}

const CANONICAL_SOLUTIONS: Record<number, CanonicalSolution> = {
  // World 1: Meadow (1-12)
  1: { program: [b('forward'), b('forward'), b('forward')] },
  2: { program: [b('forward'), b('forward'), b('turn_right'), b('forward'), b('forward')] },
  3: {
    program: [
      b('forward'),
      b('turn_left'),
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('forward'),
      b('forward'),
    ],
  },
  4: { program: [b('jump'), b('jump'), b('forward')] },
  5: {
    program: [
      b('forward'),
      b('turn_right'),
      b('forward'),
      b('forward'),
      b('turn_left'),
      b('forward'),
      b('forward'),
      b('forward'),
    ],
  },
  6: { program: [b('jump'), b('forward'), b('forward'), b('turn_right'), b('forward'), b('forward')] },
  7: {
    program: [
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('forward'),
      b('forward'),
    ],
  },
  8: { program: [b('jump'), b('forward'), b('forward'), b('turn_right'), b('jump')] },
  9: { program: [b('jump'), b('forward'), b('turn_left'), b('jump')] },
  10: { program: [b('jump'), b('turn_left'), b('jump'), b('turn_right'), b('forward'), b('forward')] },
  11: { program: [b('forward'), b('forward'), b('turn_right'), b('jump'), b('forward'), b('forward')] },
  12: { program: [b('forward'), b('forward'), b('turn_right'), b('jump'), b('forward'), b('jump')] },

  // World 2: Bridge (13-24)
  13: { program: [b('loop', 5, [b('forward')])] },
  14: { program: [b('loop', 3, [b('forward'), b('turn_left'), b('forward'), b('turn_right')])] },
  15: { program: [b('loop', 3, [b('jump')])] },
  16: {
    program: [
      b('loop', 3, [b('forward'), b('forward'), b('turn_right')]),
      b('forward'),
      b('turn_right'),
      b('forward'),
    ],
  },
  17: { program: [b('loop', 2, [b('forward')]), b('jump'), b('loop', 3, [b('forward')])] },
  18: {
    program: [
      b('loop', 3, [b('loop', 3, [b('forward')]), b('turn_left')]),
      b('forward'),
      b('turn_left'),
      b('forward'),
    ],
  },
  19: { program: [b('loop', 3, [b('jump'), b('forward')])] },
  20: { program: [b('loop', 2, [b('forward'), b('turn_left'), b('forward'), b('turn_right'), b('forward')])] },
  21: { program: [b('loop', 3, [b('jump'), b('forward'), b('turn_right')]), b('jump')] },
  22: { program: [b('loop', 2, [b('loop', 4, [b('forward')]), b('turn_right')])] },
  23: { program: [b('loop', 2, [b('forward'), b('forward'), b('jump')])] },
  24: { program: [b('loop', 2, [b('jump'), b('forward'), b('forward'), b('turn_right')]), b('jump'), b('forward')] },

  // World 3: Citadel (25-36)
  25: { program: [b('loop', 3, [b('if_obstacle', undefined, [b('jump')]), b('forward')])] },
  26: {
    program: [
      b('loop', 2, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
      b('turn_right'),
      b('jump'),
    ],
  },
  27: {
    program: [
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('turn_right'),
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('loop', 3, [b('forward')]),
    ],
  },
  28: { program: [b('loop', 3, [b('if_obstacle', undefined, [b('jump')]), b('forward')])] },
  29: {
    program: [
      b('loop', 2, [b('loop', 2, [b('if_obstacle', undefined, [b('jump')]), b('forward')]), b('turn_right')]),
    ],
  },
  30: {
    program: [
      b('jump'),
      b('turn_right'),
      b('loop', 3, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
    ],
  },
  31: { program: [b('loop', 2, [b('if_obstacle', undefined, [b('jump')]), b('forward')])] },
  32: {
    program: [
      b('loop', 2, [
        b('loop', 2, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
        b('turn_right'),
        b('forward'),
        b('forward'),
        b('turn_right'),
      ]),
    ],
  },
  33: {
    program: [
      b('forward'),
      b('turn_right'),
      b('loop', 3, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
    ],
  },
  34: {
    program: [
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('loop', 3, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
    ],
  },
  35: {
    program: [
      b('loop', 2, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
      b('turn_right'),
      b('loop', 2, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
    ],
  },
  36: {
    program: [
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('turn_right'),
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('loop', 3, [b('if_obstacle', undefined, [b('jump')]), b('forward')]),
    ],
  },

  // World 4: Glacier (37-48)
  37: { program: [b('forward'), b('turn_right'), b('forward'), b('forward')] },
  38: { program: [b('forward'), b('forward'), b('turn_left'), b('forward'), b('turn_right'), b('forward')] },
  39: { program: [b('forward'), b('turn_right'), b('forward')] },
  40: { program: [b('jump'), b('forward'), b('turn_right'), b('forward'), b('forward')] },
  41: { program: [b('loop', 3, [b('forward')])] },
  42: { program: [b('loop', 3, [b('forward'), b('turn_right')]), b('forward')] },
  43: { program: [b('forward'), b('turn_right'), b('loop', 4, [b('forward')])] },
  44: { program: [b('jump'), b('turn_left'), b('forward'), b('turn_right'), b('forward'), b('forward')] },
  45: { program: [b('loop', 2, [b('forward'), b('jump')])] },
  46: { program: [b('forward'), b('turn_right'), b('forward'), b('turn_left'), b('forward'), b('forward')] },
  47: { program: [b('loop', 5, [b('forward')])] },
  48: { program: [b('jump'), b('forward'), b('turn_left'), b('forward'), b('jump')] },

  // World 5: Jungle (49-60)
  49: {
    program: [b('call_fn'), b('turn_right'), b('call_fn')],
    functionBody: [b('jump'), b('forward'), b('forward')],
  },
  50: {
    program: [b('loop', 3, [b('call_fn')])],
    functionBody: [b('jump'), b('forward'), b('turn_right')],
  },
  51: {
    program: [b('loop', 3, [b('call_fn')])],
    functionBody: [b('if_obstacle', undefined, [b('jump')]), b('forward')],
  },
  52: {
    program: [b('loop', 3, [b('call_fn')])],
    functionBody: [b('forward'), b('turn_left'), b('forward'), b('turn_right')],
  },
  53: {
    program: [b('call_fn'), b('call_fn')],
    functionBody: [b('jump'), b('forward'), b('forward'), b('turn_right')],
  },
  54: {
    program: [b('call_fn'), b('turn_left'), b('forward'), b('forward'), b('turn_left'), b('call_fn')],
    functionBody: [b('jump'), b('forward'), b('forward')],
  },
  55: {
    program: [b('call_fn'), b('turn_right'), b('call_fn'), b('turn_left'), b('forward'), b('forward')],
    functionBody: [b('jump'), b('forward')],
  },
  56: {
    program: [b('call_fn'), b('call_fn')],
    functionBody: [b('forward'), b('forward'), b('jump')],
  },
  57: {
    program: [b('call_fn'), b('turn_right'), b('call_fn')],
    functionBody: [b('forward'), b('jump')],
  },
  58: { program: [b('loop', 3, [b('forward')]), b('jump'), b('forward')] },
  59: {
    program: [b('loop', 2, [b('call_fn'), b('turn_right')]), b('call_fn')],
    functionBody: [b('loop', 2, [b('if_obstacle', undefined, [b('jump')]), b('forward')])],
  },
  60: {
    program: [b('loop', 4, [b('call_fn')])],
    functionBody: [b('if_obstacle', undefined, [b('jump')]), b('forward')],
  },

  // World 6: Canyon (61-72)
  61: { program: [b('loop', 5, [ifelse([b('jump')], [b('forward')])])] },
  62: { program: [b('loop', 4, [ifelse([b('jump')], [b('forward')])])] },
  63: {
    program: [b('loop', 2, [b('loop', 3, [ifelse([b('jump')], [b('forward')])]), b('turn_right')])],
  },
  64: { program: [b('loop', 5, [ifelse([b('jump')], [b('forward')])])] },
  65: {
    program: [b('loop', 3, [b('loop', 3, [ifelse([b('jump')], [b('forward')])]), b('turn_right')])],
  },
  66: {
    program: [
      b('forward'),
      b('forward'),
      b('turn_right'),
      b('loop', 3, [ifelse([b('jump')], [b('forward')])]),
    ],
  },
  67: { program: [b('loop', 5, [ifelse([b('jump')], [b('forward')])])] },
  68: { program: [b('loop', 4, [ifelse([b('jump')], [b('forward')])])] },
  69: { program: [b('loop', 5, [ifelse([b('jump')], [b('forward')])])] },
  70: {
    program: [b('loop', 3, [b('loop', 3, [b('call_fn')]), b('turn_right')])],
    functionBody: [ifelse([b('jump')], [b('forward')])],
  },
  71: {
    program: [b('loop', 2, [b('loop', 3, [ifelse([b('jump')], [b('forward')])]), b('turn_right')])],
  },
  72: { program: [b('loop', 5, [ifelse([b('jump')], [b('forward')])])] },

  // World 7: Coral (73-84)
  73: { program: [b('while_clear', undefined, [b('forward')])] },
  74: {
    program: [
      b('while_clear', undefined, [b('forward')]),
      b('turn_right'),
      b('while_clear', undefined, [b('forward')]),
    ],
  },
  75: {
    program: [b('loop', 3, [b('while_clear', undefined, [b('forward')]), b('turn_right')])],
  },
  76: {
    program: [
      b('while_clear', undefined, [b('forward')]),
      b('jump'),
      b('while_clear', undefined, [b('forward')]),
    ],
  },
  77: {
    program: [b('loop', 2, [b('while_clear', undefined, [b('forward')]), b('jump')])],
  },
  78: {
    program: [
      b('loop', 4, [b('while_clear', undefined, [b('forward')]), b('turn_right')]),
      b('while_clear', undefined, [b('forward')]),
    ],
  },
  79: {
    program: [b('loop', 3, [b('while_clear', undefined, [b('forward')]), b('turn_right')])],
  },
  80: {
    program: [
      b('while_clear', undefined, [b('forward')]),
      b('turn_right'),
      b('while_clear', undefined, [b('forward')]),
    ],
  },
  81: {
    program: [
      b('while_clear', undefined, [b('forward')]),
      b('jump'),
      b('while_clear', undefined, [b('forward')]),
    ],
  },
  82: {
    program: [
      b('loop', 3, [
        b('while_clear', undefined, [b('forward')]),
        b('if_obstacle', undefined, [b('jump')]),
      ]),
    ],
  },
  83: {
    program: [b('loop', 3, [b('call_fn')])],
    functionBody: [
      b('while_clear', undefined, [b('forward')]),
      b('jump'),
      b('while_clear', undefined, [b('forward')]),
      b('turn_right'),
    ],
  },
  84: {
    program: [b('call_fn'), b('call_fn'), b('while_clear', undefined, [b('forward')])],
    functionBody: [b('while_clear', undefined, [b('forward')]), b('jump')],
  },

  // World 8: Clockwork (85-96)
  85: {
    program: [b('loop', 5, [b('if_wall', undefined, [b('turn_right')]), b('forward')])],
  },
  86: {
    program: [
      b('loop', 3, [b('loop', 4, [b('if_wall', undefined, [b('turn_right')]), b('forward')])]),
    ],
  },
  87: {
    program: [
      b('loop', 2, [b('loop', 4, [b('if_wall', undefined, [b('turn_left')]), b('forward')])]),
    ],
  },
  88: {
    program: [
      b('loop', 3, [
        b('if_wall', undefined, [b('turn_right')]),
        b('if_obstacle', undefined, [b('jump')]),
        b('forward'),
      ]),
    ],
  },
  89: {
    program: [
      b('loop', 5, [
        b('if_wall', undefined, [b('turn_left')]),
        b('if_obstacle', undefined, [b('jump')]),
        b('forward'),
      ]),
    ],
  },
  90: {
    program: [
      b('loop', 2, [b('loop', 4, [b('if_wall', undefined, [b('turn_right')]), b('forward')])]),
    ],
  },
  91: {
    program: [
      b('loop', 2, [b('loop', 3, [b('if_wall', undefined, [b('turn_right')]), b('forward')])]),
    ],
  },
  92: {
    program: [b('loop', 3, [b('if_wall', undefined, [b('turn_right')]), b('forward')])],
  },
  93: {
    program: [
      b('loop', 4, [b('loop', 4, [b('if_wall', undefined, [b('turn_right')]), b('forward')])]),
    ],
  },
  94: {
    program: [b('loop', 3, [b('loop', 3, [b('call_fn')])])],
    functionBody: [
      b('if_wall', undefined, [b('turn_right')]),
      b('if_obstacle', undefined, [b('jump')]),
      b('forward'),
    ],
  },
  95: {
    program: [
      b('loop', 2, [
        b('loop', 3, [
          b('if_wall', undefined, [b('turn_right')]),
          ifelse([b('jump')], [b('forward')]),
        ]),
      ]),
    ],
  },
  96: {
    program: [
      b('loop', 4, [
        b('if_wall', undefined, [b('turn_right')]),
        b('if_obstacle', undefined, [b('jump')]),
        b('forward'),
      ]),
    ],
  },

  // World 9: Nebula (97-108)
  97: { program: [b('until_goal', undefined, [b('forward')])] },
  98: {
    program: [b('until_goal', undefined, [b('if_wall', undefined, [b('turn_right')]), b('forward')])],
  },
  99: {
    program: [b('until_goal', undefined, [b('if_wall', undefined, [b('turn_left')]), b('forward')])],
  },
  100: {
    program: [b('until_goal', undefined, [ifelse([b('jump')], [b('forward')])])],
  },
  101: {
    program: [
      b('until_goal', undefined, [b('while_clear', undefined, [b('forward')]), b('turn_right')]),
    ],
  },
  102: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },
  103: {
    program: [
      b('until_goal', undefined, [
        b('while_clear', undefined, [b('forward')]),
        b('if_obstacle', undefined, [b('jump')]),
      ]),
    ],
  },
  104: {
    program: [b('until_goal', undefined, [b('if_wall', undefined, [b('turn_right')]), b('forward')])],
  },
  105: {
    program: [b('until_goal', undefined, [b('if_wall', undefined, [b('turn_right')]), b('forward')])],
  },
  106: {
    program: [b('until_goal', undefined, [ifelse([b('jump')], [b('forward')])])],
  },
  107: {
    program: [b('until_goal', undefined, [b('call_fn')])],
    functionBody: [
      b('if_wall', undefined, [b('turn_right')]),
      ifelse([b('jump')], [b('forward')]),
    ],
  },
  108: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },

  // World 10: Core (109-120)
  109: {
    program: [
      b('until_goal', undefined, [
        b('while_clear', undefined, [b('forward')]),
        b('if_obstacle', undefined, [b('jump')]),
      ]),
    ],
  },
  110: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },
  111: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },
  112: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },
  113: {
    program: [b('until_goal', undefined, [b('call_fn')])],
    functionBody: [
      b('while_clear', undefined, [b('forward')]),
      b('if_obstacle', undefined, [b('jump')]),
    ],
  },
  114: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },
  115: {
    program: [b('until_goal', undefined, [b('call_fn')])],
    functionBody: [ifelse([b('jump')], [b('forward')])],
  },
  116: {
    program: [
      b('until_goal', undefined, [
        b('while_clear', undefined, [b('forward')]),
        b('if_obstacle', undefined, [b('jump')]),
        b('if_wall', undefined, [b('turn_right')]),
      ]),
    ],
  },
  117: {
    program: [b('until_goal', undefined, [ifelse([b('jump')], [b('forward')])])],
  },
  118: {
    program: [
      b('until_goal', undefined, [b('call_fn'), b('if_wall', undefined, [b('turn_right')])]),
    ],
    functionBody: [
      b('while_clear', undefined, [b('forward')]),
      b('if_obstacle', undefined, [b('jump')]),
    ],
  },
  119: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },
  120: {
    program: [
      b('until_goal', undefined, [
        b('if_wall', undefined, [b('turn_right')]),
        ifelse([b('jump')], [b('forward')]),
      ]),
    ],
  },
};

test('every level 1..120 across 10 worlds has a valid 3-star canonical solution', () => {
  assert.equal(WORLD_LIST.length, 10);
  assert.equal(LEVELS.length, 120);
  const failures: string[] = [];
  for (const level of LEVELS) {
    const sol = CANONICAL_SOLUTIONS[level.id];
    if (!sol) {
      failures.push(`Missing solution for level ${level.id}`);
      continue;
    }
    const fnBody = sol.functionBody ?? [];
    const result = simulateProgram(level, sol.program, fnBody);
    if (result.outcome !== 'win') {
      failures.push(`Level ${level.id} (${level.title}) failed: ${result.failReason}`);
      continue;
    }
    if (result.gemsCollected !== level.gems.length) {
      failures.push(`Level ${level.id} (${level.title}) missed gems (${result.gemsCollected}/${level.gems.length})`);
      continue;
    }
    if (result.starsEarned !== 3) {
      failures.push(
        `Level ${level.id} (${level.title}) earned ${result.starsEarned} stars instead of 3 (blocks=${countProgramBlocks(
          sol.program,
          fnBody
        )}, optimal=${level.optimalBlockCount})`
      );
    }
  }
  assert.deepEqual(failures, []);
});

test('locked gate blocks Kodi until switch is pressed', () => {
  const level27 = LEVELS.find((l) => l.id === 27)!;
  const directAttempt = [b('turn_left'), b('forward'), b('forward'), b('forward')];
  const res = simulateProgram(level27, directAttempt);
  assert.equal(res.outcome, 'fail');
  assert.match(res.failReason ?? '', /נעול/);
});

test('falling into water produces splash fail outcome', () => {
  const level4 = LEVELS.find((l) => l.id === 4)!;
  const res = simulateProgram(level4, [b('forward')]);
  assert.equal(res.outcome, 'fail');
  assert.equal(res.frames[res.frames.length - 1].action, 'splash');
});

test('ice tiles emit slide frames and teleport pads emit teleport frame', () => {
  const level37 = LEVELS.find((l) => l.id === 37)!;
  const res37 = simulateProgram(level37, [b('forward')]);
  assert.ok(res37.frames.some((f) => f.action === 'slide'));
  const afterSlide = res37.frames[res37.frames.length - 1];
  assert.equal(afterSlide.x, 5);
  assert.equal(afterSlide.y, 1);

  const level38 = LEVELS.find((l) => l.id === 38)!;
  const res38 = simulateProgram(level38, [b('forward')]);
  assert.ok(res38.frames.some((f) => f.action === 'teleport'));
  const afterTeleport = res38.frames[res38.frames.length - 1];
  assert.equal(afterTeleport.x, 3);
  assert.equal(afterTeleport.y, 3);
});

test('recursive call_fn stops safely with friendly error', () => {
  const level49 = LEVELS.find((l) => l.id === 49)!;
  const res = simulateProgram(level49, [b('call_fn')], [b('turn_right'), b('call_fn')]);
  assert.equal(res.outcome, 'fail');
  assert.match(res.failReason ?? '', /פונקציה/);
});

test('while_clear and until_goal protect against infinite no-op loops', () => {
  const level73 = LEVELS.find((l) => l.id === 73)!;
  const resWhile = simulateProgram(level73, [b('while_clear', undefined, [])]);
  assert.equal(resWhile.outcome, 'fail');

  const level97 = LEVELS.find((l) => l.id === 97)!;
  const resUntil = simulateProgram(level97, [b('until_goal', undefined, [])]);
  assert.equal(resUntil.outcome, 'fail');
});

test('evolution stages and 120-level accessory unlocks scale with stars and levels', () => {
  const p = createInitialProgress();
  assert.equal(getTotalStars(p), 0);
  assert.equal(getEvolutionStage(0).stage, 1);

  p.completedLevels[1] = { stars: 3, bestBlocks: 3 };
  p.completedLevels[2] = { stars: 3, bestBlocks: 5 };
  assert.equal(getTotalStars(p), 6);
  assert.equal(getEvolutionStage(6).stage, 2);

  const unlocked = computeUnlockedAccessories(p);
  assert.ok(unlocked.includes('glasses_sun'));
  assert.ok(unlocked.includes('tool_compass'));
  assert.ok(ACCESSORIES.length >= 20);

  for (const lvlId of [48, 60, 72, 84, 96, 108, 120]) {
    p.completedLevels[lvlId] = { stars: 3, bestBlocks: 6 };
  }
  const fullUnlocked = computeUnlockedAccessories(p);
  assert.ok(fullUnlocked.includes('hat_glacier_tiara'));
  assert.ok(fullUnlocked.includes('hat_jungle_explorer'));
  assert.ok(fullUnlocked.includes('glasses_canyon_goggles'));
  assert.ok(fullUnlocked.includes('cape_coral_fins'));
  assert.ok(fullUnlocked.includes('tool_clockwork_key'));
  assert.ok(fullUnlocked.includes('cape_nebula_aurora'));
  assert.ok(fullUnlocked.includes('hat_algorithm_grand'));
});
