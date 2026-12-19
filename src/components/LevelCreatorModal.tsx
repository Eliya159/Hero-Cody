import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Hammer,
  Play,
  RotateCw,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { WORLD_LIST, WORLDS } from '../game/levels';
import {
  CUSTOM_ALLOWED_BLOCKS,
  decodeCustomLevelCode,
  encodeCustomLevelCode,
} from '../game/levelShareCode';
import { Coord, CustomLevelDef, Direction, TileType, WorldId } from '../game/types';

interface LevelCreatorModalProps {
  customLevels: CustomLevelDef[];
  onSaveAndPlay: (level: CustomLevelDef) => void;
  onPlayExisting: (level: CustomLevelDef) => void;
  onDeleteCustomLevel: (customId: string) => void;
  onClose: () => void;
}

type BrushTool =
  | 'floor'
  | 'ice'
  | 'wall'
  | 'water'
  | 'hurdle'
  | 'teleport'
  | 'gem'
  | 'switch'
  | 'gate'
  | 'start'
  | 'goal'
  | 'empty';

const BRUSHES: { id: BrushTool; label: string; colorClass: string }[] = [
  { id: 'floor', label: 'שביל', colorClass: 'bg-amber-100 border-amber-400 text-amber-900' },
  { id: 'ice', label: 'קרח מחליק', colorClass: 'bg-cyan-100 border-cyan-400 text-cyan-900' },
  { id: 'wall', label: 'עץ / חומה', colorClass: 'bg-emerald-700 border-emerald-900 text-white' },
  { id: 'water', label: 'מים', colorClass: 'bg-sky-500 border-sky-700 text-white' },
  { id: 'hurdle', label: 'מכשול קפיצה', colorClass: 'bg-orange-500 border-orange-700 text-white' },
  { id: 'teleport', label: 'טלפורט (זוג)', colorClass: 'bg-purple-500 border-purple-800 text-white' },
  { id: 'gem', label: 'קריסטל', colorClass: 'bg-cyan-400 border-cyan-700 text-slate-900' },
  { id: 'switch', label: 'מתג', colorClass: 'bg-amber-400 border-amber-700 text-slate-900' },
  { id: 'gate', label: 'שער נעול', colorClass: 'bg-rose-500 border-rose-800 text-white' },
  { id: 'start', label: 'התחלה (קודי)', colorClass: 'bg-indigo-600 border-indigo-800 text-white' },
  { id: 'goal', label: 'שער ניצחון', colorClass: 'bg-violet-600 border-violet-900 text-white' },
  { id: 'empty', label: 'מחק', colorClass: 'bg-slate-200 border-slate-400 text-slate-800' },
];

const DIR_ARROWS: Record<Direction, string> = {
  0: '↑',
  1: '→',
  2: '↓',
  3: '←',
};

