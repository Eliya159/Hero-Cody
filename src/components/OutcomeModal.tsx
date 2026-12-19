import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Award,
  Bug,
  Crown,
  Flame,
  Hammer,
  Home,
  Map,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { ACCESSORIES, COMPANION_PETS } from '../game/customization';
import {
  EquippedAccessories,
  EvolutionStage,
  LevelDef,
  PetId,
  SimResult,
  WorldId,
} from '../game/types';
import { soundFX } from '../utils/audio';
import { CompanionPetSprite } from './CompanionPetSprite';
import { HeroAvatar } from './HeroAvatar';

interface VictoryModalProps {
  mode?: 'campaign' | 'daily' | 'custom' | 'bug_hunt';
  dailyStreak?: number;
  level: LevelDef;
  result: SimResult;
  hasNextLevel: boolean;
  evolution: EvolutionStage;
  evolvedNow: boolean;
  newlyUnlockedIds: string[];
  newlyUnlockedPets?: PetId[];
  newlyUnlockedAchievements?: string[];
  completedWorldId?: WorldId | null;
  unlockedNextWorld?: { id: WorldId; order: number; name: string; accentColor: string } | null;
  equipped: EquippedAccessories;
  equippedPet?: PetId | null;
  onEquipItem: (itemId: string) => void;
  onEquipPet?: (petId: PetId) => void;
  onNextLevel: () => void;
  onOpenMap?: () => void;
  onOpenCreator?: () => void;
  onOpenBugHunt?: () => void;
  onOpenCertificate?: (worldId: WorldId) => void;
  onReplay: () => void;
  onOpenTitle: () => void;
}

const CONFETTI_PIECES = [
  { left: '6%', color: '#fbbf24', delay: '0s', dur: '2.6s', dx: '22px', rot: '420deg', size: 11 },
  { left: '13%', color: '#34d399', delay: '0.25s', dur: '3.1s', dx: '-18px', rot: '-510deg', size: 9 },
  { left: '20%', color: '#38bdf8', delay: '0.1s', dur: '2.8s', dx: '28px', rot: '380deg', size: 12 },
  { left: '27%', color: '#f472b6', delay: '0.45s', dur: '2.5s', dx: '-25px', rot: '620deg', size: 10 },
  { left: '34%', color: '#a78bfa', delay: '0.15s', dur: '3.2s', dx: '16px', rot: '-460deg', size: 11 },
  { left: '41%', color: '#fb7185', delay: '0.35s', dur: '2.7s', dx: '-20px', rot: '500deg', size: 9 },
  { left: '48%', color: '#facc15', delay: '0.05s', dur: '2.9s', dx: '24px', rot: '-390deg', size: 12 },
  { left: '55%', color: '#22d3ee', delay: '0.4s', dur: '2.6s', dx: '-28px', rot: '480deg', size: 10 },
  { left: '62%', color: '#4ade80', delay: '0.2s', dur: '3.0s', dx: '20px', rot: '-540deg', size: 11 },
  { left: '69%', color: '#f59e0b', delay: '0.5s', dur: '2.5s', dx: '-16px', rot: '430deg', size: 9 },
  { left: '76%', color: '#c084fc', delay: '0.12s', dur: '2.8s', dx: '26px', rot: '-490deg', size: 12 },
  { left: '83%', color: '#ec4899', delay: '0.32s', dur: '3.1s', dx: '-22px', rot: '560deg', size: 10 },
  { left: '90%', color: '#0ea5e9', delay: '0.18s', dur: '2.7s', dx: '18px', rot: '-410deg', size: 11 },
  { left: '95%', color: '#fde047', delay: '0.42s', dur: '2.9s', dx: '-24px', rot: '520deg', size: 9 },
];

