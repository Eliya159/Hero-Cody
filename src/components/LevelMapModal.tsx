import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Crown,
  Download,
  Hammer,
  Lock,
  Navigation,
  Play,
  Rocket,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { LEVELS, WORLD_LIST, WORLDS } from '../game/levels';
import { decodeCustomLevelCode, encodeCustomLevelCode } from '../game/levelShareCode';
import {
  computeSagaMapLayout,
  getActiveWorldForScroll,
  MapWorldBand,
  RecentMapUnlock,
  sampleSagaSegmentPoint,
} from '../game/mapLayout';
import {
  CustomLevelDef,
  EquippedAccessories,
  EvolutionStage,
  LevelRecord,
  WorldId,
} from '../game/types';
import { soundFX } from '../utils/audio';
import { HeroAvatar } from './HeroAvatar';

interface LevelMapModalProps {
  currentLevelId: number;
  highestUnlockedLevel: number;
  completedLevels: Record<number, LevelRecord>;
  customLevels: CustomLevelDef[];
  evolution?: EvolutionStage;
  equipped?: EquippedAccessories;
  recentUnlock?: RecentMapUnlock | null;
  onClearRecentUnlock?: () => void;
  onSelectLevel: (levelId: number) => void;
  onSelectCustomLevel: (level: CustomLevelDef) => void;
  onImportCustomLevel?: (level: CustomLevelDef) => void;
  onDeleteCustomLevel: (customId: string) => void;
  onOpenCreator: () => void;
  onOpenCertificates?: (worldId?: WorldId) => void;
  onClose: () => void;
}

const DEFAULT_EVOLUTION: EvolutionStage = {
  stage: 1,
  title: 'קודי המתחיל',
  subtitle: 'חניך אקדמיית הקוד',
  minStars: 0,
  auraColor: '#38bdf8',
  armorColor: '#0284c7',
};

const DEFAULT_EQUIPPED: EquippedAccessories = {
  hat: null,
  glasses: null,
  cape: null,
  tool: null,
};

const NODE_UNLOCK_SPARKS = [
  { x: '-44px', y: '-34px', color: '#fbbf24', size: 10, delay: '0s' },
  { x: '44px', y: '-32px', color: '#38bdf8', size: 9, delay: '0.04s' },
  { x: '-50px', y: '8px', color: '#34d399', size: 8, delay: '0.07s' },
  { x: '50px', y: '10px', color: '#f472b6', size: 9, delay: '0.05s' },
  { x: '-22px', y: '-50px', color: '#fde047', size: 8, delay: '0.09s' },
  { x: '24px', y: '-48px', color: '#a78bfa', size: 9, delay: '0.11s' },
  { x: '-30px', y: '38px', color: '#fb7185', size: 8, delay: '0.08s' },
  { x: '30px', y: '36px', color: '#22d3ee', size: 9, delay: '0.1s' },
];

