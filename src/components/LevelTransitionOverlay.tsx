import React, { useEffect, useMemo } from 'react';
import { ArrowLeft, Compass, Crown, Sparkles } from 'lucide-react';
import { LEVELS, WORLDS } from '../game/levels';
import { detectLevelTransitionInfo } from '../game/mapLayout';
import { EquippedAccessories, EvolutionStage, LevelDef } from '../game/types';
import { HeroAvatar } from './HeroAvatar';

interface LevelTransitionOverlayProps {
  fromLevelId: number;
  toLevel: LevelDef;
  evolution: EvolutionStage;
  equipped: EquippedAccessories;
  onDone: () => void;
}

const LANDING_SPARKS = [
  { x: '-44px', y: '-34px', color: '#fbbf24', delay: '0.52s', size: 10 },
  { x: '46px', y: '-32px', color: '#38bdf8', delay: '0.56s', size: 9 },
  { x: '-50px', y: '8px', color: '#34d399', delay: '0.58s', size: 8 },
  { x: '52px', y: '10px', color: '#f472b6', delay: '0.54s', size: 9 },
  { x: '-26px', y: '-48px', color: '#fde047', delay: '0.6s', size: 8 },
  { x: '26px', y: '-48px', color: '#a78bfa', delay: '0.62s', size: 10 },
  { x: '-28px', y: '38px', color: '#fb7185', delay: '0.64s', size: 8 },
  { x: '32px', y: '36px', color: '#22d3ee', delay: '0.62s', size: 9 },
];

const WORLD_SPARKS = [
  { left: '12%', top: '18%', x: '-28px', y: '-22px', color: '#fde047', delay: '0.15s', size: 10 },
  { left: '84%', top: '22%', x: '28px', y: '-24px', color: '#38bdf8', delay: '0.22s', size: 10 },
  { left: '22%', top: '72%', x: '-24px', y: '20px', color: '#34d399', delay: '0.3s', size: 9 },
  { left: '78%', top: '74%', x: '24px', y: '22px', color: '#f472b6', delay: '0.28s', size: 9 },
  { left: '50%', top: '12%', x: '0px', y: '-30px', color: '#fbbf24', delay: '0.18s', size: 11 },
];

