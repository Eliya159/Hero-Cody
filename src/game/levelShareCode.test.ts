import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CUSTOM_ALLOWED_BLOCKS,
  decodeCustomLevelCode,
  encodeCustomLevelCode,
  SHARE_CODE_PREFIX,
} from './levelShareCode';
import { CustomLevelDef } from './types';

function makeSampleCustomLevel(): CustomLevelDef {
  return {
    id: 8001,
    customId: 'custom-123',
    createdAt: '2026-12-19',
    world: 'nebula',
    title: 'מבוך הכוכבים של נועה',
    story: 'שלב מקורי',
    conceptTag: 'מפת יוצר אישית',
    hint: 'רמז',
    optimalBlockCount: 6,
    supportsFunction: true,
    allowedBlocks: CUSTOM_ALLOWED_BLOCKS,
    grid: [
      ['floor', 'ice', 'wall', 'floor', 'floor', 'hurdle', 'floor'],
      ['floor', 'water', 'floor', 'floor', 'wall', 'floor', 'floor'],
      ['floor', 'floor', 'floor', 'empty', 'floor', 'floor', 'goal'],
      ['wall', 'floor', 'ice', 'floor', 'floor', 'water', 'floor'],
      ['floor', 'floor', 'floor', 'floor', 'floor', 'floor', 'floor'],
    ],
    start: { x: 0, y: 2, dir: 1 },
    goal: { x: 6, y: 2 },
    gems: [
      { x: 2, y: 2 },
      { x: 5, y: 0 },
    ],
    switches: [{ x: 1, y: 4 }],
    gates: [{ x: 5, y: 2 }],
    teleports: [{ id: 'p1', color: '#a855f7', a: { x: 0, y: 0 }, b: { x: 4, y: 4 } }],
  };
}

test('encodeCustomLevelCode and decodeCustomLevelCode preserve full custom level fidelity', () => {
  const original = makeSampleCustomLevel();
  const code = encodeCustomLevelCode(original);

  assert.ok(code.startsWith(SHARE_CODE_PREFIX));
  assert.ok(code.length < 130, `Expected compact share code, got length ${code.length}`);

  // Also tolerate whitespace / line wraps from WhatsApp copy-paste
  const spaced = `  ${code.slice(0, 12)} \n ${code.slice(12)}  `;
  const decoded = decodeCustomLevelCode(spaced);
  assert.equal(decoded.ok, true);
  if (!decoded.ok) return;

  assert.equal(decoded.level.title, original.title);
  assert.equal(decoded.level.world, original.world);
  assert.deepEqual(decoded.level.grid, original.grid);
  assert.deepEqual(decoded.level.start, original.start);
  assert.deepEqual(decoded.level.goal, original.goal);
  assert.deepEqual(decoded.level.gems, original.gems);
  assert.deepEqual(decoded.level.switches, original.switches);
  assert.deepEqual(decoded.level.gates, original.gates);
  assert.deepEqual(decoded.level.teleports, original.teleports);
});

test('decodeCustomLevelCode rejects invalid prefix, corrupted character, or empty input gracefully', () => {
  const empty = decodeCustomLevelCode('   ');
  assert.equal(empty.ok, false);

  const wrongPrefix = decodeCustomLevelCode('HELLO-1234567890');
  assert.equal(wrongPrefix.ok, false);

  const validCode = encodeCustomLevelCode(makeSampleCustomLevel());
  const corruptedChar = validCode[10] === 'A' ? 'B' : 'A';
  const corrupted = `${validCode.slice(0, 10)}${corruptedChar}${validCode.slice(11)}`;
  const res = decodeCustomLevelCode(corrupted);
  assert.equal(res.ok, false);
});