function makeBlankGrid(cols: number, rows: number): TileType[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'floor' as TileType)
  );
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted iframes
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const LevelCreatorModal: React.FC<LevelCreatorModalProps> = ({
  customLevels,
  onSaveAndPlay,
  onPlayExisting,
  onDeleteCustomLevel,
  onClose,
}) => {
  const [cols, setCols] = useState<5 | 7>(5);
  const rows = 5;
  const [title, setTitle] = useState('השלב המיוחד שלי');
  const [world, setWorld] = useState<WorldId>('meadow');
  const [brush, setBrush] = useState<BrushTool>('wall');
  const [grid, setGrid] = useState<TileType[][]>(() => {
    const g = makeBlankGrid(5, 5);
    g[2][4] = 'goal';
    return g;
  });
  const [start, setStart] = useState<{ x: number; y: number; dir: Direction }>({
    x: 0,
    y: 2,
    dir: 1,
  });
  const [goal, setGoal] = useState<Coord>({ x: 4, y: 2 });
  const [gems, setGems] = useState<Coord[]>([{ x: 2, y: 2 }]);
  const [switches, setSwitches] = useState<Coord[]>([]);
  const [gates, setGates] = useState<Coord[]>([]);
  const [teleports, setTeleports] = useState<Coord[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Share & Import state
  const [sidebarTab, setSidebarTab] = useState<'saved' | 'import'>('saved');
  const [activeShare, setActiveShare] = useState<{ title: string; code: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [importInput, setImportInput] = useState('');

  const importPreview = useMemo(() => {
    if (!importInput.trim()) return null;
    return decodeCustomLevelCode(importInput);
  }, [importInput]);

  const handleResize = (newCols: 5 | 7) => {
    setCols(newCols);
    const g = makeBlankGrid(newCols, rows);
    g[2][newCols - 1] = 'goal';
    setGrid(g);
    setStart({ x: 0, y: 2, dir: 1 });
    setGoal({ x: newCols - 1, y: 2 });
    setGems([{ x: Math.floor(newCols / 2), y: 2 }]);
    setSwitches([]);
    setGates([]);
    setTeleports([]);
    setErrorMsg(null);
  };

  const handleCellTap = (x: number, y: number) => {
    setErrorMsg(null);
    const nextGrid = grid.map((r) => [...r]);

    if (brush === 'start') {
      if (start.x === x && start.y === y) {
        setStart((s) => ({ ...s, dir: ((s.dir + 1) % 4) as Direction }));
      } else {
        if (
          nextGrid[y][x] === 'empty' ||
          nextGrid[y][x] === 'wall' ||
          nextGrid[y][x] === 'water' ||
          nextGrid[y][x] === 'hurdle'
        ) {
          nextGrid[y][x] = 'floor';
        }
        setStart((s) => ({ x, y, dir: s.dir }));
      }
      setGrid(nextGrid);
      return;
    }

    if (brush === 'goal') {
      nextGrid[goal.y][goal.x] = 'floor';
      nextGrid[y][x] = 'goal';
      setGoal({ x, y });
      setGems((prev) => prev.filter((g) => !(g.x === x && g.y === y)));
      setGrid(nextGrid);
      return;
    }

    if (brush === 'gem') {
      if (nextGrid[y][x] === 'empty' || nextGrid[y][x] === 'wall') {
        nextGrid[y][x] = 'floor';
      }
      setGems((prev) => {
        const exists = prev.some((g) => g.x === x && g.y === y);
        return exists ? prev.filter((g) => !(g.x === x && g.y === y)) : [...prev, { x, y }];
      });
      setGrid(nextGrid);
      return;
    }

    if (brush === 'switch') {
      nextGrid[y][x] = 'floor';
      setSwitches((prev) => {
        const exists = prev.some((s) => s.x === x && s.y === y);
        return exists ? prev.filter((s) => !(s.x === x && s.y === y)) : [...prev, { x, y }];
      });
      setGrid(nextGrid);
      return;
    }

    if (brush === 'gate') {
      nextGrid[y][x] = 'floor';
      setGates((prev) => {
        const exists = prev.some((g) => g.x === x && g.y === y);
        return exists ? prev.filter((g) => !(g.x === x && g.y === y)) : [...prev, { x, y }];
      });
      setGrid(nextGrid);
      return;
    }

    if (brush === 'teleport') {
      if ((x === start.x && y === start.y) || (x === goal.x && y === goal.y)) {
        setErrorMsg('אי אפשר להציב שער טלפורט על נקודת ההתחלה או שער הניצחון.');
        return;
      }
      nextGrid[y][x] = 'floor';
      setTeleports((prev) => {
        const exists = prev.some((t) => t.x === x && t.y === y);
        if (exists) {
          return prev.filter((t) => !(t.x === x && t.y === y));
        }
        if (prev.length < 2) {
          return [...prev, { x, y }];
        }
        return [prev[1], { x, y }];
      });
      setGrid(nextGrid);
      return;
    }

    if (x === start.x && y === start.y && brush !== 'floor' && brush !== 'ice') {
      setErrorMsg('קודי נמצא במשבצת הזו! הזיזו קודם את נקודת ההתחלה.');
      return;
    }
    if (x === goal.x && y === goal.y && brush !== 'floor' && brush !== 'ice') {
      setErrorMsg('שער הניצחון נמצא כאן! הזיזו קודם את שער הניצחון.');
      return;
    }

    nextGrid[y][x] = brush;
    if (brush === 'empty' || brush === 'wall' || brush === 'water' || brush === 'hurdle') {
      setTeleports((prev) => prev.filter((t) => !(t.x === x && t.y === y)));
    }
    if (brush === 'empty' || brush === 'wall') {
      setGems((prev) => prev.filter((g) => !(g.x === x && g.y === y)));
      setSwitches((prev) => prev.filter((s) => !(s.x === x && s.y === y)));
      setGates((prev) => prev.filter((g) => !(g.x === x && g.y === y)));
    }
    setGrid(nextGrid);
  };

  const buildCurrentCustomLevel = (): CustomLevelDef | null => {
    if (start.x === goal.x && start.y === goal.y) {
      setErrorMsg('נקודת ההתחלה ושער הניצחון צריכים להיות במשבצות שונות.');
      return null;
    }
    if (gates.length > 0 && switches.length === 0) {
      setErrorMsg('הצבתם שער נעול — הוסיפו גם מתג צהוב כדי שניתן יהיה לפתוח אותו!');
      return null;
    }
    if (teleports.length === 1) {
      setErrorMsg('שער טלפורט דורש זוג שערים (2 משבצות)! הציבו עוד שער או הסירו את הקיים.');
      return null;
    }

    const cleanTitle = title.trim() || 'השלב המיוחד שלי';
    return {
      id: 8000 + customLevels.length + 1,
      customId: `custom-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      world,
      title: cleanTitle,
      story: 'שלב מקורי שבניתם בעצמכם ביוצר השלבים!',
      conceptTag: 'מפת יוצר אישית',
      hint: 'זה השלב שלכם — בנו מסלול והגיעו לשער הניצחון!',
      optimalBlockCount: Math.max(3, Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y)),
      supportsFunction: true,
      allowedBlocks: CUSTOM_ALLOWED_BLOCKS,
      grid: grid.map((r) => [...r]),
      start: { ...start },
      goal: { ...goal },
      gems: gems.map((g) => ({ ...g })),
      switches: switches.map((s) => ({ ...s })),
      gates: gates.map((g) => ({ ...g })),
      teleports:
        teleports.length === 2
          ? [{ id: 'p1', color: '#a855f7', a: { ...teleports[0] }, b: { ...teleports[1] } }]
          : undefined,
    };
  };

  const handleCreateAndPlay = () => {
    const built = buildCurrentCustomLevel();
    if (!built) return;
    onSaveAndPlay(built);
  };

  const handleOpenShare = async (lvl: CustomLevelDef) => {
    const code = encodeCustomLevelCode(lvl);
    setActiveShare({ title: lvl.title, code });
    setCopiedCode(false);
  };

  const handleShareCurrentCanvas = () => {
    const built = buildCurrentCustomLevel();
    if (!built) return;
    handleOpenShare(built);
  };

  const handleCopyShareCode = async () => {
    if (!activeShare) return;
    const ok = await copyTextSafe(activeShare.code);
    if (ok) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    }
  };

  const handleLoadIntoEditor = (lvl: CustomLevelDef) => {
    const nextCols: 5 | 7 = (lvl.grid[0]?.length ?? 5) >= 7 ? 7 : 5;
    setCols(nextCols);
    setTitle(lvl.title);
    setWorld(lvl.world);
    // Normalize grid to nextCols x 5 safely
    const normalized = makeBlankGrid(nextCols, rows);
    for (let y = 0; y < Math.min(rows, lvl.grid.length); y += 1) {
      for (let x = 0; x < Math.min(nextCols, lvl.grid[y].length); x += 1) {
        normalized[y][x] = lvl.grid[y][x];
      }
    }
    setGrid(normalized);
    setStart({
      x: Math.min(nextCols - 1, lvl.start.x),
      y: Math.min(rows - 1, lvl.start.y),
      dir: lvl.start.dir,
    });
    setGoal({
      x: Math.min(nextCols - 1, lvl.goal.x),
      y: Math.min(rows - 1, lvl.goal.y),
    });
    setGems(lvl.gems.filter((g) => g.x < nextCols && g.y < rows));
    setSwitches((lvl.switches ?? []).filter((s) => s.x < nextCols && s.y < rows));
    setGates((lvl.gates ?? []).filter((g) => g.x < nextCols && g.y < rows));
    setTeleports(
      (lvl.teleports ?? [])
        .flatMap((tp) => [tp.a, tp.b])
        .filter((t) => t.x < nextCols && t.y < rows)
        .slice(0, 2)
    );
    setErrorMsg(null);
    setImportInput('');
    setSidebarTab('saved');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="יוצר השלבים של קודי"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border-4 border-teal-300 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-teal-50 border-b border-teal-100">
          <div className="flex items-center gap-2.5">
            <Hammer className="w-6 h-6 text-teal-600" />
            <div>
              <h2 className="font-display font-bold text-2xl text-slate-900">
                יוצר השלבים — מפת יוצר
              </h2>
              <div className="text-xs font-medium text-teal-800">
                ציירו לוח משלכם, שתפו קוד קצר עם חברים, או ייבאו שלבים של חברים!
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="סגור יוצר שלבים"
            className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Inline Share Code Banner when active */}
        {activeShare && (
          <div
            data-testid="share-code-panel"
            className="px-4 sm:px-6 py-3 bg-indigo-50 border-b-2 border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-pop-in"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 mb-1">
                <Share2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>קוד שיתוף לשלב &quot;{activeShare.title}&quot; — שלחו לחבר שידביק בייבוא:</span>
              </div>
              <input
                type="text"
                readOnly
                dir="ltr"
                data-testid="generated-share-code"
                value={activeShare.code}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full h-10 px-3 rounded-xl bg-white border-2 border-indigo-300 font-code text-xs sm:text-sm font-bold text-slate-900 select-all"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="copy-share-code-btn"
                onClick={handleCopyShareCode}
                className={`h-11 px-4 rounded-xl font-bold text-sm flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  copiedCode
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {copiedCode ? (
                  <>
                    <Check className="w-4 h-4" />
                    הועתק!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    העתק קוד
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveShare(null)}
                aria-label="סגור חלונית קוד שיתוף"
                className="w-11 h-11 rounded-xl bg-white hover:bg-indigo-100 border border-indigo-200 text-indigo-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left/Main Painter Area */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Level Name & Size Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-7">
                <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="custom-level-title">
                  שם השלב
                </label>
                <input
                  id="custom-level-title"
                  type="text"
                  maxLength={32}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border-2 border-slate-200 focus:border-teal-500 outline-none font-bold text-slate-900"
                />
              </div>

              <div className="sm:col-span-5">
                <span className="block text-xs font-bold text-slate-700 mb-1">גודל הלוח</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleResize(5)}
                    className={`h-11 rounded-xl font-bold text-sm border-2 cursor-pointer ${
                      cols === 5
                        ? 'bg-teal-600 text-white border-teal-700'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    5×5
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResize(7)}
                    className={`h-11 rounded-xl font-bold text-sm border-2 cursor-pointer ${
                      cols === 7
                        ? 'bg-teal-600 text-white border-teal-700'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    7×5
                  </button>
                </div>
              </div>
            </div>

            {/* World Theme Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-700 ml-1">סביבה:</span>
              {WORLD_LIST.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWorld(w.id)}
                  className={`h-9 px-3 rounded-xl font-bold text-xs cursor-pointer border transition-colors ${
                    world === w.id
                      ? 'text-white border-transparent shadow-sm'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                  style={world === w.id ? { backgroundColor: w.accentColor } : undefined}
                >
                  {w.name}
                </button>
              ))}
            </div>

            {/* Brush Palette (>= 44px touch targets) */}
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="מברשת ציור">
              {BRUSHES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBrush(b.id)}
                  className={`h-11 px-3 rounded-xl border-2 font-bold text-xs sm:text-sm cursor-pointer transition-transform active:scale-95 ${
                    b.colorClass
                  } ${brush === b.id ? 'ring-3 ring-slate-900 scale-[1.03]' : 'opacity-85 hover:opacity-100'}`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Interactive Grid Canvas (LTR so coordinates match gameplay) */}
            <div className="flex flex-col items-center bg-slate-100 rounded-2xl p-3 border border-slate-200">
              <div
                dir="ltr"
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(44px, 54px))`,
                }}
              >
                {grid.map((row, y) =>
                  row.map((tile, x) => {
                    const isStart = start.x === x && start.y === y;
                    const isGoal = goal.x === x && goal.y === y;
                    const hasGem = gems.some((g) => g.x === x && g.y === y);
                    const hasSwitch = switches.some((s) => s.x === x && s.y === y);
                    const hasGate = gates.some((g) => g.x === x && g.y === y);
                    const hasTeleport = teleports.some((t) => t.x === x && t.y === y);

                    let cellBg = 'bg-amber-50 border-amber-300';
                    if (tile === 'empty') cellBg = 'bg-slate-300 border-slate-400';
                    if (tile === 'ice') cellBg = 'bg-cyan-100 border-cyan-400 text-cyan-900';
                    if (tile === 'wall') cellBg = 'bg-emerald-700 border-emerald-900 text-white';
                    if (tile === 'water') cellBg = 'bg-sky-500 border-sky-700 text-white';
                    if (tile === 'hurdle') cellBg = 'bg-orange-500 border-orange-700 text-white';
                    if (isGoal) cellBg = 'bg-violet-600 border-violet-900 text-white';

                    return (
                      <button
                        key={`${x}-${y}`}
                        type="button"
                        onClick={() => handleCellTap(x, y)}
                        aria-label={`משבצת ${x + 1}, ${y + 1}`}
                        className={`relative w-full aspect-square min-w-[44px] min-h-[44px] rounded-xl border-2 font-bold text-xs flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${cellBg}`}
                      >
                        {isStart ? (
                          <span className="font-display text-base bg-indigo-600 text-white px-2 py-0.5 rounded-lg">
                            קודי {DIR_ARROWS[start.dir]}
                          </span>
                        ) : isGoal ? (
                          <span>שער</span>
                        ) : tile === 'wall' ? (
                          <span>עץ</span>
                        ) : tile === 'ice' ? (
                          <span>קרח</span>
                        ) : tile === 'water' ? (
                          <span>מים</span>
                        ) : tile === 'hurdle' ? (
                          <span>קפיצה</span>
                        ) : null}

                        {hasTeleport && (
                          <span className="absolute inset-1 rounded-full border-3 border-purple-600 bg-purple-400/35 pointer-events-none" />
                        )}
                        {hasGem && !isStart && !isGoal && (
                          <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rotate-45 bg-cyan-300 border border-cyan-800 rounded-[2px]" />
                        )}
                        {hasSwitch && (
                          <span className="absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded bg-amber-300 border border-amber-800" />
                        )}
                        {hasGate && (
                          <span className="absolute inset-1 rounded-lg border-2 border-rose-600 bg-rose-500/40 pointer-events-none" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="mt-2.5 flex items-center gap-3 text-xs font-medium text-slate-600">
                <button
                  type="button"
                  onClick={() =>
                    setStart((s) => ({ ...s, dir: ((s.dir + 1) % 4) as Direction }))
                  }
                  className="inline-flex items-center gap-1 text-indigo-700 font-bold hover:underline cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  סובב כיוון התחלה של קודי
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-300 px-3.5 py-2 text-sm font-bold text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleCreateAndPlay}
                className="flex-1 h-14 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-lg sm:text-xl border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" />
                שמור ושחק בשלב שלי!
              </button>
              <button
                type="button"
                data-testid="share-canvas-level-btn"
                onClick={handleShareCurrentCanvas}
                className="h-14 px-4 rounded-2xl bg-indigo-100 hover:bg-indigo-200 border-2 border-indigo-300 text-indigo-900 font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-5 h-5 text-indigo-700" />
                שתף קוד
              </button>
            </div>
          </div>

          {/* Right Column: Saved Custom Levels + Import by Short Code */}
          <div className="lg:col-span-5 flex flex-col gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <div className="grid grid-cols-2 gap-1.5 bg-slate-200/70 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setSidebarTab('saved')}
                className={`h-10 rounded-lg font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
                  sidebarTab === 'saved'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                השלבים שלי ({customLevels.length})
              </button>
              <button
                type="button"
                data-testid="import-code-tab-btn"
                onClick={() => setSidebarTab('import')}
                className={`h-10 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  sidebarTab === 'import'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-indigo-800 hover:bg-indigo-100/70'
                }`}
              >
                <Download className="w-4 h-4" />
                ייבוא מקוד
              </button>
            </div>

            {sidebarTab === 'saved' ? (
              customLevels.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 text-sm py-8 px-3 gap-3">
                  <p>
                    עדיין לא שמרתם שלבים אישיים. עצבו מפה משלכם משמאל ולחצו על &quot;שמור ושחק&quot;, או ייבאו קוד שלב מחבר!
                  </p>
                  <button
                    type="button"
                    onClick={() => setSidebarTab('import')}
                    className="h-10 px-4 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    יש לי קוד שלב מחבר
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 overflow-y-auto max-h-[420px]">
                  {customLevels.map((lvl) => (
                    <div
                      key={lvl.customId}
                      className="rounded-2xl bg-white border-2 border-slate-200 p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-sm truncate">
                          {lvl.title}
                        </div>
                        <div className="text-xs text-slate-500" dir="ltr">
                          {lvl.grid[0]?.length ?? 5}×{lvl.grid.length} · {WORLDS[lvl.world].name}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onPlayExisting(lvl)}
                          className="h-10 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          שחק
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenShare(lvl)}
                          aria-label={`שתף קוד עבור ${lvl.title}`}
                          title="קבל קוד שיתוף לשלב"
                          className="w-10 h-10 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomLevel(lvl.customId)}
                          aria-label={`מחק את ${lvl.title}`}
                          className="w-10 h-10 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              /* Import by Short Share Code Panel */
              <div className="flex-1 flex flex-col gap-3">
                <div className="text-xs text-slate-600 leading-relaxed font-medium">
                  קיבלתם קוד שלב מחבר או מאח? הדביקו אותו כאן כדי לשחק בשלב שלו או לערוך אותו!
                </div>
                <textarea
                  rows={3}
                  dir="ltr"
                  data-testid="import-share-code-input"
                  value={importInput}
                  onChange={(e) => setImportInput(e.target.value)}
                  placeholder="KODI-..."
                  className="w-full p-3 rounded-xl border-2 border-indigo-200 focus:border-indigo-500 bg-white outline-none font-code text-xs sm:text-sm font-bold text-slate-900 resize-none"
                />

                {importPreview && !importPreview.ok && (
                  <div
                    data-testid="import-code-error"
                    className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700"
                  >
                    {importPreview.error}
                  </div>
                )}

                {importPreview && importPreview.ok && (
                  <div
                    data-testid="import-code-preview"
                    className="rounded-2xl bg-white border-2 border-emerald-300 p-3.5 space-y-3 shadow-xs animate-pop-in"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-0.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          השלב מוכן למשחק!
                        </div>
                        <div className="font-display font-bold text-base text-slate-900 truncate">
                          {importPreview.level.title}
                        </div>
                        <div className="text-xs text-slate-600 font-medium mt-0.5">
                          {WORLDS[importPreview.level.world].name} ·{' '}
                          <span dir="ltr">
                            {importPreview.level.grid[0]?.length ?? 5}×
                            {importPreview.level.grid.length}
                          </span>{' '}
                          · {importPreview.level.gems.length} קריסטלים
                        </div>
                      </div>
                      <span
                        className="w-4 h-4 rounded-full shrink-0 mt-1 border border-white shadow-xs"
                        style={{ backgroundColor: WORLDS[importPreview.level.world].accentColor }}
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        data-testid="import-and-play-btn"
                        onClick={() => onSaveAndPlay(importPreview.level)}
                        className="w-full h-11 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer border-b-2 border-emerald-700"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        שמור ושחק בשלב!
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadIntoEditor(importPreview.level)}
                        className="w-full h-10 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        טען לעריכה בלוח
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
