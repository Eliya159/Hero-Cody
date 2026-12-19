import { CodeBlock, Coord, Direction, LevelDef, SimFrame, SimResult } from './types';

const DIR_DELTAS: Record<Direction, { dx: number; dy: number }> = {
  0: { dx: 0, dy: -1 }, // North
  1: { dx: 1, dy: 0 },  // East
  2: { dx: 0, dy: 1 },  // South
  3: { dx: -1, dy: 0 }, // West
};

const MAX_STEPS = 160;
const MAX_FN_DEPTH = 3;

export function programUsesCallFn(blocks: CodeBlock[]): boolean {
  for (const b of blocks) {
    if (b.type === 'call_fn') return true;
    if (b.children && programUsesCallFn(b.children)) return true;
    if (b.elseChildren && programUsesCallFn(b.elseChildren)) return true;
  }
  return false;
}

export function countProgramBlocks(
  blocks: CodeBlock[],
  functionBody?: CodeBlock[]
): number {
  let count = 0;
  for (const b of blocks) {
    count += 1;
    if (b.children && b.children.length > 0) {
      count += countProgramBlocks(b.children);
    }
    if (b.elseChildren && b.elseChildren.length > 0) {
      count += countProgramBlocks(b.elseChildren);
    }
  }
  if (functionBody && functionBody.length > 0 && programUsesCallFn(blocks)) {
    count += countProgramBlocks(functionBody);
  }
  return count;
}

function keyOf(x: number, y: number): string {
  return `${x},${y}`;
}

