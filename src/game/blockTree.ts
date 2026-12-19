import { BlockType, CodeBlock } from './types';

export interface DropTarget {
  parentId: string | null; // null = root program
  branch?: 'then' | 'else';
  index: number;
}

export function isContainerBlockType(type: BlockType): boolean {
  return (
    type === 'loop' ||
    type === 'if_obstacle' ||
    type === 'if_else' ||
    type === 'while_clear' ||
    type === 'if_wall' ||
    type === 'until_goal'
  );
}

export function containsBlockId(list: CodeBlock[], targetId: string): boolean {
  for (const item of list) {
    if (item.id === targetId) return true;
    if (item.children && containsBlockId(item.children, targetId)) return true;
    if (item.elseChildren && containsBlockId(item.elseChildren, targetId)) return true;
  }
  return false;
}

export function findBlockById(list: CodeBlock[], id: string): CodeBlock | null {
  for (const item of list) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findBlockById(item.children, id);
      if (found) return found;
    }
    if (item.elseChildren) {
      const foundElse = findBlockById(item.elseChildren, id);
      if (foundElse) return foundElse;
    }
  }
  return null;
}

/**
 * Checks whether dropping `draggedId` into `targetParentId` would create a cycle
 * (dropping a container inside itself or one of its own descendants).
 */
export function isInvalidNesting(
  program: CodeBlock[],
  draggedId: string,
  targetParentId: string | null
): boolean {
  if (!targetParentId) return false;
  if (draggedId === targetParentId) return true;
  const draggedBlock = findBlockById(program, draggedId);
  if (!draggedBlock) return false;
  if (draggedBlock.children && containsBlockId(draggedBlock.children, targetParentId)) {
    return true;
  }
  if (draggedBlock.elseChildren && containsBlockId(draggedBlock.elseChildren, targetParentId)) {
    return true;
  }
  return false;
}

/**
 * Inserts `newBlock` into `program` at `target.parentId` (null = root), optional `branch`, and `target.index`.
 */
export function insertBlockAt(
  program: CodeBlock[],
  newBlock: CodeBlock,
  target: DropTarget
): CodeBlock[] {
  if (target.parentId === null) {
    const idx = Math.max(0, Math.min(program.length, target.index));
    const copy = [...program];
    copy.splice(idx, 0, newBlock);
    return copy;
  }

  return program.map((item) => {
    if (item.id === target.parentId && isContainerBlockType(item.type)) {
      if (item.type === 'if_else' && target.branch === 'else') {
        const elseChildren = item.elseChildren ?? [];
        const idx = Math.max(0, Math.min(elseChildren.length, target.index));
        const nextElse = [...elseChildren];
        nextElse.splice(idx, 0, newBlock);
        return { ...item, elseChildren: nextElse };
      }
      const children = item.children ?? [];
      const idx = Math.max(0, Math.min(children.length, target.index));
      const nextChildren = [...children];
      nextChildren.splice(idx, 0, newBlock);
      return { ...item, children: nextChildren };
    }
    let nextItem = item;
    if (item.children) {
      nextItem = { ...nextItem, children: insertBlockAt(item.children, newBlock, target) };
    }
    if (item.elseChildren) {
      nextItem = {
        ...nextItem,
        elseChildren: insertBlockAt(item.elseChildren, newBlock, target),
      };
    }
    return nextItem;
  });
}

function findLocation(
  list: CodeBlock[],
  id: string,
  parentId: string | null = null,
  branch: 'then' | 'else' = 'then'
): { parentId: string | null; branch: 'then' | 'else'; index: number } | null {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return { parentId, branch, index: i };
    }
    const children = list[i].children;
    if (children) {
      const found = findLocation(children, id, list[i].id, 'then');
      if (found) return found;
    }
    const elseChildren = list[i].elseChildren;
    if (elseChildren) {
      const foundElse = findLocation(elseChildren, id, list[i].id, 'else');
      if (foundElse) return foundElse;
    }
  }
  return null;
}

function removeAndExtract(
  list: CodeBlock[],
  id: string
): { list: CodeBlock[]; extracted: CodeBlock | null } {
  let extracted: CodeBlock | null = null;
  const next: CodeBlock[] = [];
  for (const item of list) {
    if (item.id === id) {
      extracted = item;
      continue;
    }
    let updated = item;
    if (item.children) {
      const res = removeAndExtract(item.children, id);
      if (res.extracted) {
        extracted = res.extracted;
        updated = { ...updated, children: res.list };
        next.push(updated);
        continue;
      }
    }
    if (item.elseChildren) {
      const resElse = removeAndExtract(item.elseChildren, id);
      if (resElse.extracted) {
        extracted = resElse.extracted;
        updated = { ...updated, elseChildren: resElse.list };
        next.push(updated);
        continue;
      }
    }
    next.push(updated);
  }
  return { list: next, extracted };
}

/**
 * Moves an existing block (identified by `draggedId`) to `target`, preserving its children
 * and adjusting the target index if moving downward within the same parent/branch.
 */
export function moveExistingBlockTo(
  program: CodeBlock[],
  draggedId: string,
  target: DropTarget
): CodeBlock[] {
  if (isInvalidNesting(program, draggedId, target.parentId)) {
    return program;
  }

  const origin = findLocation(program, draggedId);
  if (!origin) return program;

  const targetBranch = target.branch ?? 'then';
  let adjustedIndex = target.index;
  if (
    origin.parentId === target.parentId &&
    origin.branch === targetBranch &&
    origin.index < target.index
  ) {
    adjustedIndex = Math.max(0, target.index - 1);
  }

  const { list: withoutDragged, extracted } = removeAndExtract(program, draggedId);
  if (!extracted) return program;

  return insertBlockAt(withoutDragged, extracted, {
    parentId: target.parentId,
    branch: targetBranch,
    index: adjustedIndex,
  });
}
