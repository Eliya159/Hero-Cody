import test from 'node:test';
import assert from 'node:assert/strict';
import {
  insertBlockAt,
  isInvalidNesting,
  moveExistingBlockTo,
} from './blockTree';
import { CodeBlock } from './types';

const b = (
  id: string,
  type: CodeBlock['type'],
  children?: CodeBlock[],
  elseChildren?: CodeBlock[]
): CodeBlock => ({
  id,
  type,
  count: type === 'loop' ? 3 : undefined,
  children,
  elseChildren,
});

test('insertBlockAt inserts at root and inside container blocks', () => {
  const loop = b('L1', 'loop', [b('F1', 'forward')]);
  const root: CodeBlock[] = [loop, b('F2', 'forward')];

  const addedRoot = insertBlockAt(root, b('J1', 'jump'), { parentId: null, index: 1 });
  assert.deepEqual(
    addedRoot.map((x) => x.id),
    ['L1', 'J1', 'F2']
  );

  const addedInside = insertBlockAt(root, b('R1', 'turn_right'), {
    parentId: 'L1',
    index: 0,
  });
  assert.deepEqual(
    addedInside[0].children!.map((x) => x.id),
    ['R1', 'F1']
  );
});

test('insertBlockAt and moveExistingBlockTo support if_else THEN and ELSE branches', () => {
  const branchBlock = b('IE1', 'if_else', [b('J1', 'jump')], []);
  const root: CodeBlock[] = [branchBlock, b('F1', 'forward')];

  const insertedElse = insertBlockAt(root, b('R1', 'turn_right'), {
    parentId: 'IE1',
    branch: 'else',
    index: 0,
  });
  assert.deepEqual(
    insertedElse[0].children!.map((x) => x.id),
    ['J1']
  );
  assert.deepEqual(
    insertedElse[0].elseChildren!.map((x) => x.id),
    ['R1']
  );

  const movedIntoElse = moveExistingBlockTo(insertedElse, 'F1', {
    parentId: 'IE1',
    branch: 'else',
    index: 1,
  });
  assert.equal(movedIntoElse.length, 1);
  assert.deepEqual(
    movedIntoElse[0].elseChildren!.map((x) => x.id),
    ['R1', 'F1']
  );
});

test('moveExistingBlockTo reorders inside same parent without index drift', () => {
  const root: CodeBlock[] = [b('A', 'forward'), b('B', 'turn_right'), b('C', 'jump')];
  const movedDown = moveExistingBlockTo(root, 'A', { parentId: null, index: 2 });
  assert.deepEqual(
    movedDown.map((x) => x.id),
    ['B', 'A', 'C']
  );

  const withLoop: CodeBlock[] = [b('L1', 'loop', []), ...movedDown];
  const nested = moveExistingBlockTo(withLoop, 'C', { parentId: 'L1', index: 0 });
  assert.deepEqual(
    nested.map((x) => x.id),
    ['L1', 'B', 'A']
  );
  assert.deepEqual(
    nested[0].children!.map((x) => x.id),
    ['C']
  );
});

test('isInvalidNesting blocks dropping a container inside itself or any branch descendant', () => {
  const innerIf = b('IF1', 'if_else', [], [b('UG1', 'until_goal', [])]);
  const outerLoop = b('L1', 'loop', [innerIf]);
  const program = [outerLoop];

  assert.equal(isInvalidNesting(program, 'L1', 'L1'), true);
  assert.equal(isInvalidNesting(program, 'L1', 'IF1'), true);
  assert.equal(isInvalidNesting(program, 'L1', 'UG1'), true);
  assert.equal(isInvalidNesting(program, 'IF1', 'L1'), false);
  assert.equal(isInvalidNesting(program, 'L1', null), false);
});