export function simulateProgram(
  level: LevelDef,
  program: CodeBlock[],
  functionBody: CodeBlock[] = []
): SimResult {
  const rows = level.grid.length;
  const cols = level.grid[0]?.length ?? 0;

  const gemSet = new Set(level.gems.map((g) => keyOf(g.x, g.y)));
  const switchSet = new Set((level.switches ?? []).map((s) => keyOf(s.x, s.y)));
  const gateSet = new Set((level.gates ?? []).map((g) => keyOf(g.x, g.y)));

  const teleportDestMap = new Map<string, Coord>();
  for (const pair of level.teleports ?? []) {
    teleportDestMap.set(keyOf(pair.a.x, pair.a.y), pair.b);
    teleportDestMap.set(keyOf(pair.b.x, pair.b.y), pair.a);
  }

  let x = level.start.x;
  let y = level.start.y;
  let dir: Direction = level.start.dir;
  let petX = x;
  let petY = y;
  const collected = new Set<string>();
  let gatesOpen = (level.gates?.length ?? 0) === 0;

  const checkPickups = (): boolean => {
    const k = keyOf(x, y);
    if (gemSet.has(k)) {
      collected.add(k);
    }
    if (switchSet.has(k) && !gatesOpen) {
      gatesOpen = true;
      return true;
    }
    return false;
  };

  checkPickups();

  const frames: SimFrame[] = [
    {
      stepIndex: 0,
      activeBlockId: null,
      x,
      y,
      dir,
      petX,
      petY,
      action: 'start',
      collectedGems: Array.from(collected),
      gatesOpen,
    },
  ];

  let stepCounter = 0;
  let finished: 'win' | 'fail' | null = null;
  let failReason: string | undefined;

  const isInBounds = (tx: number, ty: number) =>
    tx >= 0 && ty >= 0 && tx < cols && ty < rows;

  const isBlockedForWalk = (tx: number, ty: number): 'wall' | 'water' | 'gate' | 'ok' => {
    if (!isInBounds(tx, ty)) return 'wall';
    const tile = level.grid[ty][tx];
    if (tile === 'empty' || tile === 'wall' || tile === 'hurdle') return 'wall';
    if (tile === 'water') return 'water';
    if (!gatesOpen && gateSet.has(keyOf(tx, ty))) return 'gate';
    return 'ok';
  };

  const isJumpableObstacle = (tx: number, ty: number): boolean => {
    if (!isInBounds(tx, ty)) return false;
    const tile = level.grid[ty][tx];
    return tile === 'water' || tile === 'hurdle';
  };

  const isWallOrEdgeOrGate = (tx: number, ty: number): boolean => {
    if (!isInBounds(tx, ty)) return true;
    const tile = level.grid[ty][tx];
    if (tile === 'empty' || tile === 'wall') return true;
    if (!gatesOpen && gateSet.has(keyOf(tx, ty))) return true;
    return false;
  };

  const stateSignature = () => `${x},${y},${dir},${gatesOpen ? 1 : 0},${collected.size}`;

  const triggerTeleportIfPresent = (activeBlockId: string): boolean => {
    const dest = teleportDestMap.get(keyOf(x, y));
    if (!dest) return false;
    stepCounter += 1;
    petX = x;
    petY = y;
    x = dest.x;
    y = dest.y;
    checkPickups();
    const atGoal = x === level.goal.x && y === level.goal.y;
    frames.push({
      stepIndex: stepCounter,
      activeBlockId,
      x,
      y,
      dir,
      petX,
      petY,
      action: atGoal ? 'win' : 'teleport',
      collectedGems: Array.from(collected),
      gatesOpen,
    });
    if (atGoal) {
      finished = 'win';
    }
    return true;
  };

  const applyIceSlideIfPresent = (
    activeBlockId: string,
    dx: number,
    dy: number
  ) => {
    let slideGuard = 0;
    const maxSlide = Math.max(cols, rows) + 2;
    while (!finished && isInBounds(x, y) && level.grid[y][x] === 'ice' && slideGuard < maxSlide) {
      slideGuard += 1;
      const nx = x + dx;
      const ny = y + dy;
      const nextStatus = isBlockedForWalk(nx, ny);

      if (nextStatus === 'wall' || nextStatus === 'gate') {
        break;
      }

      if (nextStatus === 'water') {
        stepCounter += 1;
        petX = x;
        petY = y;
        x = nx;
        y = ny;
        frames.push({
          stepIndex: stepCounter,
          activeBlockId,
          x,
          y,
          dir,
          petX,
          petY,
          action: 'splash',
          collectedGems: Array.from(collected),
          gatesOpen,
          message: 'אופס! קודי החליק על הקרח ישר למים!',
        });
        finished = 'fail';
        failReason = 'אופס! קודי החליק על הקרח ונפל למים.';
        return;
      }

      stepCounter += 1;
      petX = x;
      petY = y;
      x = nx;
      y = ny;
      const openedSwitch = checkPickups();
      const atGoal = x === level.goal.x && y === level.goal.y;

      frames.push({
        stepIndex: stepCounter,
        activeBlockId,
        x,
        y,
        dir,
        petX,
        petY,
        action: atGoal ? 'win' : openedSwitch ? 'switch' : 'slide',
        collectedGems: Array.from(collected),
        gatesOpen,
      });

      if (atGoal) {
        finished = 'win';
        return;
      }

      if (triggerTeleportIfPresent(activeBlockId)) {
        return;
      }
    }
  };

  const executeList = (blocks: CodeBlock[], fnDepth = 0) => {
    for (const block of blocks) {
      if (finished) return;
      if (stepCounter >= MAX_STEPS) {
        finished = 'fail';
        failReason = 'התוכנית ארוכה מדי! נסו לקצר את הלולאה או הפונקציה.';
        return;
      }

      if (block.type === 'loop') {
        const repeat = Math.max(1, Math.min(8, block.count ?? 2));
        for (let i = 0; i < repeat; i++) {
          if (finished) return;
          executeList(block.children ?? [], fnDepth);
        }
        continue;
      }

      if (block.type === 'if_obstacle') {
        const { dx, dy } = DIR_DELTAS[dir];
        if (isJumpableObstacle(x + dx, y + dy)) {
          executeList(block.children ?? [], fnDepth);
        }
        continue;
      }

      if (block.type === 'if_else') {
        const { dx, dy } = DIR_DELTAS[dir];
        if (isJumpableObstacle(x + dx, y + dy)) {
          executeList(block.children ?? [], fnDepth);
        } else {
          executeList(block.elseChildren ?? [], fnDepth);
        }
        continue;
      }

      if (block.type === 'if_wall') {
        const { dx, dy } = DIR_DELTAS[dir];
        if (isWallOrEdgeOrGate(x + dx, y + dy)) {
          executeList(block.children ?? [], fnDepth);
        }
        continue;
      }

      if (block.type === 'while_clear') {
        let guard = 0;
        const maxIter = Math.max(cols * rows * 2, 48);
        while (!finished && stepCounter < MAX_STEPS && guard < maxIter) {
          const { dx, dy } = DIR_DELTAS[dir];
          if (isBlockedForWalk(x + dx, y + dy) !== 'ok') {
            break;
          }
          const before = stateSignature();
          guard += 1;
          executeList(block.children ?? [], fnDepth);
          if (!finished && stateSignature() === before) {
            finished = 'fail';
            failReason = 'לולאת "כל עוד פנוי" צריכה פקודת תנועה בפנים כדי להמשיך!';
            return;
          }
        }
        continue;
      }

      if (block.type === 'until_goal') {
        let guard = 0;
        const maxIter = Math.max(cols * rows * 3, 64);
        while (
          !finished &&
          !(x === level.goal.x && y === level.goal.y) &&
          stepCounter < MAX_STEPS &&
          guard < maxIter
        ) {
          const before = stateSignature();
          guard += 1;
          executeList(block.children ?? [], fnDepth);
          if (!finished && stateSignature() === before) {
            finished = 'fail';
            failReason = 'לולאת "עד השער" נתקעה באותו מקום! הוסיפו פקודת תנועה או פנייה.';
            return;
          }
        }
        if (!finished && stepCounter >= MAX_STEPS) {
          finished = 'fail';
          failReason = 'התוכנית ארוכה מדי! בדקו את תנאי הפנייה בלולאה.';
          return;
        }
        continue;
      }

      if (block.type === 'call_fn') {
        if (fnDepth >= MAX_FN_DEPTH) {
          finished = 'fail';
          failReason = 'הפונקציה קוראת לעצמה יותר מדי פעמים! הוציאו את "הפעל פונקציה" מתוך הפונקציה.';
          return;
        }
        executeList(functionBody, fnDepth + 1);
        continue;
      }

      stepCounter += 1;

      if (block.type === 'turn_right') {
        dir = ((dir + 1) % 4) as Direction;
        frames.push({
          stepIndex: stepCounter,
          activeBlockId: block.id,
          x,
          y,
          dir,
          petX,
          petY,
          action: 'turn',
          collectedGems: Array.from(collected),
          gatesOpen,
        });
        continue;
      }

      if (block.type === 'turn_left') {
        dir = ((dir + 3) % 4) as Direction;
        frames.push({
          stepIndex: stepCounter,
          activeBlockId: block.id,
          x,
          y,
          dir,
          petX,
          petY,
          action: 'turn',
          collectedGems: Array.from(collected),
          gatesOpen,
        });
        continue;
      }

      if (block.type === 'forward') {
        const { dx, dy } = DIR_DELTAS[dir];
        const nx = x + dx;
        const ny = y + dy;
        const status = isBlockedForWalk(nx, ny);

        if (status === 'water') {
          petX = x;
          petY = y;
          x = nx;
          y = ny;
          frames.push({
            stepIndex: stepCounter,
            activeBlockId: block.id,
            x,
            y,
            dir,
            petX,
            petY,
            action: 'splash',
            collectedGems: Array.from(collected),
            gatesOpen,
            message: 'אופס! קודי נפל למים. נסו קפיצה מעל הנחל!',
          });
          finished = 'fail';
          failReason = 'אופס! קודי נפל למים. נסו פקודת קפיצה!';
          return;
        }

        if (status === 'gate') {
          frames.push({
            stepIndex: stepCounter,
            activeBlockId: block.id,
            x,
            y,
            dir,
            petX,
            petY,
            action: 'bump',
            collectedGems: Array.from(collected),
            gatesOpen,
            message: 'השער נעול! הפעילו קודם את המתג הצהוב.',
          });
          finished = 'fail';
          failReason = 'השער נעול! דרכו קודם על המתג הצהוב.';
          return;
        }

        if (status === 'wall') {
          frames.push({
            stepIndex: stepCounter,
            activeBlockId: block.id,
            x,
            y,
            dir,
            petX,
            petY,
            action: 'bump',
            collectedGems: Array.from(collected),
            gatesOpen,
            message: 'אופס! יש מכשול או קצה שביל לפני קודי.',
          });
          finished = 'fail';
          failReason = 'אופס! קודי נתקל במכשול או יצא מהשביל.';
          return;
        }

        petX = x;
        petY = y;
        x = nx;
        y = ny;
        const openedSwitch = checkPickups();
        const atGoal = x === level.goal.x && y === level.goal.y;

        frames.push({
          stepIndex: stepCounter,
          activeBlockId: block.id,
          x,
          y,
          dir,
          petX,
          petY,
          action: atGoal ? 'win' : openedSwitch ? 'switch' : 'move',
          collectedGems: Array.from(collected),
          gatesOpen,
        });

        if (atGoal) {
          finished = 'win';
          return;
        }

        if (!triggerTeleportIfPresent(block.id)) {
          applyIceSlideIfPresent(block.id, dx, dy);
        }
        continue;
      }

      if (block.type === 'jump') {
        const { dx, dy } = DIR_DELTAS[dir];
        const midX = x + dx;
        const midY = y + dy;
        const landX = x + dx * 2;
        const landY = y + dy * 2;

        // Tall walls cannot be jumped over
        if (isInBounds(midX, midY) && level.grid[midY][midX] === 'wall') {
          frames.push({
            stepIndex: stepCounter,
            activeBlockId: block.id,
            x,
            y,
            dir,
            petX,
            petY,
            action: 'bump',
            collectedGems: Array.from(collected),
            gatesOpen,
            message: 'אי אפשר לקפוץ מעל קיר גבוה!',
          });
          finished = 'fail';
          failReason = 'אי אפשר לקפוץ מעל קיר גבוה!';
          return;
        }

        const landStatus = isBlockedForWalk(landX, landY);
        if (landStatus === 'water') {
          petX = x;
          petY = y;
          x = landX;
          y = landY;
          frames.push({
            stepIndex: stepCounter,
            activeBlockId: block.id,
            x,
            y,
            dir,
            petX,
            petY,
            action: 'splash',
            collectedGems: Array.from(collected),
            gatesOpen,
            message: 'אופס! הנחיתה הייתה בתוך המים.',
          });
          finished = 'fail';
          failReason = 'אופס! הנחיתה הייתה בתוך המים.';
          return;
        }

        if (landStatus === 'gate' || landStatus === 'wall') {
          frames.push({
            stepIndex: stepCounter,
            activeBlockId: block.id,
            x,
            y,
            dir,
            petX,
            petY,
            action: 'bump',
            collectedGems: Array.from(collected),
            gatesOpen,
            message: 'אין מקום פנוי לנחיתה אחרי הקפיצה!',
          });
          finished = 'fail';
          failReason = 'אין מקום פנוי לנחיתה אחרי הקפיצה!';
          return;
        }

        petX = x;
        petY = y;
        x = landX;
        y = landY;
        const openedSwitch = checkPickups();
        const atGoal = x === level.goal.x && y === level.goal.y;

        frames.push({
          stepIndex: stepCounter,
          activeBlockId: block.id,
          x,
          y,
          dir,
          petX,
          petY,
          action: atGoal ? 'win' : openedSwitch ? 'switch' : 'jump',
          collectedGems: Array.from(collected),
          gatesOpen,
        });

        if (atGoal) {
          finished = 'win';
          return;
        }

        if (!triggerTeleportIfPresent(block.id)) {
          applyIceSlideIfPresent(block.id, dx, dy);
        }
      }
    }
  };

  executeList(program, 0);

  const blockCount = countProgramBlocks(program, functionBody);
  const totalGems = level.gems.length;
  const gemsCollected = collected.size;

  if (finished === 'win') {
    let stars: 1 | 2 | 3 = 1;
    const allGems = gemsCollected >= totalGems;
    const optimal = blockCount <= level.optimalBlockCount;
    if (allGems && optimal) {
      stars = 3;
    } else if (allGems || optimal) {
      stars = 2;
    }
    return {
      outcome: 'win',
      frames,
      gemsCollected,
      totalGems,
      blockCount,
      starsEarned: stars,
    };
  }

  if (finished === 'fail') {
    return {
      outcome: 'fail',
      failReason: failReason ?? 'נסו לשנות את רצף הפקודות!',
      frames,
      gemsCollected,
      totalGems,
      blockCount,
      starsEarned: 0,
    };
  }

  return {
    outcome: 'incomplete',
    failReason: 'קודי עדיין לא הגיע לשער הזוהר! הוסיפו עוד פקודות.',
    frames,
    gemsCollected,
    totalGems,
    blockCount,
    starsEarned: 0,
  };
}
