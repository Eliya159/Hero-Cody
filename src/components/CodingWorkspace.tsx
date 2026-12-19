import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Bug,
  ChevronDown,
  ChevronUp,
  CornerUpLeft,
  CornerUpRight,
  Gauge,
  GitBranch,
  GripVertical,
  Lightbulb,
  Navigation,
  Play,
  Puzzle,
  Repeat,
  RotateCcw,
  Shield,
  ShieldAlert,
  Square,
  StepForward,
  Target,
  Trash2,
  Undo2,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  containsBlockId,
  DropTarget,
  isContainerBlockType,
  isInvalidNesting,
} from '../game/blockTree';
import { countProgramBlocks } from '../game/engine';
import { BlockType, CodeBlock, LevelDef } from '../game/types';

interface CodingWorkspaceProps {
  level: LevelDef;
  program: CodeBlock[];
  functionBody?: CodeBlock[];
  activeSection?: 'main' | 'fn';
  activeTargetContainerId: string | null;
  activeTargetBranch?: 'then' | 'else';
  activeBlockId: string | null;
  isRunning: boolean;
  showHint: boolean;
  onSelectSection?: (section: 'main' | 'fn') => void;
  onSelectContainer: (id: string | null, branch?: 'then' | 'else') => void;
  onAddBlock: (type: BlockType) => void;
  onInsertBlockAt: (type: BlockType, target: DropTarget) => void;
  onMoveBlockTo: (draggedId: string, target: DropTarget) => void;
  onRemoveBlock: (id: string) => void;
  onMoveBlock: (id: string, delta: -1 | 1) => void;
  onUpdateLoopCount: (id: string, count: number) => void;
  onClearProgram: () => void;
  onClearFunction?: () => void;
  canUndo?: boolean;
  onUndo?: () => void;
  runSpeed?: 'slow' | 'normal' | 'fast';
  onCycleRunSpeed?: () => void;
  onRun: () => void;
  onStep: () => void;
  onStop: () => void;
  onResetBoard: () => void;
  onToggleHint: () => void;
  narrationSupported?: boolean;
  muted?: boolean;
  isSpeakingHint?: boolean;
  onNarrateHint?: () => void;
  bugHuntBanner?: {
    title: string;
    symptom: string;
    onRestoreBuggyCode: () => void;
  };
}

const BLOCK_META: Record<
  BlockType,
  {
    label: string;
    bgClass: string;
    borderHex: string;
    fillHex: string;
    darkHex: string;
    icon: React.ReactNode;
  }