const CANNON_PARTICLES = [
  // Left side cannon bursts shooting right & up
  { side: 'left', color: '#fbbf24', px: '150px', py: '-310px', ex: '230px', ey: '40px', delay: '0.05s', dur: '2.1s', size: 12, shape: 'star' },
  { side: 'left', color: '#38bdf8', px: '210px', py: '-360px', ex: '300px', ey: '80px', delay: '0.1s', dur: '2.3s', size: 10, shape: 'ribbon' },
  { side: 'left', color: '#f472b6', px: '110px', py: '-270px', ex: '170px', ey: '90px', delay: '0.15s', dur: '2.0s', size: 11, shape: 'circle' },
  { side: 'left', color: '#34d399', px: '260px', py: '-290px', ex: '340px', ey: '60px', delay: '0.08s', dur: '2.4s', size: 10, shape: 'ribbon' },
  { side: 'left', color: '#a78bfa', px: '180px', py: '-400px', ex: '260px', ey: '30px', delay: '0.2s', dur: '2.2s', size: 12, shape: 'star' },
  { side: 'left', color: '#fb7185', px: '95px', py: '-340px', ex: '160px', ey: '70px', delay: '0.18s', dur: '2.1s', size: 9, shape: 'circle' },
  // Right side cannon bursts shooting left & up
  { side: 'right', color: '#facc15', px: '-150px', py: '-310px', ex: '-230px', ey: '40px', delay: '0.05s', dur: '2.1s', size: 12, shape: 'star' },
  { side: 'right', color: '#22d3ee', px: '-210px', py: '-360px', ex: '-300px', ey: '80px', delay: '0.12s', dur: '2.3s', size: 10, shape: 'ribbon' },
  { side: 'right', color: '#ec4899', px: '-110px', py: '-270px', ex: '-170px', ey: '90px', delay: '0.16s', dur: '2.0s', size: 11, shape: 'circle' },
  { side: 'right', color: '#4ade80', px: '-260px', py: '-290px', ex: '-340px', ey: '60px', delay: '0.09s', dur: '2.4s', size: 10, shape: 'ribbon' },
  { side: 'right', color: '#c084fc', px: '-180px', py: '-400px', ex: '-260px', ey: '30px', delay: '0.22s', dur: '2.2s', size: 12, shape: 'star' },
  { side: 'right', color: '#f59e0b', px: '-95px', py: '-340px', ex: '-160px', ey: '70px', delay: '0.18s', dur: '2.1s', size: 9, shape: 'circle' },
];

const FIREWORKS = [
  { top: '12%', left: '14%', color: '#fbbf24', delay: '0.1s' },
  { top: '16%', right: '14%', color: '#38bdf8', delay: '0.55s' },
  { top: '34%', left: '8%', color: '#f472b6', delay: '0.95s' },
  { top: '32%', right: '8%', color: '#34d399', delay: '1.35s' },
];

const CHEER_MESSAGES = [
  'מדהים! קודי גאה בכם!',
  'איזה פתרון מבריק!',
  'אלופי הקוד והלוגיקה!',
  'כל הכבוד על המחשבה!',
];

