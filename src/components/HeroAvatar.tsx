import React from 'react';
import { Direction, EquippedAccessories } from '../game/types';

export type HeroMotionState = 'idle' | 'walk' | 'run' | 'jump' | 'win';

interface HeroAvatarProps {
  stage: 1 | 2 | 3 | 4;
  equipped: EquippedAccessories;
  dir?: Direction;
  size?: number;
  motionState?: HeroMotionState;
  isJumping?: boolean;
  isCelebrating?: boolean;
  showDirectionBadge?: boolean;
  className?: string;
}

const DIR_ROTATIONS: Record<Direction, number> = {
  0: -90,
  1: 0,
  2: 90,
  3: 180,
};

export const HeroAvatar: React.FC<HeroAvatarProps> = ({
  stage,
  equipped,
  dir = 1,
  size = 64,
  motionState,
  isJumping = false,
  isCelebrating = false,
  showDirectionBadge = false,
  className = '',
}) => {
  const effectiveMotion: HeroMotionState =
    motionState ?? (isCelebrating ? 'win' : isJumping ? 'jump' : 'idle');
  const isWalking = effectiveMotion === 'walk';
  const isRunning = effectiveMotion === 'run';
  const isMoving = isWalking || isRunning;

  // Subtle eye gaze & body lean toward facing direction
  const gazeX = dir === 1 ? 3 : dir === 3 ? -3 : 0;
  const gazeY = dir === 2 ? 2.5 : dir === 0 ? -2.5 : 0;
  const flipX = dir === 3 ? -1 : 1;
  const forwardLeanDeg = isRunning ? 8 : isWalking ? 4.5 : 0;

  const legAClass = isRunning
    ? 'animate-leg-run-a'
    : isWalking
    ? 'animate-leg-walk-a'
    : '';
  const legBClass = isRunning
    ? 'animate-leg-run-b'
    : isWalking
    ? 'animate-leg-walk-b'
    : '';
  const armAClass = isRunning
    ? 'animate-arm-run-a'
    : isWalking
    ? 'animate-arm-walk-a'
    : '';
  const armBClass = isRunning
    ? 'animate-arm-run-b'
    : isWalking
    ? 'animate-arm-walk-b'
    : '';

  // Stage colors
  const bodyPrimary =
    stage === 1
      ? '#38bdf8'
      : stage === 2
      ? '#10b981'
      : stage === 3
      ? '#7c3aed'
      : '#f59e0b';

  const bodyDark =
    stage === 1
      ? '#0284c7'
      : stage === 2
      ? '#047857'
      : stage === 3
      ? '#5b21b6'
      : '#b45309';

  const coreGlow =
    stage === 1
      ? '#bae6fd'
      : stage === 2
      ? '#6ee7b7'
      : stage === 3
      ? '#ddd6fe'
      : '#fef08a';

  return (
    <div
      data-motion={effectiveMotion}
      className={`relative inline-flex items-center justify-center select-none ${
        effectiveMotion === 'jump' ? 'animate-hero-hop' : ''
      } ${effectiveMotion === 'run' ? 'animate-hero-run' : ''} ${
        effectiveMotion === 'walk' ? 'animate-hero-walk' : ''
      } ${effectiveMotion === 'win' ? 'animate-float-slow' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full overflow-visible drop-shadow-md"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`heroAura-${stage}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={coreGlow} stopOpacity="0.65" />
            <stop offset="100%" stopColor={bodyPrimary} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Evolution Aura for Stage 3 & 4 */}
        {stage >= 3 && (
          <circle
            cx="60"
            cy="64"
            r={stage === 4 ? 54 : 46}
            fill={`url(#heroAura-${stage})`}
          />
        )}

        {/* Stage 4 Floating Starlight Wings */}
        {stage === 4 && (
          <g opacity="0.92">
            <path
              d="M24 58 C6 42, 6 24, 24 30 C16 42, 26 48, 34 54 Z"
              fill="#fde047"
              stroke="#b45309"
              strokeWidth="2.5"
            />
            <path
              d="M96 58 C114 42, 114 24, 96 30 C104 42, 94 48, 86 54 Z"
              fill="#fde047"
              stroke="#b45309"
              strokeWidth="2.5"
            />
          </g>
        )}

        {/* Ground shadow */}
        <ellipse
          cx="60"
          cy="108"
          rx={isRunning ? 24 : 28}
          ry={isRunning ? 5 : 6}
          fill="rgba(15, 23, 42, 0.2)"
        />

        <g
          transform={`translate(60, 60) scale(${flipX}, 1) rotate(${forwardLeanDeg} 0 24) translate(-60, -60)`}
        >
          {/* Motion Trail & Dust Puffs Behind Boots */}
          {isMoving && (
            <g aria-hidden="true">
              <circle
                cx="32"
                cy="100"
                r={isRunning ? 6 : 4.5}
                fill="#e2e8f0"
                className="animate-dust-puff"
              />
              <circle
                cx="22"
                cy="95"
                r={isRunning ? 4.5 : 3}
                fill="#cbd5e1"
                className="animate-dust-puff"
                style={{ animationDelay: '0.12s' }}
              />
              {isRunning && (
                <>
                  <line
                    x1="8"
                    y1="68"
                    x2="24"
                    y2="68"
                    stroke={coreGlow}
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                  <line
                    x1="4"
                    y1="80"
                    x2="22"
                    y2="80"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                </>
              )}
            </g>
          )}

          {/* ===== CAPE / BACK ACCESSORIES ===== */}
          {equipped.cape === 'cape_leaf_pack' && (
            <g>
              <path
                d="M34 58 C20 64, 16 86, 28 92 C36 86, 38 74, 42 66 Z"
                fill="#22c55e"
                stroke="#15803d"
                strokeWidth="2.5"
              />
              <path d="M26 84 L36 68" stroke="#bbf7d0" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {equipped.cape === 'cape_sky_wings' && (
            <g>
              <path
                d="M36 62 C12 46, 8 68, 22 76 C12 80, 18 92, 34 84 Z"
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
              <path
                d="M84 62 C108 46, 112 68, 98 76 C108 80, 102 92, 86 84 Z"
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
            </g>
          )}
          {equipped.cape === 'cape_star_cloak' && (
            <g>
              <path
                d="M34 56 L18 98 Q60 106 102 98 L86 56 Z"
                fill="#7e22ce"
                stroke="#4c1d95"
                strokeWidth="2.5"
              />
              <circle cx="32" cy="84" r="2.2" fill="#fde047" />
              <circle cx="88" cy="82" r="2.2" fill="#fde047" />
              <circle cx="48" cy="92" r="1.8" fill="#fef08a" />
            </g>
          )}
          {equipped.cape === 'cape_meteor' && (
            <g>
              <path
                d="M32 56 L14 99 Q60 108 106 99 L88 56 Z"
                fill="#e11d48"
                stroke="#881337"
                strokeWidth="2.5"
              />
              <path
                d="M28 74 L20 92 M92 74 L100 92"
                stroke="#fde047"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <polygon
                points="22,86 24,90 28,90 25,93 26,97 22,95 18,97 19,93 16,90 20,90"
                fill="#fef08a"
              />
              <polygon
                points="96,86 98,90 102,90 99,93 100,97 96,95 92,97 93,93 90,90 94,90"
                fill="#fef08a"
              />
            </g>
          )}
          {equipped.cape === 'cape_coral_fins' && (
            <g>
              <path
                d="M34 58 C12 52, 8 76, 26 84 C16 88, 22 98, 36 88 Z"
                fill="#2dd4bf"
                stroke="#0f766e"
                strokeWidth="2.3"
              />
              <path
                d="M86 58 C108 52, 112 76, 94 84 C104 88, 98 98, 84 88 Z"
                fill="#2dd4bf"
                stroke="#0f766e"
                strokeWidth="2.3"
              />
            </g>
          )}
          {equipped.cape === 'cape_nebula_aurora' && (
            <g>
              <path
                d="M32 56 L14 100 Q60 110 106 100 L88 56 Z"
                fill="#5b21b6"
                stroke="#3b0764"
                strokeWidth="2.5"
              />
              <path d="M26 78 Q60 90 94 78" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
              <circle cx="34" cy="92" r="2" fill="#f0abfc" />
              <circle cx="86" cy="90" r="2" fill="#f0abfc" />
            </g>
          )}

          {/* ===== FEET / BOOTS (Swinging Gait) ===== */}
          <g className={legAClass} style={{ transformOrigin: '47px 88px' }}>
            <rect
              x="40"
              y="88"
              width="14"
              height="14"
              rx="6"
              fill={stage >= 2 ? '#1e293b' : '#334155'}
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            {stage >= 2 && (
              <rect x="42" y="90" width="10" height="3" rx="1.5" fill={coreGlow} />
            )}
          </g>
          <g className={legBClass} style={{ transformOrigin: '73px 88px' }}>
            <rect
              x="66"
              y="88"
              width="14"
              height="14"
              rx="6"
              fill={stage >= 2 ? '#1e293b' : '#334155'}
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            {stage >= 2 && (
              <rect x="68" y="90" width="10" height="3" rx="1.5" fill={coreGlow} />
            )}
          </g>

          {/* ===== TORSO / BODY ===== */}
          <rect
            x="36"
            y="56"
            width="48"
            height="36"
            rx="16"
            fill={bodyPrimary}
            stroke={bodyDark}
            strokeWidth="3"
          />

          {/* Stage 3 & 4 Shoulder Armor */}
          {stage >= 3 && (
            <g>
              <path
                d="M28 64 C28 54, 42 52, 44 60 L38 70 Z"
                fill="#e2e8f0"
                stroke={bodyDark}
                strokeWidth="2.5"
              />
              <path
                d="M92 64 C92 54, 78 52, 76 60 L82 70 Z"
                fill="#e2e8f0"
                stroke={bodyDark}
                strokeWidth="2.5"
              />
            </g>
          )}

          {/* Chest Emblem */}
          <circle cx="60" cy="74" r="10" fill="#ffffff" stroke={bodyDark} strokeWidth="2.5" />
          {stage === 1 && (
            <circle cx="60" cy="74" r="5" fill="#38bdf8" />
          )}
          {stage === 2 && (
            <polygon points="60,67 66,74 60,81 54,74" fill="#10b981" />
          )}
          {stage >= 3 && (
            <polygon
              points="60,66 62.5,71.5 68,72 64,76 65,81.5 60,78.5 55,81.5 56,76 52,72 57.5,71.5"
              fill={stage === 4 ? '#f59e0b' : '#7c3aed'}
            />
          )}

          {/* Arms (Swinging Opposite to Legs) */}
          <g className={armAClass} style={{ transformOrigin: '30px 62px' }}>
            <rect
              x="24"
              y="60"
              width="12"
              height="22"
              rx="6"
              fill={bodyPrimary}
              stroke={bodyDark}
              strokeWidth="2.5"
            />
          </g>
          <g className={armBClass} style={{ transformOrigin: '90px 62px' }}>
            <rect
              x="84"
              y="60"
              width="12"
              height="22"
              rx="6"
              fill={bodyPrimary}
              stroke={bodyDark}
              strokeWidth="2.5"
            />
          </g>

          {/* ===== HEAD ===== */}
          {/* Antenna */}
          <line x1="60" y1="22" x2="60" y2="12" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="11" r="4.5" fill={coreGlow} stroke="#0f172a" strokeWidth="2" />

          {/* Helmet / Head shell */}
          <rect
            x="30"
            y="20"
            width="60"
            height="42"
            rx="20"
            fill="#f8fafc"
            stroke="#0f172a"
            strokeWidth="3"
          />
          {/* Ear pods */}
          <rect x="24" y="34" width="7" height="15" rx="3.5" fill={bodyPrimary} stroke="#0f172a" strokeWidth="2" />
          <rect x="89" y="34" width="7" height="15" rx="3.5" fill={bodyPrimary} stroke="#0f172a" strokeWidth="2" />

          {/* Face Visor */}
          <rect x="37" y="27" width="46" height="28" rx="13" fill="#0f172a" />

          {/* Expressive Eyes & Smile */}
          <g transform={`translate(${gazeX}, ${gazeY})`}>
            <circle cx="49" cy="39" r="5" fill="#38bdf8" />
            <circle cx="50.5" cy="37.5" r="1.8" fill="#ffffff" />
            <circle cx="71" cy="39" r="5" fill="#38bdf8" />
            <circle cx="72.5" cy="37.5" r="1.8" fill="#ffffff" />
            <path
              d="M53 47 Q60 52 67 47"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* ===== GLASSES ACCESSORIES ===== */}
          {equipped.glasses === 'glasses_sun' && (
            <g transform={`translate(${gazeX * 0.5}, ${gazeY * 0.5})`}>
              <rect x="39" y="33" width="18" height="12" rx="4" fill="#0284c7" stroke="#f8fafc" strokeWidth="2" />
              <rect x="63" y="33" width="18" height="12" rx="4" fill="#0284c7" stroke="#f8fafc" strokeWidth="2" />
              <line x1="57" y1="38" x2="63" y2="38" stroke="#f8fafc" strokeWidth="2.5" />
              <line x1="42" y1="36" x2="47" y2="36" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="66" y1="36" x2="71" y2="36" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          )}
          {equipped.glasses === 'glasses_cyber' && (
            <g transform={`translate(${gazeX * 0.5}, ${gazeY * 0.5})`}>
              <path
                d="M37 35 L83 35 L79 45 L63 45 L60 41 L57 45 L41 45 Z"
                fill="rgba(6, 182, 212, 0.55)"
                stroke="#22d3ee"
                strokeWidth="2.2"
              />
            </g>
          )}
          {equipped.glasses === 'glasses_starlight' && (
            <g transform={`translate(${gazeX * 0.5}, ${gazeY * 0.5})`}>
              <polygon
                points="48,30 51,36 58,36 52.5,40 54.5,46 48,42.5 41.5,46 43.5,40 38,36 45,36"
                fill="#fbbf24"
                stroke="#fffbeb"
                strokeWidth="1.8"
              />
              <polygon
                points="72,30 75,36 82,36 76.5,40 78.5,46 72,42.5 65.5,46 67.5,40 62,36 69,36"
                fill="#fbbf24"
                stroke="#fffbeb"
                strokeWidth="1.8"
              />
              <line x1="56" y1="38" x2="64" y2="38" stroke="#fef08a" strokeWidth="2.5" />
            </g>
          )}
          {equipped.glasses === 'glasses_canyon_goggles' && (
            <g transform={`translate(${gazeX * 0.5}, ${gazeY * 0.5})`}>
              <circle cx="48" cy="39" r="9.5" fill="rgba(249, 115, 22, 0.5)" stroke="#fed7aa" strokeWidth="2.5" />
              <circle cx="72" cy="39" r="9.5" fill="rgba(249, 115, 22, 0.5)" stroke="#fed7aa" strokeWidth="2.5" />
              <line x1="57.5" y1="39" x2="62.5" y2="39" stroke="#fed7aa" strokeWidth="2.5" />
            </g>
          )}

          {/* ===== HAT ACCESSORIES ===== */}
          {equipped.hat === 'hat_explorer_cap' && (
            <g>
              <path
                d="M32 24 C32 10, 88 10, 88 24 Z"
                fill="#f97316"
                stroke="#9a3412"
                strokeWidth="2.5"
              />
              <path
                d="M52 22 L96 22 C96 27, 84 28, 52 26 Z"
                fill="#ea580c"
                stroke="#9a3412"
                strokeWidth="2"
              />
              <circle cx="60" cy="17" r="3.5" fill="#fef08a" />
            </g>
          )}
          {equipped.hat === 'hat_bunny_ears' && (
            <g>
              <ellipse cx="45" cy="10" rx="6" ry="15" transform="rotate(-10 45 10)" fill="#f472b6" stroke="#9d174d" strokeWidth="2.5" />
              <ellipse cx="45" cy="10" rx="2.8" ry="9" transform="rotate(-10 45 10)" fill="#fbcfe8" />
              <ellipse cx="75" cy="10" rx="6" ry="15" transform="rotate(10 75 10)" fill="#f472b6" stroke="#9d174d" strokeWidth="2.5" />
              <ellipse cx="75" cy="10" rx="2.8" ry="9" transform="rotate(10 75 10)" fill="#fbcfe8" />
            </g>
          )}
          {equipped.hat === 'hat_knight_helm' && (
            <g>
              <path
                d="M29 28 C29 8, 91 8, 91 28 L87 24 L60 28 L33 24 Z"
                fill="#6366f1"
                stroke="#312e81"
                strokeWidth="2.5"
              />
              <path
                d="M54 12 C56 2, 66 2, 68 12 Z"
                fill="#f43f5e"
                stroke="#881337"
                strokeWidth="2"
              />
            </g>
          )}
          {equipped.hat === 'hat_master_crown' && (
            <g>
              <polygon
                points="38,22 42,6 52,15 60,3 68,15 78,6 82,22"
                fill="#fbbf24"
                stroke="#92400e"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="60" cy="14" r="3" fill="#ec4899" />
              <circle cx="46" cy="16" r="2.2" fill="#38bdf8" />
              <circle cx="74" cy="16" r="2.2" fill="#38bdf8" />
            </g>
          )}
          {equipped.hat === 'hat_sun_crown' && (
            <g>
              <path
                d="M34 24 C38 11, 82 11, 86 24 Z"
                fill="#fb923c"
                stroke="#9a3412"
                strokeWidth="2.3"
              />
              <polygon points="60,2 64,12 56,12" fill="#fde047" stroke="#9a3412" strokeWidth="1.5" />
              <polygon points="44,6 50,14 42,16" fill="#fde047" stroke="#9a3412" strokeWidth="1.5" />
              <polygon points="76,6 70,14 78,16" fill="#fde047" stroke="#9a3412" strokeWidth="1.5" />
              <circle cx="60" cy="18" r="4" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
            </g>
          )}
          {equipped.hat === 'hat_glacier_tiara' && (
            <g>
              <polygon
                points="36,24 42,8 52,16 60,1 68,16 78,8 84,24"
                fill="#67e8f9"
                stroke="#0e7490"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <polygon points="60,6 65,14 60,21 55,14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
              <circle cx="45" cy="16" r="2.2" fill="#ffffff" />
              <circle cx="75" cy="16" r="2.2" fill="#ffffff" />
            </g>
          )}
          {equipped.hat === 'hat_jungle_explorer' && (
            <g>
              <path
                d="M30 24 C32 10, 88 10, 90 24 Z"
                fill="#a3e635"
                stroke="#3f6212"
                strokeWidth="2.4"
              />
              <ellipse cx="60" cy="24" rx="34" ry="4.5" fill="#84cc16" stroke="#3f6212" strokeWidth="2.2" />
              <path d="M52 14 C46 4, 60 2, 64 11" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
              <circle cx="60" cy="17" r="3" fill="#fef08a" stroke="#65a30d" strokeWidth="1.5" />
            </g>
          )}
          {equipped.hat === 'hat_algorithm_grand' && (
            <g>
              <polygon
                points="34,24 40,6 50,15 60,0 70,15 80,6 86,24"
                fill="#e11d48"
                stroke="#881337"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <polygon points="60,5 65,13 60,21 55,13" fill="#fde047" stroke="#9f1239" strokeWidth="1.5" />
              <circle cx="43" cy="16" r="2.5" fill="#38bdf8" />
              <circle cx="77" cy="16" r="2.5" fill="#38bdf8" />
            </g>
          )}

          {/* ===== HAND / TOOL ACCESSORIES ===== */}
          {equipped.tool === 'tool_compass' && (
            <g transform="translate(88, 66)">
              <circle cx="10" cy="10" r="10" fill="#fde047" stroke="#a16207" strokeWidth="2.5" />
              <circle cx="10" cy="10" r="6.5" fill="#fffbeb" />
              <polygon points="10,4 12.5,10 10,16 7.5,10" fill="#ef4444" />
            </g>
          )}
          {equipped.tool === 'tool_loop_wand' && (
            <g transform="translate(88, 42)">
              <line x1="6" y1="36" x2="16" y2="10" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
              <polygon
                points="17,2 19,7 24,7 20,10 21.5,15 17,12 12.5,15 14,10 10,7 15,7"
                fill="#fde047"
                stroke="#9333ea"
                strokeWidth="1.5"
              />
            </g>
          )}
          {equipped.tool === 'tool_prism_shield' && (
            <g transform="translate(82, 56)">
              <path
                d="M12 2 L24 7 L22 20 C20 26, 12 30, 12 30 C12 30, 4 26, 2 20 L0 7 Z"
                fill="#2dd4bf"
                stroke="#0f766e"
                strokeWidth="2.5"
              />
              <polygon points="12,7 18,14 12,23 6,14" fill="#ccfbf1" />
            </g>
          )}
          {equipped.tool === 'tool_daily_orb' && (
            <g transform="translate(87, 38)">
              <line x1="7" y1="40" x2="14" y2="16" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />
              <circle cx="15" cy="11" r="9" fill="#fef08a" stroke="#d97706" strokeWidth="2.5" />
              <circle cx="15" cy="11" r="4.5" fill="#fb923c" />
            </g>
          )}
          {equipped.tool === 'tool_clockwork_key' && (
            <g transform="translate(88, 44)">
              <line x1="8" y1="34" x2="16" y2="14" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
              <circle cx="17" cy="10" r="8" fill="#fde047" stroke="#92400e" strokeWidth="2.4" />
              <circle cx="17" cy="10" r="3" fill="#92400e" />
            </g>
          )}
        </g>
      </svg>

      {/* Clear Directional Facing Indicator for Puzzle Grid */}
      {showDirectionBadge && (
        <div
          className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-400 border-2 border-slate-900 flex items-center justify-center shadow-sm"
          title="כיוון המבט של קודי"
        >
          <svg
            viewBox="0 0 20 20"
            className="w-3.5 h-3.5 text-slate-900"
            style={{ transform: `rotate(${DIR_ROTATIONS[dir]}deg)` }}
          >
            <path
              d="M4 10 L14 10 M10 5 L15 10 L10 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