> = {
  forward: {
    label: 'זוז קדימה',
    bgClass: 'bg-sky-500 hover:bg-sky-400',
    fillHex: '#0ea5e9',
    darkHex: '#0369a1',
    borderHex: '#0284c7',
    icon: <ArrowUp className="w-5 h-5" />,
  },
  turn_right: {
    label: 'הסתובב ימינה',
    bgClass: 'bg-emerald-500 hover:bg-emerald-400',
    fillHex: '#10b981',
    darkHex: '#047857',
    borderHex: '#059669',
    icon: <CornerUpRight className="w-5 h-5" />,
  },
  turn_left: {
    label: 'הסתובב שמאלה',
    bgClass: 'bg-teal-500 hover:bg-teal-400',
    fillHex: '#14b8a6',
    darkHex: '#0f766e',
    borderHex: '#0d9488',
    icon: <CornerUpLeft className="w-5 h-5" />,
  },
  jump: {
    label: 'קפוץ',
    bgClass: 'bg-amber-500 hover:bg-amber-400',
    fillHex: '#f59e0b',
    darkHex: '#b45309',
    borderHex: '#d97706',
    icon: <Zap className="w-5 h-5" />,
  },
  loop: {
    label: 'חזור על פעולה',
    bgClass: 'bg-violet-600 hover:bg-violet-500',
    fillHex: '#7c3aed',
    darkHex: '#5b21b6',
    borderHex: '#6d28d9',
    icon: <Repeat className="w-5 h-5" />,
  },
  if_obstacle: {
    label: 'אם יש מכשול',
    bgClass: 'bg-rose-500 hover:bg-rose-400',
    fillHex: '#f43f5e',
    darkHex: '#be123c',
    borderHex: '#e11d48',
    icon: <ShieldAlert className="w-5 h-5" />,
  },
  if_else: {
    label: 'אם מכשול / אחרת',
    bgClass: 'bg-orange-600 hover:bg-orange-500',
    fillHex: '#ea580c',
    darkHex: '#9a3412',
    borderHex: '#c2410c',
    icon: <GitBranch className="w-5 h-5" />,
  },
  while_clear: {
    label: 'כל עוד פנוי',
    bgClass: 'bg-teal-600 hover:bg-teal-500',
    fillHex: '#0d9488',
    darkHex: '#115e59',
    borderHex: '#0f766e',
    icon: <Navigation className="w-5 h-5" />,
  },
  if_wall: {
    label: 'אם יש קיר',
    bgClass: 'bg-amber-700 hover:bg-amber-600',
    fillHex: '#b45309',
    darkHex: '#78350f',
    borderHex: '#92400e',
    icon: <Shield className="w-5 h-5" />,
  },
  until_goal: {
    label: 'עד השער',
    bgClass: 'bg-purple-700 hover:bg-purple-600',
    fillHex: '#7c3aed',
    darkHex: '#4c1d95',
    borderHex: '#6d28d9',
    icon: <Target className="w-5 h-5" />,
  },
  call_fn: {
    label: 'הפעל פונקציה',
    bgClass: 'bg-indigo-600 hover:bg-indigo-500',
    fillHex: '#4f46e5',
    darkHex: '#3730a3',
    borderHex: '#4338ca',
    icon: <Puzzle className="w-5 h-5" />,
  },
};

interface DragSession {
  source: 'palette' | 'program';
  blockType: BlockType;
  draggedId?: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
}