export const VictoryModal: React.FC<VictoryModalProps> = ({
  mode = 'campaign',
  dailyStreak = 0,
  level,
  result,
  hasNextLevel,
  evolution,
  evolvedNow,
  newlyUnlockedIds,
  newlyUnlockedPets = [],
  newlyUnlockedAchievements = [],
  completedWorldId = null,
  unlockedNextWorld = null,
  equipped,
  equippedPet = null,
  onEquipItem,
  onEquipPet,
  onNextLevel,
  onOpenMap,
  onOpenCreator,
  onOpenBugHunt,
  onOpenCertificate,
  onReplay,
  onOpenTitle,
}) => {
  const unlockedItems = ACCESSORIES.filter((a) => newlyUnlockedIds.includes(a.id));
  const unlockedPets = COMPANION_PETS.filter((p) => newlyUnlockedPets.includes(p.id));
  const unlockedMedals = ACHIEVEMENTS.filter((a) => newlyUnlockedAchievements.includes(a.id));
  const cheerLine = CHEER_MESSAGES[level.id % CHEER_MESSAGES.length];

  // Staggered star chime audio synced with visual star bounces
  useEffect(() => {
    const timers: number[] = [];
    for (let star = 1; star <= result.starsEarned; star++) {
      const n = star as 1 | 2 | 3;
      const t = window.setTimeout(() => {
        soundFX.playStarChime(n);
      }, 180 + (n - 1) * 230);
      timers.push(t);
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [result.starsEarned]);

  const headingTitle =
    mode === 'daily'
      ? 'אתגר היום הושלם!'
      : mode === 'custom'
      ? `השלב "${level.title}" הושלם!`
      : mode === 'bug_hunt'
      ? 'הבאג תוקן בהצלחה!'
      : `כל הכבוד! שלב ${level.id} הושלם!`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="כל הכבוד! סיימתם את השלב"
    >
      {/* Colorful Confetti, Dual Cannons & Firework Bursts Overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={`fall-${idx}`}
            className="absolute top-0 rounded-sm animate-confetti-fall"
            style={
              {
                left: piece.left,
                width: piece.size,
                height: idx % 3 === 0 ? piece.size : piece.size * 1.45,
                borderRadius: idx % 3 === 0 ? '9999px' : '3px',
                backgroundColor: piece.color,
                animationDelay: piece.delay,
                '--confetti-dur': piece.dur,
                '--confetti-dx': piece.dx,
                '--confetti-rot': piece.rot,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Dual Confetti Cannons from Bottom Corners */}
        {CANNON_PARTICLES.map((p, idx) => (
          <span
            key={`cannon-${idx}`}
            className="absolute bottom-6 animate-confetti-cannon"
            style={
              {
                left: p.side === 'left' ? '6%' : undefined,
                right: p.side === 'right' ? '6%' : undefined,
                width: p.size,
                height: p.shape === 'ribbon' ? p.size * 1.7 : p.size,
                borderRadius: p.shape === 'circle' ? '9999px' : '3px',
                backgroundColor: p.color,
                clipPath:
                  p.shape === 'star'
                    ? 'polygon(50% 0%, 63% 35%, 100% 38%, 72% 62%, 82% 100%, 50% 78%, 18% 100%, 28% 62%, 0% 38%, 37% 35%)'
                    : undefined,
                animationDelay: p.delay,
                '--cannon-dur': p.dur,
                '--cannon-px': p.px,
                '--cannon-py': p.py,
                '--cannon-ex': p.ex,
                '--cannon-ey': p.ey,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Firework Starbursts */}
        {FIREWORKS.map((fw, idx) => (
          <svg
            key={`fw-${idx}`}
            viewBox="0 0 80 80"
            className="absolute w-24 h-24 animate-firework-burst"
            style={{
              top: fw.top,
              left: fw.left,
              right: fw.right,
              animationDelay: fw.delay,
            }}
          >
            {Array.from({ length: 10 }).map((_, rayIdx) => {
              const angle = (rayIdx * 36 * Math.PI) / 180;
              const x1 = 40 + Math.cos(angle) * 10;
              const y1 = 40 + Math.sin(angle) * 10;
              const x2 = 40 + Math.cos(angle) * 32;
              const y2 = 40 + Math.sin(angle) * 32;
              return (
                <g key={rayIdx}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={fw.color}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <circle cx={x2} cy={y2} r="3" fill="#ffffff" />
                </g>
              );
            })}
          </svg>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border-4 border-amber-300 p-6 text-center animate-pop-in">
        {/* Rotating Golden Sunburst Halo Behind Stars */}
        <div className="relative flex items-center justify-center gap-3 mb-3 py-4">
          <svg
            viewBox="0 0 200 200"
            className="absolute w-44 h-44 pointer-events-none opacity-45 animate-sunburst-spin"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="sunburstFade" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.85" />
                <stop offset="65%" stopColor="#fbbf24" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
            </defs>
            {Array.from({ length: 12 }).map((_, i) => (
              <polygon
                key={i}
                points="100,100 88,6 112,6"
                fill="url(#sunburstFade)"
                transform={`rotate(${i * 30} 100 100)`}
              />
            ))}
          </svg>

          {[1, 2, 3].map((n) => {
            const earned = n <= result.starsEarned;
            return (
              <div
                key={n}
                className={`relative z-10 ${earned ? 'animate-star-bounce' : ''}`}
                style={earned ? { animationDelay: `${(n - 1) * 200}ms` } : undefined}
              >
                <Star
                  className={`w-14 h-14 ${
                    earned
                      ? 'text-amber-400 fill-amber-400 drop-shadow-[0_4px_12px_rgba(251,191,36,0.75)]'
                      : 'text-slate-200 fill-slate-100'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="text-sm font-bold text-emerald-600 mb-0.5">
          {cheerLine}
        </div>
        <h2 className="font-display font-bold text-3xl text-slate-900">
          {headingTitle}
        </h2>
        <p className="text-slate-600 font-medium mt-1">
          {result.starsEarned === 3
            ? 'פתרון מושלם! השתמשתם במספר הפקודות היעיל ביותר ואספתם את כל הקריסטלים.'
            : `השתמשתם ב-${result.blockCount} פקודות (יעד ל-3 כוכבים: ${level.optimalBlockCount} פקודות + כל הקריסטלים).`}
        </p>

        {mode === 'daily' && dailyStreak > 0 && (
          <div className="mt-3 rounded-2xl bg-orange-50 border-2 border-orange-300 px-4 py-2.5 inline-flex items-center gap-2 font-display font-bold text-orange-800">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
            <span>רצף יומי פעיל: {dailyStreak} ימים!</span>
          </div>
        )}

        {/* Hero Celebration & Evolution Banner */}
        <div className="my-4 bg-sky-50 rounded-2xl p-4 border border-sky-100 flex items-center justify-center gap-4">
          <div className="flex items-end gap-1.5">
            <HeroAvatar
              stage={evolution.stage}
              equipped={equipped}
              dir={1}
              size={82}
              isCelebrating={true}
            />
            {equippedPet && (
              <CompanionPetSprite petId={equippedPet} size={46} isCelebrating={true} />
            )}
          </div>
          <div className="text-right">
            {evolvedNow ? (
              <div className="inline-flex items-center gap-1.5 text-amber-600 font-bold text-sm mb-1">
                <Sparkles className="w-4 h-4" />
                קודי התפתח לדרגה חדשה!
              </div>
            ) : null}
            <div className="font-display font-bold text-xl text-slate-900">
              {evolution.title}
            </div>
            <div className="text-sm text-slate-600 tabular-nums">
              קריסטלים בשלב: <span dir="ltr">{result.gemsCollected} / {result.totalGems}</span>
            </div>
          </div>
        </div>

        {/* Newly Unlocked Accessories, Pets, and Medals */}
        {(unlockedItems.length > 0 || unlockedPets.length > 0 || unlockedMedals.length > 0) && (
          <div className="mb-4 space-y-2">
            {unlockedItems.map((item) => {
              const isEquipped = equipped[item.slot] === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-3 flex items-center justify-between gap-3 border-2 ${
                    item.rare
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-emerald-50 border-emerald-300'
                  }`}
                >
                  <div className="text-right">
                    <div className={`text-xs font-bold ${item.rare ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {item.rare ? 'נפתח פרס נדיר!' : 'נפתח אביזר חדש!'}
                    </div>
                    <div className="font-bold text-slate-900 text-base">
                      {item.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEquipItem(item.id)}
                    className={`h-10 px-4 rounded-xl font-bold text-sm cursor-pointer transition-colors whitespace-nowrap ${
                      isEquipped
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-400'
                    }`}
                  >
                    {isEquipped ? 'מולבש ✓' : 'הלבש עכשיו'}
                  </button>
                </div>
              );
            })}

            {unlockedPets.map((pet) => {
              const isEquipped = equippedPet === pet.id;
              return (
                <div
                  key={pet.id}
                  className="bg-sky-50 border-2 border-sky-300 rounded-2xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 text-right">
                    <CompanionPetSprite petId={pet.id} size={40} />
                    <div>
                      <div className="text-xs font-bold text-sky-700">חיה מלווה חדשה!</div>
                      <div className="font-bold text-slate-900 text-base">{pet.name}</div>
                    </div>
                  </div>
                  {onEquipPet && (
                    <button
                      type="button"
                      onClick={() => onEquipPet(pet.id)}
                      className={`h-10 px-4 rounded-xl font-bold text-sm cursor-pointer whitespace-nowrap ${
                        isEquipped
                          ? 'bg-sky-600 text-white'
                          : 'bg-white hover:bg-sky-100 text-sky-900 border border-sky-400'
                      }`}
                    >
                      {isEquipped ? 'מלווה ✓' : 'צרף לקודי'}
                    </button>
                  )}
                </div>
              );
            })}

            {unlockedMedals.map((medal) => (
              <div
                key={medal.id}
                className="bg-violet-50 border-2 border-violet-300 rounded-2xl p-3 flex items-center gap-3 text-right"
              >
                <Trophy className="w-6 h-6 text-amber-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-violet-700">מדליית גיבור חדשה!</div>
                  <div className="font-bold text-slate-900 text-sm">{medal.title}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* New World Unlocked Celebration Callout */}
        {mode === 'campaign' && unlockedNextWorld && (
          <div
            data-testid="victory-world-unlock-banner"
            className="mt-3 relative overflow-hidden rounded-2xl border-2 p-3.5 flex flex-wrap items-center justify-between gap-2.5 text-right animate-badge-float-pop"
            style={{
              backgroundColor: `${unlockedNextWorld.accentColor}16`,
              borderColor: unlockedNextWorld.accentColor,
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-16 w-20 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-saga-shimmer"
            />
            <div className="relative z-10 flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: unlockedNextWorld.accentColor }}
              >
                <Crown className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div
                  className="text-xs font-bold"
                  style={{ color: unlockedNextWorld.accentColor }}
                >
                  נפתח עולם חדש במסע!
                </div>
                <div className="font-display font-bold text-slate-900 text-base truncate">
                  עולם {unlockedNextWorld.order}: {unlockedNextWorld.name}
                </div>
              </div>
            </div>
            {onOpenMap && (
              <button
                type="button"
                data-testid="victory-open-map-world-btn"
                onClick={onOpenMap}
                className="relative z-10 h-10 px-3.5 rounded-xl text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                style={{ backgroundColor: unlockedNextWorld.accentColor }}
              >
                <Map className="w-4 h-4 shrink-0" />
                צפו במפה
              </button>
            )}
          </div>
        )}

        {/* World Champion Certificate Unlocked Banner */}
        {completedWorldId && onOpenCertificate && (
          <div className="mt-3 rounded-2xl bg-amber-50 border-2 border-amber-300 p-3 flex flex-wrap items-center justify-between gap-2 text-right">
            <div className="flex items-center gap-2.5 min-w-0">
              <Award className="w-7 h-7 text-amber-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-700">סיימתם עולם שלם!</div>
                <div className="font-bold text-slate-900 text-sm">
                  תעודת אלוף עולם אישית מחכה לכם להורדה
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenCertificate(completedWorldId)}
              className="h-10 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              הפק תעודה
            </button>
          </div>
        )}

        {/* Primary Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 mt-4">
          {mode === 'daily' ? (
            <button
              type="button"
              data-start="true"
              onClick={onOpenTitle}
              className="flex-1 h-14 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-xl border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Home className="w-5 h-5" />
              <span>חזרה למסך הראשי</span>
            </button>
          ) : mode === 'bug_hunt' ? (
            <button
              type="button"
              data-start="true"
              onClick={onOpenBugHunt ?? onOpenTitle}
              className="flex-1 h-14 px-6 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-display font-bold text-xl border-b-4 border-rose-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Bug className="w-5 h-5" />
              <span>למשימות הבלשות</span>
            </button>
          ) : mode === 'custom' ? (
            <button
              type="button"
              data-start="true"
              onClick={onOpenCreator ?? onOpenTitle}
              className="flex-1 h-14 px-6 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-display font-bold text-xl border-b-4 border-teal-800 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Hammer className="w-5 h-5" />
              <span>חזרה ליוצר השלבים</span>
            </button>
          ) : hasNextLevel ? (
            <button
              type="button"
              data-start="true"
              onClick={onNextLevel}
              className="flex-1 h-14 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-xl border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>לשלב הבא</span>
              <ArrowLeft className="w-6 h-6" />
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onOpenTitle}
              className="flex-1 h-14 px-6 rounded-2xl bg-amber-500 hover:bg-amber-400 text-white font-display font-bold text-xl border-b-4 border-amber-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>סיימתם את כל השלבים!</span>
            </button>
          )}

          {mode === 'campaign' && onOpenMap && (
            <button
              type="button"
              data-testid="victory-open-map-btn"
              onClick={onOpenMap}
              className="h-14 px-4 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Map className="w-5 h-5 text-sky-700" />
              מפת המסע
            </button>
          )}

          <button
            type="button"
            onClick={onReplay}
            className="h-14 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5" />
            שחק שוב
          </button>
        </div>
      </div>
    </div>
  );
};

interface PauseModalProps {
  level: LevelDef;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  level,
  onResume,
  onRestart,
  onTitle,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="המשחק מושהה"
    >
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border-4 border-sky-200 p-6 text-center animate-pop-in">
        <h2 className="font-display font-bold text-2xl text-slate-900">
          הפסקה קצרה
        </h2>
        <p className="text-slate-600 text-sm mt-1">
          שלב {level.id}: {level.title}
        </p>

        <div className="flex flex-col gap-2.5 mt-5">
          <button
            type="button"
            onClick={onResume}
            className="h-13 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-lg border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            המשך במשחק
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="h-12 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            התחל שלב מחדש
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            חזרה למסך הפתיחה
          </button>
        </div>
      </div>
    </div>
  );
};