const GATE_UNLOCK_SPARKS = [
  { left: '8%', top: '18%', x: '-36px', y: '-28px', color: '#fbbf24', size: 11, delay: '0.02s' },
  { left: '22%', top: '8%', x: '-16px', y: '-38px', color: '#38bdf8', size: 10, delay: '0.08s' },
  { left: '42%', top: '6%', x: '0px', y: '-40px', color: '#fde047', size: 11, delay: '0.12s' },
  { left: '64%', top: '8%', x: '18px', y: '-38px', color: '#34d399', size: 10, delay: '0.06s' },
  { left: '88%', top: '18%', x: '36px', y: '-28px', color: '#f472b6', size: 11, delay: '0.1s' },
  { left: '94%', top: '62%', x: '42px', y: '16px', color: '#a78bfa', size: 9, delay: '0.14s' },
  { left: '6%', top: '62%', x: '-42px', y: '16px', color: '#22d3ee', size: 9, delay: '0.16s' },
  { left: '30%', top: '92%', x: '-22px', y: '32px', color: '#fb7185', size: 9, delay: '0.18s' },
  { left: '72%', top: '92%', x: '22px', y: '32px', color: '#fbbf24', size: 10, delay: '0.15s' },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const LevelMapModal: React.FC<LevelMapModalProps> = ({
  currentLevelId,
  highestUnlockedLevel,
  completedLevels,
  customLevels,
  evolution = DEFAULT_EVOLUTION,
  equipped = DEFAULT_EQUIPPED,
  recentUnlock = null,
  onClearRecentUnlock,
  onSelectLevel,
  onSelectCustomLevel,
  onImportCustomLevel,
  onDeleteCustomLevel,
  onOpenCreator,
  onOpenCertificates,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'saga' | 'custom'>('saga');
  const [highlightedLevelId, setHighlightedLevelId] = useState<number | null>(null);
  const [selectingLevelId, setSelectingLevelId] = useState<number | null>(null);
  const [copiedCustomId, setCopiedCustomId] = useState<string | null>(null);
  const [showImportBox, setShowImportBox] = useState(false);
  const [importCodeText, setImportCodeText] = useState('');
  const [celebratingUnlock, setCelebratingUnlock] = useState<RecentMapUnlock | null>(
    () => recentUnlock
  );
  const [unlockArrived, setUnlockArrived] = useState(false);
  const [travelHero, setTravelHero] = useState<{
    xPct: number;
    yPx: number;
    dir: 1 | 3;
    trail: Array<{ xPct: number; yPx: number; opacity: number }>;
  } | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const highlightTimerRef = useRef<number | null>(null);
  const selectTimerRef = useRef<number | null>(null);
  const lastPlayedUnlockIdRef = useRef<number | null>(null);

  const decodedImport = useMemo(() => {
    if (!importCodeText.trim()) return null;
    return decodeCustomLevelCode(importCodeText);
  }, [importCodeText]);

  const handleCopyCustomShare = async (cl: CustomLevelDef) => {
    const code = encodeCustomLevelCode(cl);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedCustomId(cl.customId);
      window.setTimeout(() => {
        setCopiedCustomId((curr) => (curr === cl.customId ? null : curr));
      }, 2200);
    } catch {
      // ignore
    }
  };

  const clampedHighest = Math.min(LEVELS.length, Math.max(1, highestUnlockedLevel));

  const initialWorldId: WorldId =
    LEVELS.find((l) => l.id === currentLevelId)?.world ?? 'meadow';
  const [scrolledWorldId, setScrolledWorldId] = useState<WorldId>(initialWorldId);

  // Deterministic bottom-to-top Candy Crush trail geometry with non-overlapping World Gates
  const { nodes, totalHeight, worldBands, fullRoadPath, segments } = useMemo(
    () => computeSagaMapLayout(LEVELS, completedLevels, WORLDS),
    [completedLevels]
  );

  const activeScrollBand: MapWorldBand | null = useMemo(
    () =>
      worldBands.find((b) => b.world.id === scrolledWorldId) ??
      worldBands[0] ??
      null,
    [worldBands, scrolledWorldId]
  );

  const syncScrolledWorld = useCallback(() => {
    const container = scrollRef.current;
    if (!container || worldBands.length === 0) return;
    const found = getActiveWorldForScroll(
      worldBands,
      container.scrollTop,
      container.clientHeight
    );
    if (found) {
      setScrolledWorldId((prev) => (prev === found.world.id ? prev : found.world.id));
    }
  }, [worldBands]);

  const pulseLevelHighlight = useCallback((levelId: number) => {
    setHighlightedLevelId(levelId);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedLevelId(null);
    }, 1400);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (selectTimerRef.current !== null) {
        window.clearTimeout(selectTimerRef.current);
      }
    };
  }, []);

  const handleCloseMap = useCallback(() => {
    onClearRecentUnlock?.();
    onClose();
  }, [onClearRecentUnlock, onClose]);

  const handleSelectSagaLevel = useCallback(
    (levelId: number) => {
      onClearRecentUnlock?.();
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion || levelId === currentLevelId) {
        onSelectLevel(levelId);
        return;
      }
      soundFX.playTap();
      setSelectingLevelId(levelId);
      if (selectTimerRef.current !== null) {
        window.clearTimeout(selectTimerRef.current);
      }
      selectTimerRef.current = window.setTimeout(() => {
        setSelectingLevelId(null);
        onSelectLevel(levelId);
      }, 220);
    },
    [currentLevelId, onClearRecentUnlock, onSelectLevel]
  );

  const scrollToLevel = useCallback(
    (levelId: number, behavior: ScrollBehavior = 'smooth', highlight = false) => {
      const container = scrollRef.current;
      const node = nodeRefs.current[levelId];
      if (!container || !node) return;
      const nodeCenter = node.offsetTop + node.offsetHeight / 2;
      const targetTop = Math.max(0, nodeCenter - container.clientHeight * 0.52);
      container.scrollTo({ top: targetTop, behavior });

      const targetLevel = LEVELS.find((l) => l.id === levelId);
      if (targetLevel) {
        setScrolledWorldId(targetLevel.world);
      }
      if (highlight) {
        pulseLevelHighlight(levelId);
      }
    },
    [pulseLevelHighlight]
  );

  const scrollToWorldGate = useCallback(
    (band: MapWorldBand) => {
      const container = scrollRef.current;
      if (!container) return;
      // Frame both the World Entrance Gate and its opening levels comfortably in view
      const targetTop = Math.max(
        0,
        band.bannerTopPx - container.clientHeight * 0.65
      );
      container.scrollTo({ top: targetTop, behavior: 'smooth' });
      setScrolledWorldId(band.world.id);
    },
    []
  );

  // Sync incoming recentUnlock into local celebration state
  useEffect(() => {
    if (recentUnlock && recentUnlock.id !== lastPlayedUnlockIdRef.current) {
      setCelebratingUnlock(recentUnlock);
    }
  }, [recentUnlock]);

  // Auto-center the current level OR run the full Candy Crush unlock choreography
  useEffect(() => {
    if (activeTab !== 'saga') return;

    if (
      celebratingUnlock &&
      lastPlayedUnlockIdRef.current !== celebratingUnlock.id
    ) {
      const unlockSeg = segments.find(
        (s) =>
          s.fromId === celebratingUnlock.fromLevelId &&
          s.targetId === celebratingUnlock.toLevelId
      );
      if (unlockSeg) {
        lastPlayedUnlockIdRef.current = celebratingUnlock.id;
        setUnlockArrived(false);

        const reducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        // Start framed on the completed level, then glide smoothly upward to the newly unlocked node/gate
        const initialRaf = window.requestAnimationFrame(() => {
          scrollToLevel(celebratingUnlock.fromLevelId, 'auto', false);
          syncScrolledWorld();
        });

        let scrollTimer: number | null = null;
        let animRaf: number | null = null;
        let soundPlayed = false;

        if (reducedMotion) {
          scrollTimer = window.setTimeout(() => {
            scrollToLevel(celebratingUnlock.toLevelId, 'auto', true);
            setUnlockArrived(true);
            setTravelHero(null);
            if (celebratingUnlock.unlockedWorldId) {
              soundFX.playUnlock();
            } else {
              soundFX.playStarChime(3);
            }
          }, 60);
        } else {
          scrollTimer = window.setTimeout(() => {
            const container = scrollRef.current;
            const targetNode = nodeRefs.current[celebratingUnlock.toLevelId];
            if (container && targetNode) {
              // If a world unlocked, frame slightly lower so BOTH the World Gate below & the new level above fit in view
              const factor = celebratingUnlock.unlockedWorldId ? 0.34 : 0.5;
              const nodeCenter = targetNode.offsetTop + targetNode.offsetHeight / 2;
              const targetTop = Math.max(0, nodeCenter - container.clientHeight * factor);
              container.scrollTo({ top: targetTop, behavior: 'smooth' });
            }
            const targetLvl = LEVELS.find((l) => l.id === celebratingUnlock.toLevelId);
            if (targetLvl) setScrolledWorldId(targetLvl.world);
          }, 140);

          const durationMs = celebratingUnlock.unlockedWorldId ? 1180 : 920;
          const startTime = performance.now() + 120;

          const tick = (now: number) => {
            const rawT = Math.max(0, Math.min(1, (now - startTime) / durationMs));
            const eased = easeInOutCubic(rawT);
            const pt = sampleSagaSegmentPoint(unlockSeg, eased);
            const trail = [0.06, 0.13, 0.21]
              .map((back, idx) => {
                const sampleT = eased - back;
                if (sampleT < 0) return null;
                const p = sampleSagaSegmentPoint(unlockSeg, sampleT);
                return { xPct: p.xPct, yPx: p.yPx, opacity: 0.72 - idx * 0.2 };
              })
              .filter(
                (item): item is { xPct: number; yPx: number; opacity: number } =>
                  item !== null
              );

            setTravelHero({
              xPct: pt.xPct,
              yPx: pt.yPx,
              dir: pt.dx >= 0 ? 1 : 3,
              trail,
            });

            if (rawT >= 0.88 && !soundPlayed) {
              soundPlayed = true;
              setUnlockArrived(true);
              if (celebratingUnlock.unlockedWorldId) {
                soundFX.playUnlock();
              } else {
                soundFX.playStarChime(3);
              }
            }

            if (rawT < 1) {
              animRaf = window.requestAnimationFrame(tick);
            } else {
              setTravelHero(null);
            }
          };

          animRaf = window.requestAnimationFrame(tick);
        }

        return () => {
          window.cancelAnimationFrame(initialRaf);
          if (scrollTimer !== null) window.clearTimeout(scrollTimer);
          if (animRaf !== null) window.cancelAnimationFrame(animRaf);
        };
      }
    }

    const raf = window.requestAnimationFrame(() => {
      scrollToLevel(currentLevelId, 'auto', false);
      syncScrolledWorld();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab, celebratingUnlock, currentLevelId, segments, scrollToLevel, syncScrolledWorld]);

  const totalEarnedStars = useMemo(
    () =>
      Object.values(completedLevels).reduce((sum, rec) => sum + (rec.stars || 0), 0),
    [completedLevels]
  );

  const totalCompletedLevels = useMemo(
    () => Object.values(completedLevels).filter((rec) => (rec.stars || 0) > 0).length,
    [completedLevels]
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="מפת שלבי המשחק"
    >
      <div className="w-full max-w-4xl h-[93vh] bg-white rounded-3xl shadow-2xl border-4 border-sky-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Top Modal Header */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 bg-sky-50 border-b border-sky-200 shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg sm:text-2xl text-slate-900 truncate">
                מסע קודי — {LEVELS.length} שלבים ב-{WORLD_LIST.length} עולמות
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium truncate">
                מתחילים משלב 1 למטה ומטפסים למעלה · הושלמו {totalCompletedLevels} מתוך {LEVELS.length} שלבים
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onOpenCertificates && (
                <button
                  type="button"
                  data-testid="map-certificates-btn"
                  onClick={() => onOpenCertificates()}
                  className="h-11 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Award className="w-4 h-4 text-amber-700 shrink-0" />
                  <span className="hidden sm:inline">תעודות</span>
                </button>
              )}
              <div className="hidden sm:flex items-center gap-1.5 px-3 h-11 rounded-xl bg-amber-50 border border-amber-200 font-display font-bold text-amber-700 tabular-nums text-sm">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span dir="ltr">
                  {totalEarnedStars} / {LEVELS.length * 3}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCloseMap}
                aria-label="סגור מפת שלבים"
                className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Primary Tabs + Quick-Jump Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('saga')}
                className={`h-11 px-3 sm:px-3.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors whitespace-nowrap ${
                  activeTab === 'saga'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-sky-100'
                }`}
              >
                שביל ההרפתקה ({LEVELS.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('custom')}
                className={`h-11 px-3 sm:px-3.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors whitespace-nowrap ${
                  activeTab === 'custom'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-teal-50'
                }`}
              >
                השלבים שיצרתי ({customLevels.length})
              </button>
            </div>

            {activeTab === 'saga' && (
              <div className="grid grid-cols-2 sm:flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  data-testid="jump-to-kodi-btn"
                  onClick={() => scrollToLevel(currentLevelId, 'smooth', true)}
                  className="h-11 px-2.5 sm:px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">אל קודי ({currentLevelId})</span>
                  <span className="hidden sm:inline">קפוץ אל קודי (שלב {currentLevelId})</span>
                </button>
                <button
                  type="button"
                  data-testid="jump-to-highest-btn"
                  onClick={() => scrollToLevel(clampedHighest, 'smooth', true)}
                  className="h-11 px-2.5 sm:px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <Rocket className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">השלב החדש ({clampedHighest})</span>
                  <span className="hidden sm:inline">לשלב החדש ביותר (שלב {clampedHighest})</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick World Jump Strip (Order 1 -> 10) */}
          {activeTab === 'saga' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {worldBands.map((band) => {
                const w = band.world;
                const isWorldUnlocked = band.firstLevelId <= clampedHighest;
                const isViewedWorld = scrolledWorldId === w.id;
                const isWorldComplete =
                  band.stats.completedCount === band.stats.totalLevels &&
                  band.stats.totalLevels > 0;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => scrollToWorldGate(band)}
                    className={`h-9 px-3 rounded-xl font-bold text-xs shrink-0 flex items-center gap-1.5 cursor-pointer border transition-all whitespace-nowrap ${
                      isViewedWorld
                        ? 'text-white border-transparent shadow-sm'
                        : isWorldUnlocked
                        ? 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                    }`}
                    style={isViewedWorld ? { backgroundColor: w.accentColor } : undefined}
                  >
                    <span className="tabular-nums opacity-85">{w.order}.</span>
                    <span>{w.name}</span>
                    {isWorldComplete && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isViewedWorld ? 'text-white' : 'text-emerald-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Current-World Banner & Progress Bar (always pinned above scroll viewport) */}
        {activeTab === 'saga' && activeScrollBand && (
          <div
            data-testid="sticky-world-bar"
            data-world-id={activeScrollBand.world.id}
            className="shrink-0 bg-white border-b-2 px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs z-30"
            style={{ borderBottomColor: activeScrollBand.world.accentColor }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-white font-display font-bold text-sm shrink-0 shadow-xs"
                style={{ backgroundColor: activeScrollBand.world.accentColor }}
              >
                {activeScrollBand.world.order}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="font-display font-bold text-sm sm:text-base truncate"
                    style={{ color: activeScrollBand.world.accentColor }}
                  >
                    עולם {activeScrollBand.world.order}: {activeScrollBand.world.name}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                    · {activeScrollBand.world.conceptFocus}
                  </span>
                </div>
                <div className="text-[11px] sm:text-xs text-slate-600 font-medium truncate">
                  שלבים {activeScrollBand.firstLevelId}–{activeScrollBand.lastLevelId} · {activeScrollBand.world.subtitle}
                </div>
              </div>
            </div>

            {/* Per-World Live Progress Meter */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-28 sm:w-36">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1 tabular-nums">
                  <span>
                    {activeScrollBand.stats.completedCount}/{activeScrollBand.stats.totalLevels} שלבים
                  </span>
                  <span>{activeScrollBand.stats.progressPct}%</span>
                </div>
                <div
                  className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={activeScrollBand.stats.progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`התקדמות בעולם ${activeScrollBand.world.name}`}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${activeScrollBand.stats.progressPct}%`,
                      backgroundColor: activeScrollBand.world.accentColor,
                    }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1 font-display font-bold text-xs sm:text-sm text-amber-700 tabular-nums">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                <span dir="ltr">
                  {activeScrollBand.stats.starsEarned}/{activeScrollBand.stats.maxStars}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Modal Body */}
        {activeTab === 'saga' ? (
          <div
            ref={scrollRef}
            onScroll={syncScrolledWorld}
            data-testid="candy-saga-trail"
            className="flex-1 overflow-y-auto overflow-x-hidden relative bg-slate-900"
          >
            <div
              dir="ltr"
              className="relative w-full"
              style={{ height: totalHeight }}
            >
              {/* Seamless Layered World Backdrops (Bottom = World 1 -> Top = World 10) */}
              {worldBands.map((band) => (
                <div
                  key={band.world.id}
                  data-world-section={band.world.id}
                  style={{ top: band.topPx, height: band.heightPx }}
                  className="absolute inset-x-0 overflow-hidden pointer-events-none"
                >
                  <img
                    src={band.world.bgImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover scale-105 opacity-58"
                  />
                  {/* Soft vertical blend & readability veil */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(248,250,252,0.78) 0%, ${band.world.floorColor}b8 22%, ${band.world.floorColor}a6 78%, rgba(248,250,252,0.8) 100%)`,
                    }}
                  />
                </div>
              ))}

              {/* ONE Continuous Winding Candy Crush SVG Road (1 -> 120 Bottom to Top, z-10 underneath gates & nodes) */}
              <svg
                viewBox={`0 0 1000 ${totalHeight}`}
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                aria-hidden="true"
              >
                {/* Outer cushioned white road border */}
                <path
                  d={fullRoadPath}
                  fill="none"
                  stroke="rgba(255,255,255,0.94)"
                  strokeWidth={24}
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                />
                {/* Locked dashed trail */}
                <path
                  d={fullRoadPath}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth={11}
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray="11 11"
                  strokeLinecap="round"
                />
                {/* Illuminated unlocked progress road segments with ambient glow & flowing energy sheen */}
                {segments.map((seg) => {
                  if (seg.targetId > clampedHighest) return null;
                  const isNewlyUnlockedSeg =
                    Boolean(celebratingUnlock) &&
                    celebratingUnlock?.fromLevelId === seg.fromId &&
                    celebratingUnlock?.toLevelId === seg.targetId;
                  return (
                    <g key={seg.targetId}>
                      {/* Soft luminous outer halo */}
                      <path
                        d={seg.d}
                        fill="none"
                        stroke={isNewlyUnlockedSeg ? '#fbbf24' : seg.color}
                        strokeOpacity={isNewlyUnlockedSeg ? 0.5 : 0.22}
                        strokeWidth={isNewlyUnlockedSeg ? 26 : 21}
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        pathLength={isNewlyUnlockedSeg ? 100 : undefined}
                        className={isNewlyUnlockedSeg ? 'animate-saga-road-draw' : undefined}
                      />
                      {/* Primary colored progress trail */}
                      <path
                        d={seg.d}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={13}
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        pathLength={isNewlyUnlockedSeg ? 100 : undefined}
                        className={isNewlyUnlockedSeg ? 'animate-saga-road-draw' : undefined}
                      />
                      {/* Subtle flowing directional highlight */}
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="rgba(255,255,255,0.62)"
                        strokeWidth={4}
                        strokeDasharray="10 34"
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        className="animate-saga-road-flow"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Smoothly Traveling Kodi Avatar + Glowing Trail Orbs Along Newly Unlocked Curve */}
              {travelHero && (
                <div
                  className="absolute inset-0 pointer-events-none z-25"
                  aria-hidden="true"
                  data-testid="saga-traveling-kodi"
                >
                  {travelHero.trail.map((dot, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: `${dot.xPct}%`,
                        top: dot.yPx,
                        opacity: dot.opacity,
                        width: 14 - idx * 3,
                        height: 14 - idx * 3,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.95)]"
                    />
                  ))}
                  <div
                    style={{
                      left: `${travelHero.xPct}%`,
                      top: travelHero.yPx,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-[74%] drop-shadow-xl"
                  >
                    <HeroAvatar
                      stage={evolution.stage}
                      equipped={equipped}
                      dir={travelHero.dir}
                      size={58}
                      motionState="run"
                    />
                  </div>
                </div>
              )}

              {/* Top Summit Banner cleanly above Level 120 */}
              <div
                dir="rtl"
                style={{ top: 24 }}
                className="absolute left-3 right-3 sm:left-6 sm:right-6 z-30 flex justify-center pointer-events-none"
              >
                <div className="max-w-lg w-full rounded-2xl bg-white border-2 border-rose-500 shadow-lg px-4 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                      <Crown className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm sm:text-base text-rose-700 truncate">
                        פסגת המסע — אמן האלגוריתמים
                      </div>
                      <div className="text-xs text-slate-600 font-medium truncate">
                        השלימו את שלב {LEVELS.length} כדי להפוך לגיבורי קוד מושלמים!
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Spaced Solid World Gate Banners (z-30 ABOVE the z-10 road so trail NEVER crosses text!) */}
              {worldBands.map((band) => {
                const isWorldUnlocked = band.firstLevelId <= clampedHighest;
                const isWorldComplete =
                  band.stats.completedCount === band.stats.totalLevels &&
                  band.stats.totalLevels > 0;
                const isNewlyUnlockedWorld =
                  celebratingUnlock?.unlockedWorldId === band.world.id && unlockArrived;

                return (
                  <div
                    key={`banner-${band.world.id}`}
                    dir="rtl"
                    data-testid={`world-gate-${band.world.id}`}
                    data-world-unlock-celebrating={isNewlyUnlockedWorld ? 'true' : undefined}
                    data-top={band.bannerTopPx}
                    style={{
                      top: band.bannerTopPx,
                      minHeight: band.bannerHeightPx,
                    }}
                    className="absolute left-3 right-3 sm:left-6 sm:right-6 z-30 pointer-events-none flex justify-center items-center"
                  >
                    <div
                      className={`pointer-events-auto relative max-w-xl w-full rounded-2xl border-2 px-4 py-3 flex flex-col gap-2 transition-colors ${
                        isWorldUnlocked ? 'bg-white' : 'bg-white/92'
                      } ${isNewlyUnlockedWorld ? 'animate-saga-gate-unlock ring-4 ring-amber-300' : ''}`}
                      style={{
                        borderColor: isNewlyUnlockedWorld ? '#f59e0b' : band.world.accentColor,
                        boxShadow: isNewlyUnlockedWorld
                          ? `0 14px 36px ${band.world.accentColor}66, 0 0 0 4px rgba(251,191,36,0.35)`
                          : '0 10px 26px rgba(15,23,42,0.16)',
                      }}
                    >
                      {/* Shimmer sweep for newly unlocked or completed worlds */}
                      {(isNewlyUnlockedWorld || isWorldComplete) && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
                        >
                          <span className="absolute inset-y-0 -left-20 w-24 bg-gradient-to-r from-transparent via-amber-200/55 to-transparent animate-saga-shimmer" />
                        </div>
                      )}

                      {/* World Gate Unlock Fireworks, Expanding Aura Ring & Breaking Padlock VFX */}
                      {isNewlyUnlockedWorld && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-visible"
                        >
                          <span
                            className="absolute inset-0 rounded-2xl border-4 border-amber-400 animate-vfx-ring"
                          />
                          <span
                            className="absolute -top-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-amber-400 text-slate-900 shadow-lg flex items-center justify-center animate-saga-lock-break"
                          >
                            <Unlock className="w-5 h-5" />
                          </span>
                          {GATE_UNLOCK_SPARKS.map((sp, idx) => (
                            <span
                              key={idx}
                              className="absolute rounded-full animate-vfx-spark"
                              style={
                                {
                                  left: sp.left,
                                  top: sp.top,
                                  width: sp.size,
                                  height: sp.size,
                                  backgroundColor: sp.color,
                                  animationDelay: sp.delay,
                                  '--spark-x': sp.x,
                                  '--spark-y': sp.y,
                                } as React.CSSProperties
                              }
                            />
                          ))}
                        </div>
                      )}

                      {/* Architectural World Gate Side Pillars */}
                      <span
                        aria-hidden="true"
                        className="absolute top-3 bottom-3 -right-1.5 w-2.5 rounded-full"
                        style={{ backgroundColor: band.world.accentColor }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-3 bottom-3 -left-1.5 w-2.5 rounded-full"
                        style={{ backgroundColor: band.world.accentColor }}
                      />

                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="inline-flex items-center justify-center px-2 h-6 rounded-lg text-white font-display font-bold text-xs shrink-0"
                              style={{ backgroundColor: band.world.accentColor }}
                            >
                              עולם {band.world.order}
                            </span>
                            <h3
                              className="font-display font-bold text-base sm:text-lg truncate"
                              style={{ color: band.world.accentColor }}
                            >
                              {band.world.name}
                            </h3>
                            {isNewlyUnlockedWorld && (
                              <span
                                data-testid={`world-unlocked-badge-${band.world.id}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-display font-bold text-[11px] shadow-xs animate-badge-float-pop"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                עולם חדש נפתח!
                              </span>
                            )}
                            {!isWorldUnlocked && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                                <Lock className="w-3.5 h-3.5" />
                                נעול · השלימו שלב {band.firstLevelId - 1}
                              </span>
                            )}
                            {isWorldComplete && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                הושלם!
                              </span>
                            )}
                            {isWorldComplete && onOpenCertificates && (
                              <button
                                type="button"
                                data-testid={`world-cert-btn-${band.world.id}`}
                                onClick={() => onOpenCertificates(band.world.id)}
                                className="h-7 px-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer shadow-xs"
                              >
                                <Award className="w-3.5 h-3.5" />
                                הפק תעודה
                              </button>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-0.5 leading-snug">
                            {band.world.conceptFocus} ·{' '}
                            <span className="font-medium text-slate-600">
                              {band.world.subtitle}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-col items-end shrink-0">
                          <div className="flex items-center gap-1 font-display font-bold text-xs sm:text-sm text-amber-700 tabular-nums">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                            <span dir="ltr">
                              {band.stats.starsEarned}/{band.stats.maxStars}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                            שלבים {band.firstLevelId}–{band.lastLevelId}
                          </span>
                        </div>
                      </div>

                      {/* Per-World Progress Bar */}
                      <div className="relative z-10 flex items-center gap-2.5">
                        <div
                          className="flex-1 h-2.5 rounded-full bg-slate-100 border border-slate-200 overflow-hidden"
                          role="progressbar"
                          aria-valuenow={band.stats.progressPct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`התקדמות בעולם ${band.world.name}: ${band.stats.completedCount} מתוך ${band.stats.totalLevels}`}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${band.stats.progressPct}%`,
                              backgroundColor: band.world.accentColor,
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-700 tabular-nums whitespace-nowrap">
                          {band.stats.completedCount}/{band.stats.totalLevels} ({band.stats.progressPct}%)
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* 120 Winding Level Medallion Nodes (z-20) */}
              {nodes.map(({ level: lvl, xPct, yPx }) => {
                const world = WORLDS[lvl.world];
                const isUnlocked = lvl.id <= clampedHighest;
                const isCurrent = lvl.id === currentLevelId;
                const isHighestUnlocked = lvl.id === clampedHighest;
                const isHighlighted = lvl.id === highlightedLevelId;
                const isSelecting = lvl.id === selectingLevelId;
                const isNewlyUnlockedNode =
                  celebratingUnlock?.toLevelId === lvl.id && unlockArrived;
                const showStaticHeroHere =
                  !travelHero &&
                  (celebratingUnlock && unlockArrived
                    ? lvl.id === celebratingUnlock.toLevelId
                    : isCurrent);
                const stars = completedLevels[lvl.id]?.stars ?? 0;
                const heroOnLeft = xPct > 50;

                return (
                  <div
                    key={lvl.id}
                    ref={(el) => {
                      nodeRefs.current[lvl.id] = el;
                    }}
                    data-testid={`saga-level-node-${lvl.id}`}
                    data-node-unlock-celebrating={isNewlyUnlockedNode ? 'true' : undefined}
                    data-y={Math.round(yPx)}
                    style={{ left: `${xPct}%`, top: yPx }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20"
                  >
                    {/* Kodi Avatar Climbing Beside Current / Newly Unlocked Level */}
                    {showStaticHeroHere && (
                      <div
                        className={`absolute -top-4 ${
                          heroOnLeft ? '-left-14' : '-right-14'
                        } pointer-events-none animate-float-slow z-20 drop-shadow-lg`}
                        aria-hidden="true"
                      >
                        <HeroAvatar
                          stage={evolution.stage}
                          equipped={equipped}
                          dir={heroOnLeft ? 1 : 3}
                          size={52}
                          motionState={isNewlyUnlockedNode ? 'win' : 'idle'}
                          isCelebrating={isNewlyUnlockedNode}
                        />
                      </div>
                    )}

                    {/* Floating "New Level Unlocked!" badge above newly unlocked medallion */}
                    {isNewlyUnlockedNode && (
                      <div
                        dir="rtl"
                        className="absolute -top-9 z-30 pointer-events-none px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-display font-bold text-[11px] shadow-md whitespace-nowrap flex items-center gap-1 animate-badge-float-pop"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>נפתח!</span>
                      </div>
                    )}

                    <div className="relative flex items-center justify-center">
                      {/* Ambient pulsing frontier beacon on current / highest unlocked medallion */}
                      {isUnlocked && (isCurrent || isHighestUnlocked) && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full border-4 animate-saga-frontier-pulse"
                          style={{
                            borderColor: isCurrent ? '#fbbf24' : world.accentColor,
                          }}
                        />
                      )}

                      {/* Tap-burst ring when selecting an unlocked level */}
                      {(isSelecting || isNewlyUnlockedNode || isHighlighted) && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full border-4 animate-vfx-ring"
                          style={{
                            borderColor: isNewlyUnlockedNode ? '#fbbf24' : world.accentColor,
                          }}
                        />
                      )}

                      {/* Radial celebratory sparks when newly unlocked medallion activates */}
                      {isNewlyUnlockedNode &&
                        NODE_UNLOCK_SPARKS.map((sp, idx) => (
                          <span
                            key={idx}
                            aria-hidden="true"
                            className="pointer-events-none absolute rounded-full animate-vfx-spark z-30"
                            style={
                              {
                                width: sp.size,
                                height: sp.size,
                                backgroundColor: sp.color,
                                animationDelay: sp.delay,
                                '--spark-x': sp.x,
                                '--spark-y': sp.y,
                              } as React.CSSProperties
                            }
                          />
                        ))}

                      <button
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => isUnlocked && handleSelectSagaLevel(lvl.id)}
                        aria-label={`שלב ${lvl.id} — ${lvl.title}${!isUnlocked ? ' (נעול)' : ''}`}
                        className={`relative w-15 h-15 sm:w-[68px] sm:h-[68px] rounded-full border-4 border-white flex flex-col items-center justify-center transition-transform duration-150 focus:outline-none focus:ring-4 focus:ring-sky-300 ${
                          !isUnlocked
                            ? 'bg-slate-300 border-b-[6px] border-b-slate-400 text-slate-500 cursor-not-allowed shadow-sm'
                            : isCurrent
                            ? 'border-b-[6px] text-white cursor-pointer shadow-xl scale-110 ring-4 ring-amber-300 hover:scale-115'
                            : isHighestUnlocked
                            ? 'border-b-[6px] text-white cursor-pointer shadow-xl ring-4 ring-emerald-300 hover:scale-110'
                            : stars > 0
                            ? 'bg-emerald-500 border-b-[6px] border-b-emerald-700 text-white cursor-pointer shadow-lg hover:scale-110'
                            : 'border-b-[6px] text-white cursor-pointer shadow-lg hover:scale-110'
                        } ${isHighlighted ? 'scale-125 ring-4 ring-yellow-300' : ''} ${
                          isSelecting ? 'scale-120 ring-4 ring-sky-300' : ''
                        } ${isNewlyUnlockedNode ? 'animate-saga-node-unlock ring-4 ring-amber-300' : ''}`}
                        style={
                          isUnlocked && (isCurrent || stars === 0 || isHighestUnlocked)
                            ? {
                                backgroundColor:
                                  stars > 0 && !isCurrent && !isHighestUnlocked
                                    ? undefined
                                    : world.accentColor,
                                borderBottomColor: '#0f172a44',
                              }
                            : undefined
                        }
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-1 left-2 right-2 h-2.5 rounded-full bg-white/35 pointer-events-none"
                        />
                        <span className="font-display font-bold text-xl sm:text-2xl leading-none tabular-nums drop-shadow-xs">
                          {lvl.id}
                        </span>

                        {!isUnlocked && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-600 text-white border-2 border-white flex items-center justify-center"
                          >
                            <Lock className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Stars & Concise Level Title */}
                    <div
                      dir="rtl"
                      className="mt-1 flex flex-col items-center pointer-events-none text-center"
                    >
                      {isUnlocked && (
                        <div
                          className="flex items-center gap-0.5 mb-0.5"
                          aria-label={`${stars} מתוך 3 כוכבים`}
                        >
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= stars
                                  ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                                  : 'text-slate-300 fill-white/85'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                      <span className="text-[11px] sm:text-xs font-bold text-slate-900 bg-white/95 px-2 py-0.5 rounded-lg shadow-xs whitespace-nowrap max-w-[144px] truncate">
                        {lvl.title}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Custom User-Created Levels Tab */
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-teal-200 shadow-xs">
                <div>
                  <h3 className="font-display font-bold text-xl text-teal-800">
                    השלבים שיצרתי ({customLevels.length})
                  </h3>
                  <p className="text-sm text-slate-600">
                    בנו מפות משלכם, שתפו קוד קצר עם חברים או ייבאו מפות של חברים
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {onImportCustomLevel && (
                    <button
                      type="button"
                      onClick={() => setShowImportBox((v) => !v)}
                      className="h-11 px-3.5 rounded-2xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      ייבא מקוד
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onOpenCreator}
                    className="h-11 px-4 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Hammer className="w-4 h-4" />
                    פתח את יוצר השלבים
                  </button>
                </div>
              </div>

              {showImportBox && onImportCustomLevel && (
                <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 space-y-2.5 animate-pop-in">
                  <div className="text-xs font-bold text-indigo-900">
                    הדביקו קוד שלב שקיבלתם מחבר (מתחיל ב-KODI-):
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={importCodeText}
                      onChange={(e) => setImportCodeText(e.target.value)}
                      placeholder="KODI-..."
                      className="flex-1 h-11 px-3.5 rounded-xl bg-white border-2 border-indigo-200 focus:border-indigo-500 outline-none font-code text-xs sm:text-sm font-bold text-slate-900"
                    />
                    {decodedImport && decodedImport.ok && (
                      <button
                        type="button"
                        onClick={() => {
                          onImportCustomLevel(decodedImport.level);
                          setImportCodeText('');
                          setShowImportBox(false);
                        }}
                        className="h-11 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        שחק ב-&quot;{decodedImport.level.title}&quot;
                      </button>
                    )}
                  </div>
                  {decodedImport && !decodedImport.ok && (
                    <div className="text-xs font-bold text-rose-700">{decodedImport.error}</div>
                  )}
                </div>
              )}

              {customLevels.length === 0 ? (
                <div className="rounded-3xl bg-white border-2 border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm sm:text-base">
                  עדיין לא יצרתם שלבים אישיים. לחצו על &quot;פתח את יוצר השלבים&quot; כדי לעצב מפה ראשונה!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {customLevels.map((cl) => (
                    <div
                      key={cl.customId}
                      className="p-4 rounded-2xl border-2 border-teal-200 bg-white shadow-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-base truncate">
                          {cl.title}
                        </div>
                        <div className="text-xs text-slate-500" dir="ltr">
                          {cl.grid[0]?.length ?? 5}×{cl.grid.length} · {WORLDS[cl.world].name}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectCustomLevel(cl)}
                          className="h-10 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          שחק
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyCustomShare(cl)}
                          aria-label={`העתק קוד שיתוף עבור ${cl.title}`}
                          title="העתק קוד שיתוף לחבר"
                          className={`h-10 px-2.5 rounded-xl font-bold text-xs flex items-center gap-1 border cursor-pointer transition-colors ${
                            copiedCustomId === cl.customId
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                          }`}
                        >
                          {copiedCustomId === cl.customId ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              הועתק
                            </>
                          ) : (
                            <Share2 className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomLevel(cl.customId)}
                          aria-label={`מחק את ${cl.title}`}
                          className="w-10 h-10 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