export const CodingWorkspace: React.FC<CodingWorkspaceProps> = ({
  level,
  program,
  functionBody = [],
  activeSection = 'main',
  activeTargetContainerId,
  activeTargetBranch = 'then',
  activeBlockId,
  isRunning,
  showHint,
  onSelectSection,
  onSelectContainer,
  onAddBlock,
  onInsertBlockAt,
  onMoveBlockTo,
  onRemoveBlock,
  onMoveBlock,
  onUpdateLoopCount,
  onClearProgram,
  onClearFunction,
  canUndo = false,
  onUndo,
  runSpeed = 'normal',
  onCycleRunSpeed,
  onRun,
  onStep,
  onStop,
  onResetBoard,
  onToggleHint,
  narrationSupported = false,
  muted = false,
  isSpeakingHint = false,
  onNarrateHint,
  bugHuntBanner,
}) => {
  const usedCount = countProgramBlocks(program, functionBody);
  const [drag, setDrag] = useState<DragSession | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const [overTrash, setOverTrash] = useState(false);

  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const paletteRef = useRef<HTMLDivElement | null>(null);

  // Refs to avoid stale closures inside global pointer listeners
  const dragRef = useRef<DragSession | null>(null);
  const dropTargetRef = useRef<DropTarget | null>(null);
  const overTrashRef = useRef(false);
  const programRef = useRef(program);
  programRef.current = program;
  const functionBodyRef = useRef(functionBody);
  functionBodyRef.current = functionBody;

  const callbacksRef = useRef({
    onAddBlock,
    onInsertBlockAt,
    onMoveBlockTo,
    onRemoveBlock,
    onSelectContainer,
  });
  callbacksRef.current = {
    onAddBlock,
    onInsertBlockAt,
    onMoveBlockTo,
    onRemoveBlock,
    onSelectContainer,
  };

  const resolveDropTargetAtPoint = (
    clientX: number,
    clientY: number,
    draggedId?: string
  ): { target: DropTarget | null; isTrash: boolean } => {
    // Check if dragging an existing program block back over palette (delete zone)
    if (draggedId && paletteRef.current) {
      const pRect = paletteRef.current.getBoundingClientRect();
      if (
        clientX >= pRect.left &&
        clientX <= pRect.right &&
        clientY >= pRect.top &&
        clientY <= pRect.bottom
      ) {
        return { target: null, isTrash: true };
      }
    }

    const container = workspaceRef.current;
    if (!container) return { target: null, isTrash: false };

    const cRect = container.getBoundingClientRect();
    const insideWorkspace =
      clientX >= cRect.left - 24 &&
      clientX <= cRect.right + 24 &&
      clientY >= cRect.top - 24 &&
      clientY <= cRect.bottom + 24;

    if (!insideWorkspace) return { target: null, isTrash: false };

    const slots = Array.from(
      container.querySelectorAll<HTMLElement>('[data-drop-parent]')
    );

    let best: DropTarget | null = null;
    let bestDist = Infinity;

    for (const el of slots) {
      const parentAttr = el.dataset.dropParent ?? 'root';
      const parentId = parentAttr === 'root' ? null : parentAttr;
      const index = Number(el.dataset.dropIndex ?? '0');
      const branchAttr = el.dataset.dropBranch;
      const branch: 'then' | 'else' | undefined =
        branchAttr === 'else' ? 'else' : branchAttr === 'then' ? 'then' : undefined;

      if (draggedId && parentId !== 'fn_root') {
        const tree =
          parentId && containsBlockId(functionBodyRef.current, parentId)
            ? functionBodyRef.current
            : programRef.current;
        if (isInvalidNesting(tree, draggedId, parentId)) {
          continue;
        }
      }

      const r = el.getBoundingClientRect();
      // Prefer slots near the pointer vertically & horizontally
      const cx = Math.max(r.left, Math.min(clientX, r.right));
      const cy = (r.top + r.bottom) / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx * 0.45, dy);

      if (dist < bestDist) {
        bestDist = dist;
        best = { parentId, branch, index };
      }
    }

    if (!best && insideWorkspace) {
      best = { parentId: null, index: programRef.current.length };
    }

    return { target: best, isTrash: false };
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur) return;

      const movedDist = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
      const nextActive = cur.active || movedDist > 8;

      const updated: DragSession = {
        ...cur,
        x: e.clientX,
        y: e.clientY,
        active: nextActive,
      };
      dragRef.current = updated;
      setDrag(updated);

      if (nextActive) {
        const resolved = resolveDropTargetAtPoint(e.clientX, e.clientY, cur.draggedId);
        dropTargetRef.current = resolved.target;
        overTrashRef.current = resolved.isTrash;
        setDropTarget(resolved.target);
        setOverTrash(resolved.isTrash);
      }
    };

    const handleUp = () => {
      const cur = dragRef.current;
      if (!cur) return;

      const target = dropTargetRef.current;
      const trash = overTrashRef.current;

      dragRef.current = null;
      dropTargetRef.current = null;
      overTrashRef.current = false;
      setDrag(null);
      setDropTarget(null);
      setOverTrash(false);

      if (!cur.active) {
        // Short tap behavior
        if (cur.source === 'palette') {
          callbacksRef.current.onAddBlock(cur.blockType);
        } else if (
          cur.source === 'program' &&
          cur.draggedId &&
          isContainerBlockType(cur.blockType)
        ) {
          callbacksRef.current.onSelectContainer(
            activeTargetContainerId === cur.draggedId && activeTargetBranch === 'then'
              ? null
              : cur.draggedId,
            'then'
          );
        }
        return;
      }

      // Drop behavior after drag
      if (cur.source === 'palette' && target) {
        callbacksRef.current.onInsertBlockAt(cur.blockType, target);
      } else if (cur.source === 'program' && cur.draggedId) {
        if (trash) {
          callbacksRef.current.onRemoveBlock(cur.draggedId);
        } else if (target) {
          callbacksRef.current.onMoveBlockTo(cur.draggedId, target);
        }
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [activeTargetContainerId, activeTargetBranch]);

  const startPalettePointer = (type: BlockType, e: React.PointerEvent) => {
    if (isRunning || e.button > 0) return;
    const session: DragSession = {
      source: 'palette',
      blockType: type,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      active: false,
    };
    dragRef.current = session;
    setDrag(session);
  };

  const startProgramPointer = (block: CodeBlock, e: React.PointerEvent) => {
    if (isRunning || e.button > 0) return;
    // Ignore pointer starts on inner action buttons (+, -, up, down, delete)
    const targetEl = e.target as HTMLElement;
    if (targetEl.closest('[data-block-control="true"]')) {
      return;
    }
    const session: DragSession = {
      source: 'program',
      blockType: block.type,
      draggedId: block.id,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      active: false,
    };
    dragRef.current = session;
    setDrag(session);
  };

  const renderDropSlot = (
    parentId: string | null,
    index: number,
    isEmptyContainer = false,
    branch: 'then' | 'else' = 'then'
  ) => {
    const isHovered =
      drag?.active &&
      dropTarget !== null &&
      dropTarget.parentId === parentId &&
      (dropTarget.branch ?? 'then') === branch &&
      dropTarget.index === index;

    return (
      <div
        key={`slot-${parentId ?? 'root'}-${branch}-${index}`}
        data-drop-parent={parentId ?? 'root'}
        data-drop-branch={branch}
        data-drop-index={index}
        className={`transition-all rounded-full ${
          isHovered
            ? 'h-3.5 my-1 bg-amber-400 border-2 border-white shadow-sm'
            : isEmptyContainer
            ? 'min-h-[38px] rounded-2xl border-2 border-dashed border-slate-300/90 flex items-center justify-center text-xs font-semibold text-slate-500 px-3 py-2'
            : 'h-2 my-0.5'
        }`}
      >
        {isEmptyContainer && !isHovered
          ? parentId === null
            ? 'גררו או הקישו על פקודות למעלה כדי לבנות את הקוד של קודי!'
            : parentId === 'fn_root'
            ? 'גררו פקודות לכאן או לחצו "ערוך פונקציה" להגדרה'
            : branch === 'else'
            ? 'גררו או הקישו להוספה לענף "אחרת"'
            : 'גררו פקודות לכאן או הקישו להוספה פנימה'
          : null}
      </div>
    );
  };

  const getContainerTitle = (block: CodeBlock): string => {
    switch (block.type) {
      case 'loop':
        return `חזור על פעולה ${block.count ?? 2}×`;
      case 'if_obstacle':
        return 'אם יש מכשול לפניי';
      case 'if_else':
        return 'אם יש מכשול לפניי:';
      case 'while_clear':
        return 'כל עוד הדרך פנויה';
      case 'if_wall':
        return 'אם יש קיר לפניי';
      case 'until_goal':
        return 'חזור עד השער';
      default:
        return BLOCK_META[block.type].label;
    }
  };

  const renderScratchStack = (
    blocks: CodeBlock[],
    parentId: string | null = null,
    branch: 'then' | 'else' = 'then'
  ) => {
    if (blocks.length === 0) {
      return renderDropSlot(parentId, 0, true, branch);
    }

    return (
      <div className="flex flex-col">
        {renderDropSlot(parentId, 0, false, branch)}
        {blocks.map((block, index) => {
          const meta = BLOCK_META[block.type];
          const isContainer = isContainerBlockType(block.type);
          const isThenTarget =
            isContainer &&
            activeTargetContainerId === block.id &&
            activeTargetBranch === 'then';
          const isElseTarget =
            block.type === 'if_else' &&
            activeTargetContainerId === block.id &&
            activeTargetBranch === 'else';
          const isTarget = isThenTarget || isElseTarget;
          const isActiveStep = activeBlockId === block.id;
          const isBeingDragged = drag?.active && drag.draggedId === block.id;

          return (
            <React.Fragment key={block.id}>
              <div
                onPointerDown={(e) => startProgramPointer(block, e)}
                style={{ touchAction: 'none' }}
                className={`relative select-none transition-all ${
                  isBeingDragged ? 'opacity-40 scale-95' : ''
                }`}
              >
                {/* Scratch-style Top Puzzle Notch Tab */}
                <div
                  className="mr-6 w-8 h-1.5 rounded-t-md"
                  style={{ backgroundColor: meta.fillHex }}
                  aria-hidden="true"
                />

                {isContainer ? (
                  /* Scratch C-Block / E-Block Container */
                  <div
                    className={`rounded-2xl overflow-hidden shadow-sm transition-all ${
                      isActiveStep
                        ? 'ring-4 ring-amber-400'
                        : isTarget
                        ? 'ring-4 ring-violet-300'
                        : ''
                    }`}
                  >
                    {/* Container Top Header */}
                    <div
                      className="px-3 py-2.5 text-white flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
                      style={{
                        backgroundColor: meta.fillHex,
                        borderBottom: `3px solid ${meta.darkHex}`,
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <GripVertical className="w-4 h-4 opacity-75 shrink-0" />
                        <span className="shrink-0">{meta.icon}</span>
                        <span className="font-bold text-sm sm:text-base truncate">
                          {getContainerTitle(block)}
                        </span>
                        <button
                          type="button"
                          data-block-control="true"
                          disabled={isRunning}
                          onClick={() =>
                            onSelectContainer(isThenTarget ? null : block.id, 'then')
                          }
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-lg shrink-0 cursor-pointer ${
                            isThenTarget
                              ? 'bg-amber-300 text-slate-900'
                              : 'bg-white/20 hover:bg-white/30 text-white'
                          }`}
                        >
                          {isThenTarget ? 'מוסיף פנימה' : 'בחר'}
                        </button>
                      </div>

                      {/* Loop Repeat Stepper */}
                      {block.type === 'loop' && (
                        <div className="flex items-center gap-1 shrink-0" data-block-control="true">
                          <button
                            type="button"
                            disabled={isRunning || (block.count ?? 2) <= 2}
                            onClick={() => onUpdateLoopCount(block.id, (block.count ?? 2) - 1)}
                            aria-label="הקטן מספר חזרות"
                            className="w-8 h-8 rounded-lg bg-white/25 hover:bg-white/35 disabled:opacity-40 text-white font-bold text-base flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-code font-bold text-white w-6 text-center tabular-nums text-sm">
                            ×{block.count ?? 2}
                          </span>
                          <button
                            type="button"
                            disabled={isRunning || (block.count ?? 2) >= 5}
                            onClick={() => onUpdateLoopCount(block.id, (block.count ?? 2) + 1)}
                            aria-label="הגדל מספר חזרות"
                            className="w-8 h-8 rounded-lg bg-white/25 hover:bg-white/35 disabled:opacity-40 text-white font-bold text-base flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      )}

                      {/* Reorder & Remove */}
                      <div className="flex items-center gap-1 shrink-0" data-block-control="true">
                        <button
                          type="button"
                          disabled={isRunning || index === 0}
                          onClick={() => onMoveBlock(block.id, -1)}
                          aria-label={`הזז ${meta.label} למעלה`}
                          className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isRunning || index === blocks.length - 1}
                          onClick={() => onMoveBlock(block.id, 1)}
                          aria-label={`הזז ${meta.label} למטה`}
                          className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isRunning}
                          onClick={() => onRemoveBlock(block.id)}
                          aria-label={`מחק פקודה ${meta.label}`}
                          className="w-8 h-8 rounded-lg bg-rose-950/35 hover:bg-rose-950/55 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Inner THEN Mouth with RTL Right Spine */}
                    <div
                      className="pr-3 pl-2 py-2 bg-slate-100/90"
                      style={{ borderRight: `10px solid ${meta.fillHex}` }}
                    >
                      {renderScratchStack(block.children ?? [], block.id, 'then')}
                    </div>

                    {/* Optional ELSE Branch for if_else */}
                    {block.type === 'if_else' && (
                      <>
                        <div
                          className="px-3 py-1.5 text-white flex items-center justify-between gap-2"
                          style={{
                            backgroundColor: meta.fillHex,
                            borderTop: `2px solid ${meta.darkHex}`,
                            borderBottom: `2px solid ${meta.darkHex}`,
                          }}
                        >
                          <span className="font-bold text-xs sm:text-sm">
                            אחרת (כשהדרך פנויה):
                          </span>
                          <button
                            type="button"
                            data-block-control="true"
                            disabled={isRunning}
                            onClick={() =>
                              onSelectContainer(isElseTarget ? null : block.id, 'else')
                            }
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-lg shrink-0 cursor-pointer ${
                              isElseTarget
                                ? 'bg-amber-300 text-slate-900'
                                : 'bg-white/20 hover:bg-white/30 text-white'
                            }`}
                          >
                            {isElseTarget ? 'מוסיף לאחרת' : 'בחר אחרת'}
                          </button>
                        </div>
                        <div
                          className="pr-3 pl-2 py-2 bg-orange-50/75"
                          style={{ borderRight: `10px solid ${meta.fillHex}` }}
                        >
                          {renderScratchStack(block.elseChildren ?? [], block.id, 'else')}
                        </div>
                      </>
                    )}

                    {/* C-Block Bottom Arm */}
                    <div
                      className="h-3.5 rounded-b-xl"
                      style={{
                        backgroundColor: meta.fillHex,
                        borderBottom: `3px solid ${meta.darkHex}`,
                      }}
                    />
                  </div>
                ) : (
                  /* Standard Scratch Command Block */
                  <div
                    className={`rounded-2xl px-3 py-2.5 text-white flex items-center justify-between gap-2 shadow-sm cursor-grab active:cursor-grabbing transition-all ${
                      isActiveStep ? 'ring-4 ring-amber-300 scale-[1.01]' : ''
                    }`}
                    style={{
                      backgroundColor: meta.fillHex,
                      borderBottom: `4px solid ${meta.darkHex}`,
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <GripVertical className="w-4 h-4 opacity-75 shrink-0" />
                      <span className="shrink-0">{meta.icon}</span>
                      <span className="font-bold text-sm sm:text-base truncate">
                        {meta.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" data-block-control="true">
                      <button
                        type="button"
                        disabled={isRunning || index === 0}
                        onClick={() => onMoveBlock(block.id, -1)}
                        aria-label={`הזז ${meta.label} למעלה`}
                        className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isRunning || index === blocks.length - 1}
                        onClick={() => onMoveBlock(block.id, 1)}
                        aria-label={`הזז ${meta.label} למטה`}
                        className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isRunning}
                        onClick={() => onRemoveBlock(block.id)}
                        aria-label={`מחק פקודה ${meta.label}`}
                        className="w-8 h-8 rounded-lg bg-rose-950/35 hover:bg-rose-950/55 disabled:opacity-30 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {renderDropSlot(parentId, index + 1, false, branch)}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const ghostMeta = drag?.active ? BLOCK_META[drag.blockType] : null;

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-lg border-2 border-sky-100 overflow-hidden">
      {/* Header: Scratch-style Draggable + Tappable Block Palette */}
      <div
        ref={paletteRef}
        data-trash-zone="true"
        className={`p-3.5 sm:p-4 border-b transition-colors ${
          overTrash ? 'bg-rose-100 border-rose-300' : 'bg-sky-50 border-sky-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between mb-2.5 gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="font-display font-bold text-lg text-slate-800 whitespace-nowrap">
              {overTrash ? 'שחררו כאן למחיקה' : 'בלוקי קוד'}
            </h2>
            {!overTrash && (
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                גררו או הקישו
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums whitespace-nowrap">
              פקודות: {usedCount} / יעד 3★: {level.optimalBlockCount}
            </span>
            <button
              type="button"
              onClick={onToggleHint}
              aria-label="הצג רמז"
              className={`h-9 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer ${
                showHint
                  ? 'bg-amber-400 text-slate-900'
                  : 'bg-white hover:bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              רמז
            </button>
          </div>
        </div>

        {showHint && (
          <div className="mb-3 p-3 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-sm font-semibold animate-pop-in flex items-center justify-between gap-2.5">
            <span className="flex-1 min-w-0 leading-snug">💡 {level.hint}</span>
            {narrationSupported && onNarrateHint && (
              <button
                type="button"
                disabled={muted}
                data-testid="narrate-hint-btn"
                onClick={onNarrateHint}
                aria-label={isSpeakingHint ? 'עצור הקראת הרמז' : 'הקרא את הרמז'}
                title={muted ? 'בטלו השתקה כדי לשמוע קריינות' : 'הקרא רמז בעברית'}
                className={`h-11 px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${
                  isSpeakingHint
                    ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                    : 'bg-amber-200/80 hover:bg-amber-300 text-amber-950'
                }`}
              >
                {isSpeakingHint ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    עצור
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    הקרא רמז
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Palette Scratch Blocks (>= 48px touch targets, touch-action: none for smooth dragging) */}
        <div className="flex flex-wrap gap-2">
          {level.allowedBlocks.map((type) => {
            const meta = BLOCK_META[type];
            return (
              <button
                key={type}
                type="button"
                disabled={isRunning}
                onPointerDown={(e) => startPalettePointer(type, e)}
                style={{
                  touchAction: 'none',
                  backgroundColor: meta.fillHex,
                  borderBottom: `4px solid ${meta.darkHex}`,
                }}
                className="relative flex-1 min-w-[150px] min-h-[48px] px-3 py-2 rounded-2xl text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm active:translate-y-0.5 disabled:opacity-50 transition-transform cursor-grab active:cursor-grabbing whitespace-nowrap select-none"
              >
                <GripVertical className="w-4 h-4 opacity-75 shrink-0" />
                {meta.icon}
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Program Sequence Area + Optional My Function Editor */}
      <div
        ref={workspaceRef}
        data-testid="program-workspace"
        className={`flex-1 flex flex-col min-h-0 p-3.5 sm:p-4 transition-colors ${
          drag?.active && !overTrash ? 'bg-sky-50/40' : ''
        }`}
      >
        {bugHuntBanner && (
          <div
            data-testid="bughunt-active-banner"
            className="mb-3 rounded-2xl bg-rose-50 border-2 border-rose-200 p-3 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <Bug className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-rose-900">
                  מצב בלש קוד: {bugHuntBanner.title}
                </div>
                <div className="text-xs text-rose-800 font-medium leading-snug">
                  {bugHuntBanner.symptom}
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={isRunning}
              data-testid="restore-buggy-code-btn"
              onClick={bugHuntBanner.onRestoreBuggyCode}
              className="h-9 px-3 rounded-xl bg-white hover:bg-rose-100 border border-rose-300 text-rose-800 font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              שחזר קוד מקולקל
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto pl-1 min-h-[150px] space-y-3">
          {/* Main Program Stack */}
          <div
            className={
              level.supportsFunction
                ? `rounded-2xl border-2 p-2.5 transition-colors ${
                    activeSection === 'main' && !activeTargetContainerId
                      ? 'border-sky-400 bg-sky-50/50'
                      : 'border-slate-200 bg-slate-50/40'
                  }`
                : ''
            }
          >
            <div className="flex items-center justify-between mb-2 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-display font-bold text-base text-slate-800 whitespace-nowrap">
                  התוכנית שלי
                </h3>
                {level.supportsFunction && (
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={() => {
                      onSelectContainer(null);
                      onSelectSection?.('main');
                    }}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap ${
                      activeSection === 'main' && !activeTargetContainerId
                        ? 'bg-sky-600 text-white'
                        : 'bg-white text-sky-700 border border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    {activeSection === 'main' && !activeTargetContainerId ? 'מוסיף לכאן' : 'ערוך תוכנית'}
                  </button>
                )}
                {activeTargetContainerId && (
                  <button
                    type="button"
                    onClick={() => onSelectContainer(null, 'then')}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-800 cursor-pointer whitespace-nowrap"
                  >
                    צא מהבלוק
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onUndo && (
                  <button
                    type="button"
                    data-testid="undo-code-btn"
                    disabled={isRunning || !canUndo}
                    onClick={onUndo}
                    aria-label="בטל שינוי אחרון"
                    title="בטל פעולה אחרונה"
                    className="h-9 px-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-35 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    בטל
                  </button>
                )}
                {program.length > 0 && (
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={onClearProgram}
                    aria-label="נקה את כל הפקודות"
                    className="h-9 px-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4" />
                    נקה הכל
                  </button>
                )}
              </div>
            </div>

            {renderScratchStack(program, null)}
          </div>

          {/* Custom Function Stack ("הפונקציה שלי") */}
          {level.supportsFunction && (
            <div
              data-testid="function-workspace"
              className={`rounded-2xl border-2 p-2.5 transition-colors ${
                activeSection === 'fn' && !activeTargetContainerId
                  ? 'border-indigo-400 bg-indigo-50/70'
                  : 'border-indigo-200 bg-indigo-50/35'
              }`}
            >
              <div className="flex items-center justify-between mb-2 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Puzzle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <h3 className="font-display font-bold text-base text-indigo-950 whitespace-nowrap">
                    הפונקציה שלי
                  </h3>
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={() => {
                      onSelectContainer(null);
                      onSelectSection?.('fn');
                    }}
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap ${
                      activeSection === 'fn' && !activeTargetContainerId
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-100'
                    }`}
                  >
                    {activeSection === 'fn' && !activeTargetContainerId ? 'מוסיף לכאן' : 'ערוך פונקציה'}
                  </button>
                </div>
                {functionBody.length > 0 && onClearFunction && (
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={onClearFunction}
                    aria-label="נקה את הפונקציה שלי"
                    className="h-9 px-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4" />
                    נקה
                  </button>
                )}
              </div>

              {renderScratchStack(functionBody, 'fn_root')}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Execution Controls */}
      <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center gap-2">
        {!isRunning ? (
          <button
            type="button"
            data-testid="run-code-btn"
            disabled={program.length === 0}
            onClick={onRun}
            className="flex-1 h-14 px-4 sm:px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-300 disabled:border-slate-400 text-white font-display font-bold text-lg sm:text-xl border-b-4 border-emerald-700 active:translate-y-0.5 active:border-b-2 flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
            הפעל קוד!
          </button>
        ) : (
          <button
            type="button"
            onClick={onStop}
            className="flex-1 h-14 px-4 sm:px-5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-display font-bold text-lg sm:text-xl border-b-4 border-rose-700 flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <Square className="w-5 h-5 fill-current" />
            עצור
          </button>
        )}

        {onCycleRunSpeed && (
          <button
            type="button"
            data-testid="run-speed-btn"
            disabled={isRunning}
            onClick={onCycleRunSpeed}
            aria-label="שנה מהירות ריצה של קודי"
            title="מהירות ההליכה של קודי"
            className={`h-14 px-3 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap transition-colors ${
              runSpeed === 'slow'
                ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900'
                : runSpeed === 'fast'
                ? 'bg-violet-50 hover:bg-violet-100 border-violet-300 text-violet-900'
                : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <Gauge className="w-4 h-4 shrink-0" />
            <span>{runSpeed === 'slow' ? 'איטי' : runSpeed === 'fast' ? 'מהיר' : 'רגיל'}</span>
          </button>
        )}

        <button
          type="button"
          disabled={isRunning || program.length === 0}
          onClick={onStep}
          aria-label="הרץ צעד אחד"
          className="h-14 px-3 sm:px-4 rounded-2xl bg-sky-100 hover:bg-sky-200 disabled:opacity-40 text-sky-900 font-bold text-xs sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <StepForward className="w-5 h-5 shrink-0" />
          <span className="hidden xs:inline sm:inline">צעד</span>
        </button>

        <button
          type="button"
          disabled={isRunning}
          onClick={onResetBoard}
          aria-label="אפס מיקום"
          className="h-14 px-3 sm:px-4 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-800 font-bold text-xs sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-5 h-5 shrink-0" />
          <span className="hidden sm:inline">איפוס</span>
        </button>
      </div>

      {/* Floating Ghost Scratch Block while Dragging */}
      {drag?.active && ghostMeta && (
        <div
          className="fixed z-50 pointer-events-none px-4 py-2.5 rounded-2xl text-white font-bold text-base flex items-center gap-2 shadow-2xl"
          style={{
            left: drag.x,
            top: drag.y,
            transform: 'translate(-50%, -55%) rotate(-2deg) scale(1.04)',
            backgroundColor: overTrash ? '#e11d48' : ghostMeta.fillHex,
            borderBottom: `4px solid ${overTrash ? '#9f1239' : ghostMeta.darkHex}`,
          }}
        >
          {ghostMeta.icon}
          <span>{overTrash ? 'מחק פקודה' : ghostMeta.label}</span>
        </div>
      )}
    </div>
  );
};
