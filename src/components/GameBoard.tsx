import React, { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { EquippedAccessories, EvolutionStage, LevelDef, PetId, SimFrame } from '../game/types';
import { computeBoardTileSize, DEFAULT_CONTAINER_WIDTH } from '../game/boardLayout';
import { WORLDS } from '../game/levels';
import { CompanionPetSprite } from './CompanionPetSprite';
import { HeroAvatar, HeroMotionState } from './HeroAvatar';

interface BurstVfx {
  id: string;
  x: number;
  y: number;
  kind: 'gem' | 'switch' | 'teleport';
  label: string;
  color: string;
}

interface FlyingGemVfx {
  id: string;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

const SPARK_VECTORS: Array<{ x: number; y: number; color: string }> = [
  { x: 0, y: -32, color: '#22d3ee' },
  { x: 24, y: -22, color: '#fde047' },
  { x: 34, y: 0, color: '#38bdf8' },
  { x: 22, y: 24, color: '#facc15' },
  { x: 0, y: 32, color: '#22d3ee' },
  { x: -24, y: 22, color: '#fde047' },
  { x: -34, y: 0, color: '#67e8f9' },
  { x: -22, y: -24, color: '#facc15' },
];

interface GameBoardProps {
  level: LevelDef;
  frame: SimFrame;
  evolution: EvolutionStage;
  equipped: EquippedAccessories;
  equippedPet?: PetId | null;
  motionState?: HeroMotionState;
  isRunning: boolean;
  failMessage: string | null;
  narrationSupported?: boolean;
  muted?: boolean;
  isSpeakingStory?: boolean;
  onNarrateStory?: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  frame,
  evolution,
  equipped,
  equippedPet = null,
  motionState,
  isRunning,
  failMessage,
  narrationSupported = false,
  muted = false,
  isSpeakingStory = false,
  onNarrateStory,
}) => {
  const effectiveMotion: HeroMotionState =
    motionState ??
    (frame.action === 'win'
      ? 'win'
      : frame.action === 'jump'
      ? 'jump'
      : frame.action === 'slide'
      ? 'run'
      : frame.action === 'move' && isRunning
      ? 'walk'
      : 'idle');
  const world = WORLDS[level.world];
  const rows = level.grid.length;
  const cols = level.grid[0]?.length ?? 1;

  const boardRootRef = useRef<HTMLDivElement | null>(null);
  const gridContainerRef = useRef<HTMLDivElement | null>(null);
  const gemCounterRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState<{ width: number; height: number | null }>({
    width: DEFAULT_CONTAINER_WIDTH,
    height: null,
  });

  const [bursts, setBursts] = useState<BurstVfx[]>([]);
  const [flyingGems, setFlyingGems] = useState<FlyingGemVfx[]>([]);
  const [counterPopKey, setCounterPopKey] = useState<number>(0);

  const prevCollectedRef = useRef<string[]>(frame.collectedGems);
  const prevGatesOpenRef = useRef<boolean>(frame.gatesOpen);
  const prevLevelIdRef = useRef<number>(level.id);
  const vfxSeqRef = useRef<number>(1);
  const vfxTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const measure = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth <= 0) return;
      const isHeightBounded = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
      const nextHeight = isHeightBounded && el.clientHeight > 0 ? el.clientHeight : null;

      setContainerSize((prev) => {
        if (prev.width === nextWidth && prev.height === nextHeight) return prev;
        return { width: nextWidth, height: nextHeight };
      });
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [level.id]);

  // Cleanup active VFX timers on unmount
  useEffect(() => {
    return () => {
      for (const t of vfxTimersRef.current) {
        window.clearTimeout(t);
      }
      vfxTimersRef.current = [];
    };
  }, []);

  // Consistent responsive tile size across all 120 levels (fits width & bounded height without shrinking on transitions)
  const tileSize = computeBoardTileSize({
    cols,
    rows,
    containerWidth: containerSize.width,
    containerHeight: containerSize.height,
  });

  // Clear VFX cleanly when level changes
  useEffect(() => {
    if (prevLevelIdRef.current !== level.id) {
      prevLevelIdRef.current = level.id;
      prevCollectedRef.current = frame.collectedGems;
      prevGatesOpenRef.current = frame.gatesOpen;
      setBursts([]);
      setFlyingGems([]);
    }
  }, [level.id, frame.collectedGems, frame.gatesOpen]);

  // Trigger collection spark bursts, floating scores, flying gems to counter, and switch/teleport pulses
  useEffect(() => {
    const prevGems = new Set(prevCollectedRef.current);
    const currGems = frame.collectedGems;

    // Reset case (e.g. board reset or restart)
    if (currGems.length < prevCollectedRef.current.length) {
      prevCollectedRef.current = currGems;
      prevGatesOpenRef.current = frame.gatesOpen;
      setBursts([]);
      setFlyingGems([]);
      return;
    }

    const newlyCollected = currGems.filter((key) => !prevGems.has(key));
    const newlyOpenedGates = frame.gatesOpen && !prevGatesOpenRef.current;
    const isTeleportFrame = frame.action === 'teleport';

    prevCollectedRef.current = currGems;
    prevGatesOpenRef.current = frame.gatesOpen;

    if (newlyCollected.length === 0 && !newlyOpenedGates && !isTeleportFrame) {
      return;
    }

    const scheduleCleanup = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        vfxTimersRef.current = vfxTimersRef.current.filter((t) => t !== id);
        fn();
      }, ms);
      vfxTimersRef.current.push(id);
    };

    const boardRect = boardRootRef.current?.getBoundingClientRect();
    const gridRect = gridContainerRef.current?.getBoundingClientRect();
    const counterRect = gemCounterRef.current?.getBoundingClientRect();

    const newBursts: BurstVfx[] = [];
    const newFlying: FlyingGemVfx[] = [];

    for (const key of newlyCollected) {
      const [gxStr, gyStr] = key.split(',');
      const gx = Number(gxStr);
      const gy = Number(gyStr);
      if (Number.isNaN(gx) || Number.isNaN(gy)) continue;

      const uid = `vfx-gem-${vfxSeqRef.current++}`;
      const comboCount = currGems.length;
      newBursts.push({
        id: uid,
        x: gx,
        y: gy,
        kind: 'gem',
        label: comboCount >= 2 ? `קומבו ×${comboCount}!` : '+1',
        color: '#22d3ee',
      });

      if (boardRect && gridRect && counterRect) {
        // Compute tile center inside boardRootRef (grid has 10px padding via p-2.5)
        const startX = gridRect.left - boardRect.left + 10 + gx * tileSize + tileSize / 2;
        const startY = gridRect.top - boardRect.top + 10 + gy * tileSize + tileSize / 2;
        const targetX = counterRect.left - boardRect.left + counterRect.width / 2;
        const targetY = counterRect.top - boardRect.top + counterRect.height / 2;

        newFlying.push({
          id: `${uid}-fly`,
          startX,
          startY,
          dx: targetX - startX,
          dy: targetY - startY,
        });
      }
    }

    if (newlyOpenedGates) {
      newBursts.push({
        id: `vfx-sw-${vfxSeqRef.current++}`,
        x: frame.x,
        y: frame.y,
        kind: 'switch',
        label: 'השער נפתח!',
        color: '#10b981',
      });
    }

    if (isTeleportFrame) {
      newBursts.push({
        id: `vfx-tp-${vfxSeqRef.current++}`,
        x: frame.x,
        y: frame.y,
        kind: 'teleport',
        label: 'טלפורט!',
        color: '#a855f7',
      });
    }

    if (newBursts.length > 0) {
      const burstIds = new Set(newBursts.map((b) => b.id));
      setBursts((prev) => [...prev, ...newBursts]);
      scheduleCleanup(() => {
        setBursts((prev) => prev.filter((b) => !burstIds.has(b.id)));
      }, 860);
    }

    if (newFlying.length > 0) {
      const flyIds = new Set(newFlying.map((f) => f.id));
      setFlyingGems((prev) => [...prev, ...newFlying]);
      scheduleCleanup(() => {
        setCounterPopKey((k) => k + 1);
      }, 450);
      scheduleCleanup(() => {
        setFlyingGems((prev) => prev.filter((f) => !flyIds.has(f.id)));
      }, 600);
    }
  }, [frame, tileSize]);

  const collectedSet = new Set(frame.collectedGems);
  const switchSet = new Set((level.switches ?? []).map((s) => `${s.x},${s.y}`));
  const gateSet = new Set((level.gates ?? []).map((g) => `${g.x},${g.y}`));
  const teleportMap = new Map<string, { color: string }>();
  for (const pair of level.teleports ?? []) {
    teleportMap.set(`${pair.a.x},${pair.a.y}`, { color: pair.color });
    teleportMap.set(`${pair.b.x},${pair.b.y}`, { color: pair.color });
  }

  return (
    <div
      ref={boardRootRef}
      className="relative flex flex-col items-center justify-between w-full h-full rounded-3xl overflow-hidden shadow-lg border-4 border-white/80 bg-slate-900"
    >
      {/* World Backdrop */}
      <img
        src={world.bgImage}
        alt={world.name}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-105 opacity-92"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(255,255,255,0.18) 0%, rgba(15,23,42,0.35) 100%)',
        }}
      />

      {/* Top Board Status Strip (Gems & Concept) */}
      <div className="relative z-10 w-full flex items-center justify-between gap-2 px-3.5 sm:px-4 pt-3 pb-1 shrink-0">
        <div className="bg-white/95 px-3 py-1 rounded-xl shadow-sm border border-sky-100 text-xs sm:text-sm font-bold text-slate-800 truncate min-w-0">
          {level.title} · {level.conceptTag}
        </div>
        <div
          ref={gemCounterRef}
          key={`gem-counter-${counterPopKey}`}
          data-testid="gem-counter-badge"
          className={`bg-white/95 px-3 py-1 rounded-xl shadow-sm border text-xs sm:text-sm font-bold text-cyan-800 tabular-nums flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-shadow ${
            counterPopKey > 0
              ? 'border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.65)] animate-vfx-counter-pop'
              : 'border-cyan-200'
          }`}
          aria-label={`קריסטלים שנאספו: ${collectedSet.size} מתוך ${level.gems.length}`}
        >
          <span className="inline-block w-3.5 h-3.5 rotate-45 bg-cyan-400 border border-cyan-700 rounded-[2px] shrink-0" />
          <span dir="ltr">
            {collectedSet.size} / {level.gems.length}
          </span>
        </div>
      </div>

      {/* Puzzle Grid Container (Explicit LTR so East=Right, West=Left, North=Up, South=Down) */}
      <div
        ref={wrapperRef}
        className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2.5 sm:p-4 w-full overflow-auto"
      >
        <div
          key={`grid-lvl-${level.id}`}
          ref={gridContainerRef}
          dir="ltr"
          data-testid="puzzle-grid"
          data-tile-size={tileSize}
          className="relative rounded-2xl p-2.5 bg-slate-900/35 shadow-2xl border-2 border-white/60 shrink-0 animate-screen-enter"
          style={{
            width: cols * tileSize + 20,
            height: rows * tileSize + 20,
          }}
        >
          {/* Tile Cells */}
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
              gridTemplateRows: `repeat(${rows}, ${tileSize}px)`,
            }}
          >
            {level.grid.map((row, y) =>
              row.map((tile, x) => {
                const key = `${x},${y}`;
                const hasGem = level.gems.some((g) => g.x === x && g.y === y) && !collectedSet.has(key);
                const hasSwitch = switchSet.has(key);
                const hasGate = gateSet.has(key);
                const teleportInfo = teleportMap.get(key);

                return (
                  <div
                    key={key}
                    style={{ width: tileSize, height: tileSize }}
                    className="relative p-1 flex items-center justify-center"
                  >
                    {/* Base Tile Surface */}
                    {tile === 'empty' ? (
                      <div className="w-full h-full rounded-xl bg-slate-950/15" />
                    ) : tile === 'water' ? (
                      <div className="w-full h-full rounded-xl bg-sky-500 border-2 border-sky-300 shadow-inner flex items-center justify-center overflow-hidden">
                        <svg viewBox="0 0 40 40" className="w-[74%] h-[74%] text-sky-100 opacity-85" aria-hidden="true">
                          <path
                            d="M4 16 Q12 10 20 16 T36 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          <path
                            d="M4 26 Q12 20 20 26 T36 26"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    ) : tile === 'ice' ? (
                      <div
                        data-testid={`ice-tile-${x}-${y}`}
                        className="w-full h-full rounded-xl bg-gradient-to-br from-cyan-100 via-sky-100 to-cyan-200 border-2 border-cyan-300 shadow-inner flex items-center justify-center overflow-hidden"
                      >
                        <svg viewBox="0 0 40 40" className="w-full h-full opacity-80" aria-hidden="true">
                          <path d="M6 26 L26 6" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
                          <path d="M14 34 L34 14" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                          <path d="M11 12 L17 12 M14 9 L14 15" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </div>
                    ) : tile === 'wall' ? (
                      level.world === 'glacier' ? (
                        <div className="w-full h-full rounded-xl bg-slate-700 border-2 border-slate-800 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <polygon points="6,34 18,8 30,34" fill="#64748b" stroke="#334155" strokeWidth="2" />
                            <polygon points="16,34 26,12 36,34" fill="#475569" stroke="#334155" strokeWidth="2" />
                            <polygon points="14,17 18,8 22,17 18,15" fill="#f8fafc" />
                            <polygon points="23,19 26,12 29,19 26,17" fill="#e2e8f0" />
                          </svg>
                        </div>
                      ) : level.world === 'jungle' ? (
                        <div className="w-full h-full rounded-xl bg-lime-900 border-2 border-lime-950 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <rect x="8" y="14" width="24" height="20" rx="4" fill="#4d7c0f" stroke="#1a2e05" strokeWidth="2" />
                            <circle cx="14" cy="14" r="7" fill="#65a30d" />
                            <circle cx="26" cy="15" r="6" fill="#84cc16" />
                            <polygon points="20,17 24,23 20,29 16,23" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
                          </svg>
                        </div>
                      ) : level.world === 'canyon' ? (
                        <div className="w-full h-full rounded-xl bg-orange-900 border-2 border-orange-950 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <polygon points="5,34 11,10 25,10 34,34" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />
                            <line x1="9" y1="19" x2="29" y2="19" stroke="#fdba74" strokeWidth="2" />
                            <line x1="7" y1="26" x2="32" y2="26" stroke="#c2410c" strokeWidth="2" />
                          </svg>
                        </div>
                      ) : level.world === 'coral' ? (
                        <div className="w-full h-full rounded-xl bg-teal-900 border-2 border-teal-950 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <path d="M12 34 L12 16 M12 24 L6 18 M12 20 L18 14" stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
                            <path d="M27 34 L27 12 M27 22 L34 16" stroke="#2dd4bf" strokeWidth="4" strokeLinecap="round" />
                            <circle cx="20" cy="30" r="5" fill="#14b8a6" />
                          </svg>
                        </div>
                      ) : level.world === 'clockwork' ? (
                        <div className="w-full h-full rounded-xl bg-amber-950 border-2 border-amber-700 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <circle cx="20" cy="20" r="10" fill="#d97706" stroke="#fef3c7" strokeWidth="2.5" strokeDasharray="4 3" />
                            <circle cx="20" cy="20" r="4" fill="#78350f" />
                          </svg>
                        </div>
                      ) : level.world === 'nebula' ? (
                        <div className="w-full h-full rounded-xl bg-indigo-950 border-2 border-violet-700 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <polygon points="20,5 30,20 20,35 10,20" fill="#7c3aed" stroke="#ddd6fe" strokeWidth="2" />
                            <circle cx="20" cy="20" r="4" fill="#f0abfc" />
                          </svg>
                        </div>
                      ) : level.world === 'core' ? (
                        <div className="w-full h-full rounded-xl bg-rose-950 border-2 border-rose-600 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <rect x="8" y="8" width="24" height="24" rx="5" fill="#9f1239" stroke="#fda4af" strokeWidth="2" />
                            <polygon points="20,11 28,20 20,29 12,20" fill="#fbbf24" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-full h-full rounded-xl bg-emerald-800 border-2 border-emerald-950 shadow-md flex items-center justify-center">
                          <svg viewBox="0 0 40 40" className="w-[74%] h-[74%]" aria-hidden="true">
                            <circle cx="20" cy="22" r="13" fill="#16a34a" stroke="#14532d" strokeWidth="2.5" />
                            <circle cx="15" cy="17" r="7" fill="#22c55e" />
                            <circle cx="25" cy="18" r="6" fill="#4ade80" />
                          </svg>
                        </div>
                      )
                    ) : tile === 'hurdle' ? (
                      <div
                        className="w-full h-full rounded-xl border-2 shadow-sm flex items-center justify-center"
                        style={{
                          backgroundColor: world.floorColor,
                          borderColor: world.floorBorder,
                        }}
                      >
                        {/* Jumpable Crystal Hurdle */}
                        <svg viewBox="0 0 40 40" className="w-[78%] h-[78%]" aria-hidden="true">
                          <polygon
                            points="8,32 14,12 20,24 26,10 32,32"
                            fill="#f97316"
                            stroke="#9a3412"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                          />
                          <path d="M12 8 L20 3 L28 8" fill="none" stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      </div>
                    ) : tile === 'bridge' ? (
                      <div className="w-full h-full rounded-xl bg-amber-200 border-2 border-amber-500 shadow-sm flex flex-col justify-evenly px-1.5">
                        <div className="h-1 bg-amber-600/40 rounded" />
                        <div className="h-1 bg-amber-600/40 rounded" />
                        <div className="h-1 bg-amber-600/40 rounded" />
                      </div>
                    ) : tile === 'goal' ? (
                      <div className="w-full h-full rounded-xl bg-amber-100 border-2 border-amber-400 shadow-md flex items-center justify-center">
                        <div className="w-[74%] h-[74%] rounded-full bg-gradient-to-tr from-violet-600 via-cyan-400 to-amber-300 p-1 animate-portal-spin flex items-center justify-center shadow-inner">
                          <div className="w-[56%] h-[56%] rounded-full bg-white/90" />
                        </div>
                      </div>
                    ) : (
                      <div
                        className="w-full h-full rounded-xl border-2 shadow-sm"
                        style={{
                          backgroundColor: world.floorColor,
                          borderColor: world.floorBorder,
                        }}
                      />
                    )}

                    {/* Paired Teleport Portal */}
                    {teleportInfo && (
                      <div
                        data-testid={`teleport-pad-${x}-${y}`}
                        className="absolute inset-1.5 flex items-center justify-center pointer-events-none"
                        title="שער טלפורט"
                      >
                        <div
                          className="w-full h-full rounded-full border-3 animate-portal-spin flex items-center justify-center shadow-md"
                          style={{
                            borderColor: teleportInfo.color,
                            background: `radial-gradient(circle, ${teleportInfo.color}33 0%, ${teleportInfo.color}88 75%, transparent 100%)`,
                          }}
                        >
                          <div
                            className="w-3 h-3 rounded-full bg-white shadow-sm"
                            style={{ boxShadow: `0 0 8px ${teleportInfo.color}` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Floor Switch */}
                    {hasSwitch && (
                      <div
                        className={`absolute w-[52%] h-[52%] rounded-lg border-2 flex items-center justify-center transition-colors ${
                          frame.gatesOpen
                            ? 'bg-emerald-400 border-emerald-700'
                            : 'bg-amber-400 border-amber-700'
                        }`}
                        title="מתג פתיחת שער"
                      >
                        <div className="w-[45%] h-[45%] rounded-full bg-white/90" />
                      </div>
                    )}

                    {/* Energy Gate */}
                    {hasGate && !frame.gatesOpen && (
                      <div
                        className="absolute inset-1 rounded-xl bg-rose-500/80 border-2 border-rose-800 flex items-center justify-center shadow-md"
                        title="שער נעול"
                      >
                        <div className="w-6 h-1.5 bg-white rounded-full" />
                      </div>
                    )}

                    {/* Collectible Crystal Gem */}
                    {hasGem && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-gem-bob">
                        <svg viewBox="0 0 32 32" className="w-[56%] h-[56%] drop-shadow-md" aria-hidden="true">
                          <polygon
                            points="16,3 27,12 16,29 5,12"
                            fill="#22d3ee"
                            stroke="#0e7490"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                          />
                          <polygon points="16,3 22,12 16,22 10,12" fill="#a5f3fc" opacity="0.8" />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Companion Pet Sprite */}
          {equippedPet && (() => {
            const sameTile = frame.petX === frame.x && frame.petY === frame.y;
            const offsetX = sameTile ? -Math.round(tileSize * 0.24) : 0;
            const offsetY = sameTile ? Math.round(tileSize * 0.16) : 0;
            const petSize = sameTile ? Math.round(tileSize * 0.56) : Math.round(tileSize * 0.68);
            return (
              <div
                data-testid="companion-pet-wrapper"
                data-pet-x={frame.petX}
                data-pet-y={frame.petY}
                className="absolute top-2.5 left-2.5 pointer-events-none transition-transform duration-200 ease-out"
                style={{
                  width: tileSize,
                  height: tileSize,
                  transform: `translate3d(${frame.petX * tileSize + offsetX}px, ${frame.petY * tileSize + offsetY}px, 0)`,
                  zIndex: 18,
                }}
              >
                <div className="w-full h-full flex items-center justify-center">
                  <CompanionPetSprite
                    petId={equippedPet}
                    size={petSize}
                    isCelebrating={frame.action === 'win'}
                  />
                </div>
              </div>
            );
          })()}

          {/* Animated Hero Sprite */}
          <div
            data-testid="hero-sprite"
            data-x={frame.x}
            data-y={frame.y}
            data-dir={frame.dir}
            data-motion={effectiveMotion}
            className={`absolute top-2.5 left-2.5 pointer-events-none transition-transform ${
              frame.action === 'teleport'
                ? 'duration-150 ease-out'
                : effectiveMotion === 'run'
                ? 'duration-300 ease-linear'
                : 'duration-280 ease-out'
            }`}
            style={{
              width: tileSize,
              height: tileSize,
              transform: `translate3d(${frame.x * tileSize}px, ${frame.y * tileSize}px, 0)`,
              zIndex: 20,
            }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <HeroAvatar
                stage={evolution.stage}
                equipped={equipped}
                dir={frame.dir}
                size={tileSize - 4}
                motionState={effectiveMotion}
                isJumping={frame.action === 'jump'}
                isCelebrating={frame.action === 'win'}
                showDirectionBadge={true}
              />
            </div>
          </div>

          {/* Tile-Anchored Collection Spark Bursts, Rings & Floating +1 Labels */}
          {bursts.map((burst) => (
            <div
              key={burst.id}
              data-testid={`board-vfx-${burst.kind}`}
              className="absolute top-2.5 left-2.5 pointer-events-none flex items-center justify-center"
              style={{
                width: tileSize,
                height: tileSize,
                transform: `translate3d(${burst.x * tileSize}px, ${burst.y * tileSize}px, 0)`,
                zIndex: 28,
              }}
            >
              {/* Expanding energy ring */}
              <span
                className="absolute rounded-full border-[3px] animate-vfx-ring"
                style={{
                  width: Math.round(tileSize * 0.72),
                  height: Math.round(tileSize * 0.72),
                  borderColor: burst.color,
                }}
              />

              {/* 8 Radiant Spark Particles */}
              {SPARK_VECTORS.map((vec, idx) => (
                <span
                  key={idx}
                  className="absolute w-2.5 h-2.5 rounded-full animate-vfx-spark shadow-sm"
                  style={
                    {
                      backgroundColor: burst.kind === 'gem' ? vec.color : burst.color,
                      '--spark-x': `${vec.x}px`,
                      '--spark-y': `${vec.y}px`,
                    } as React.CSSProperties
                  }
                />
              ))}

              {/* Floating Hebrew / +1 Score Label */}
              <span
                dir="rtl"
                className="relative font-display font-bold text-sm sm:text-base text-white px-2 py-0.5 rounded-xl whitespace-nowrap animate-vfx-float shadow-md"
                style={{
                  backgroundColor:
                    burst.kind === 'switch'
                      ? '#059669'
                      : burst.kind === 'teleport'
                      ? '#7c3aed'
                      : '#0284c7',
                }}
              >
                {burst.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Board-Wide Flying Crystal Overlay (Tile -> Top Gem Counter) */}
      {flyingGems.map((fly) => (
        <div
          key={fly.id}
          data-testid="flying-gem-vfx"
          className="absolute pointer-events-none z-30 animate-vfx-gem-fly"
          style={
            {
              left: fly.startX - 14,
              top: fly.startY - 14,
              width: 28,
              height: 28,
              '--fly-dx': `${fly.dx}px`,
              '--fly-dy': `${fly.dy}px`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 32 32" className="w-7 h-7 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]" aria-hidden="true">
            <polygon
              points="16,3 27,12 16,29 5,12"
              fill="#22d3ee"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <polygon points="16,3 22,12 16,22 10,12" fill="#e0f2fe" opacity="0.9" />
          </svg>
        </div>
      ))}

      {/* Friendly Bottom Story / Feedback Strip with Hebrew Voice Narration */}
      <div className="relative z-10 w-full px-3.5 sm:px-4 pb-3">
        <div
          className={`w-full rounded-2xl px-3.5 sm:px-4 py-2 text-sm sm:text-base font-semibold shadow-sm border transition-colors flex items-center justify-between gap-2.5 ${
            failMessage
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : isRunning
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-white/95 border-white text-slate-800'
          }`}
        >
          <span className="flex-1 min-w-0 leading-snug">
            {failMessage ? failMessage : level.story}
          </span>
          {narrationSupported && onNarrateStory && (
            <button
              type="button"
              disabled={muted}
              data-testid="narrate-story-btn"
              onClick={onNarrateStory}
              aria-label={isSpeakingStory ? 'עצור הקראת סיפור השלב' : 'הקרא את סיפור השלב'}
              title={
                muted
                  ? 'בטלו השתקה כדי לשמוע קריינות'
                  : isSpeakingStory
                  ? 'עצור הקראה'
                  : 'הקרא בקול בעברית'
              }
              className={`h-11 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${
                isSpeakingStory
                  ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                  : 'bg-sky-100 hover:bg-sky-200 text-sky-900'
              }`}
            >
              {isSpeakingStory ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span className="hidden sm:inline">עצור</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span className="hidden sm:inline">הקרא</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