export const LevelTransitionOverlay: React.FC<LevelTransitionOverlayProps> = ({
  fromLevelId,
  toLevel,
  evolution,
  equipped,
  onDone,
}) => {
  const transitionInfo = useMemo(
    () => detectLevelTransitionInfo(fromLevelId, toLevel.id, LEVELS),
    [fromLevelId, toLevel.id]
  );
  const toWorld = WORLDS[toLevel.world];
  const fromWorld = transitionInfo.fromLevel ? WORLDS[transitionInfo.fromLevel.world] : toWorld;
  const isWorldUnlock = transitionInfo.isWorldUnlock;

  useEffect(() => {
    const durationMs = isWorldUnlock ? 2550 : 1600;
    const timer = window.setTimeout(onDone, durationMs);
    return () => window.clearTimeout(timer);
  }, [onDone, isWorldUnlock]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/72 backdrop-blur-[3px] flex items-center justify-center p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={
        isWorldUnlock
          ? `נפתח עולם חדש: ${toWorld.name} — שלב ${toLevel.id}`
          : `מעבר לשלב ${toLevel.id}: ${toLevel.title}`
      }
      data-testid="level-transition-overlay"
      data-world-unlock={isWorldUnlock ? 'true' : 'false'}
      onClick={onDone}
    >
      <div
        className={`relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden text-center flex flex-col items-center ${
          isWorldUnlock
            ? 'border-4 border-amber-300 animate-portal-reveal'
            : 'border-4 border-sky-200 animate-pop-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cross-World Illustrated Portal Reveal Banner */}
        {isWorldUnlock ? (
          <div
            data-testid="world-unlock-portal-banner"
            className="relative w-full h-40 overflow-hidden flex flex-col items-center justify-center px-5 text-white"
            style={{ backgroundColor: toWorld.accentColor }}
          >
            <img
              src={toWorld.bgImage}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-105"
            />
            {/* Measured contrast scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/50 to-slate-950/35"
            />
            {/* Rotating golden sunburst */}
            <svg
              viewBox="0 0 200 200"
              className="absolute w-64 h-64 pointer-events-none opacity-35 animate-sunburst-spin"
              aria-hidden="true"
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <polygon
                  key={i}
                  points="100,100 90,4 110,4"
                  fill="#fde047"
                  transform={`rotate(${i * 30} 100 100)`}
                />
              ))}
            </svg>
            {/* Shimmer light sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-16 w-24 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-saga-shimmer"
            />
            {/* Radial portal sparkles */}
            {WORLD_SPARKS.map((sp, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full animate-vfx-spark"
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

            <div className="relative z-10 flex flex-col items-center gap-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-display font-bold text-xs shadow-md animate-badge-float-pop">
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span>נפתח עולם חדש!</span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white drop-shadow-sm leading-tight">
                עולם {toWorld.order}: {toWorld.name}
              </h2>
              <div className="text-xs font-semibold text-amber-100/95">
                {toWorld.conceptFocus} · {toWorld.subtitle}
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full pt-5 px-6 flex items-center justify-center gap-1.5 text-sm font-bold text-sky-700">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              עולם {toWorld.order}: {toWorld.name}
            </span>
          </div>
        )}

        <div className="w-full p-5 sm:p-6 pt-4 flex flex-col items-center gap-4">
          {isWorldUnlock && (
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-600">
              <Compass className="w-4 h-4 text-sky-600 shrink-0" />
              <span>
                {fromWorld.name} ←{' '}
                <span style={{ color: toWorld.accentColor }}>{toWorld.name}</span>
              </span>
            </div>
          )}

          {/* Animated Candy-Trail Hop: Previous Level -> Drawing Curve -> Hopping Kodi -> Bursting Next Level */}
          <div
            dir="ltr"
            className="relative w-full max-w-[310px] h-28 flex items-center justify-between px-4"
          >
            {/* Curved trail SVG with animated stroke draw-in */}
            <svg
              viewBox="0 0 300 100"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Soft road cushion */}
              <path
                d="M 52 58 Q 150 6 244 58"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Soft world accent glow under-stroke */}
              <path
                d="M 52 58 Q 150 6 244 58"
                fill="none"
                stroke={toWorld.accentColor}
                strokeWidth="12"
                strokeOpacity="0.24"
                strokeLinecap="round"
                pathLength={100}
                className="animate-saga-road-draw"
              />
              {/* Animated drawing main road */}
              <path
                d="M 52 58 Q 150 6 244 58"
                fill="none"
                stroke={toWorld.accentColor}
                strokeWidth="6"
                strokeLinecap="round"
                pathLength={100}
                className="animate-saga-road-draw"
              />
            </svg>

            {/* Previous Level Medallion */}
            <div
              className="relative z-10 w-14 h-14 rounded-full border-4 border-white border-b-[5px] shadow-md flex items-center justify-center text-white font-display font-bold text-2xl tabular-nums"
              style={{
                backgroundColor: isWorldUnlock ? fromWorld.accentColor : '#10b981',
                borderBottomColor: '#0f172a44',
              }}
            >
              {fromLevelId}
            </div>

            {/* Kodi physically hopping across the arc from left node to right node */}
            <div
              className="absolute left-1/2 top-1/2 -ml-6 -mt-6 z-20 pointer-events-none animate-kodi-arc-hop drop-shadow-md"
              aria-hidden="true"
            >
              <HeroAvatar
                stage={evolution.stage}
                equipped={equipped}
                dir={1}
                size={50}
                motionState="run"
              />
            </div>

            {/* Next Level Medallion with Landing Ring + Radial Spark Burst */}
            <div className="relative z-10 flex items-center justify-center">
              {/* Expanding landing halo ring */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-4 animate-vfx-ring"
                style={{
                  borderColor: toWorld.accentColor,
                  animationDelay: '0.5s',
                }}
              />
              {/* Radial arrival sparks */}
              {LANDING_SPARKS.map((sp, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-full animate-vfx-spark"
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

              <div
                className="relative w-20 h-20 rounded-full border-4 border-white shadow-xl flex flex-col items-center justify-center text-white font-display font-bold tabular-nums animate-next-level-pop"
                style={{
                  backgroundColor: toWorld.accentColor,
                  boxShadow: `0 10px 26px -4px ${toWorld.accentColor}aa`,
                  animationDelay: '0.32s',
                }}
                data-testid="transition-next-number"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 left-3 right-3 h-2.5 rounded-full bg-white/30 pointer-events-none"
                />
                <span className="text-[11px] font-bold leading-none opacity-90">שלב</span>
                <span className="text-4xl leading-none">{toLevel.id}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-display font-bold text-2xl text-slate-900">
              שלב {toLevel.id}: {toLevel.title}
            </h3>
            <p className="text-sm font-medium text-slate-600">{toLevel.conceptTag}</p>
          </div>

          <button
            type="button"
            onClick={onDone}
            className="h-12 px-7 rounded-2xl text-white font-display font-bold text-base shadow-md border-b-4 flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
            style={{
              backgroundColor: toWorld.accentColor,
              borderBottomColor: '#0f172a44',
            }}
          >
            <span>{isWorldUnlock ? 'צאו לעולם החדש!' : 'יאללה, מתחילים!'}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
