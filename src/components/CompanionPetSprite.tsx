import React from 'react';
import { PetId } from '../game/types';

interface CompanionPetSpriteProps {
  petId: PetId;
  size?: number;
  isCelebrating?: boolean;
  className?: string;
}

export const CompanionPetSprite: React.FC<CompanionPetSpriteProps> = ({
  petId,
  size = 44,
  isCelebrating = false,
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center select-none pointer-events-none ${
        isCelebrating ? 'animate-float-slow' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      data-testid={`pet-sprite-${petId}`}
    >
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full overflow-visible drop-shadow-md"
        aria-hidden="true"
      >
        {/* Ground shadow */}
        <ellipse cx="40" cy="72" rx="20" ry="5" fill="rgba(15, 23, 42, 0.2)" />

        {petId === 'pet_owl' && (
          <g>
            {/* Wings */}
            <ellipse cx="18" cy="46" rx="8" ry="14" transform="rotate(14 18 46)" fill="#0284c7" stroke="#0f172a" strokeWidth="2.5" />
            <ellipse cx="62" cy="46" rx="8" ry="14" transform="rotate(-14 62 46)" fill="#0284c7" stroke="#0f172a" strokeWidth="2.5" />
            {/* Ear tufts */}
            <polygon points="22,22 28,10 34,20" fill="#0ea5e9" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="58,22 52,10 46,20" fill="#0ea5e9" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Body */}
            <rect x="20" y="18" width="40" height="48" rx="20" fill="#38bdf8" stroke="#0f172a" strokeWidth="3" />
            {/* Belly */}
            <ellipse cx="40" cy="52" rx="13" ry="12" fill="#e0f2fe" />
            {/* Owl Goggles / Eyes */}
            <circle cx="31" cy="34" r="9" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="49" cy="34" r="9" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="32" cy="34" r="4" fill="#0f172a" />
            <circle cx="33.5" cy="32.5" r="1.5" fill="#ffffff" />
            <circle cx="48" cy="34" r="4" fill="#0f172a" />
            <circle cx="49.5" cy="32.5" r="1.5" fill="#ffffff" />
            {/* Beak */}
            <polygon points="36,39 44,39 40,46" fill="#fbbf24" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
            {/* Feet */}
            <path d="M31 66 L28 71 M31 66 L34 71" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <path d="M49 66 L46 71 M49 66 L52 71" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {petId === 'pet_fox' && (
          <g>
            {/* Fluffy Tail */}
            <path
              d="M52 56 C68 52, 74 36, 66 28 C58 32, 54 42, 48 52 Z"
              fill="#f97316"
              stroke="#0f172a"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M64 31 C68 35, 67 42, 61 44 C60 39, 61 34, 64 31 Z" fill="#fff7ed" />
            {/* Ears */}
            <polygon points="20,28 24,8 36,22" fill="#ea580c" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="24,25 26,13 33,22" fill="#fed7aa" />
            <polygon points="60,28 56,8 44,22" fill="#ea580c" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="56,25 54,13 47,22" fill="#fed7aa" />
            {/* Body */}
            <ellipse cx="40" cy="54" rx="16" ry="14" fill="#f97316" stroke="#0f172a" strokeWidth="2.8" />
            <ellipse cx="40" cy="56" rx="9" ry="10" fill="#fff7ed" />
            {/* Head */}
            <ellipse cx="40" cy="34" rx="20" ry="16" fill="#f97316" stroke="#0f172a" strokeWidth="2.8" />
            {/* White Cheeks */}
            <path d="M22 36 Q32 34 40 46 Q25 48 22 36 Z" fill="#fff7ed" />
            <path d="M58 36 Q48 34 40 46 Q55 48 58 36 Z" fill="#fff7ed" />
            {/* Eyes */}
            <circle cx="31" cy="32" r="3.5" fill="#0f172a" />
            <circle cx="32" cy="30.8" r="1.2" fill="#ffffff" />
            <circle cx="49" cy="32" r="3.5" fill="#0f172a" />
            <circle cx="50" cy="30.8" r="1.2" fill="#ffffff" />
            {/* Nose */}
            <circle cx="40" cy="40" r="3" fill="#0f172a" />
          </g>
        )}

        {petId === 'pet_dragon' && (
          <g>
            {/* Dragon Wings */}
            <path
              d="M22 44 C6 32, 6 20, 18 24 C20 30, 24 34, 26 40 Z"
              fill="#ec4899"
              stroke="#0f172a"
              strokeWidth="2.3"
            />
            <path
              d="M58 44 C74 32, 74 20, 62 24 C60 30, 56 34, 54 40 Z"
              fill="#ec4899"
              stroke="#0f172a"
              strokeWidth="2.3"
            />
            {/* Tail */}
            <path d="M52 58 Q68 62 72 50" fill="none" stroke="#9333ea" strokeWidth="6" strokeLinecap="round" />
            <polygon points="72,46 77,50 71,54" fill="#fde047" stroke="#0f172a" strokeWidth="1.5" />
            {/* Horns */}
            <polygon points="26,20 22,8 32,16" fill="#fde047" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="54,20 58,8 48,16" fill="#fde047" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
            {/* Body */}
            <rect x="23" y="42" width="34" height="26" rx="13" fill="#a855f7" stroke="#0f172a" strokeWidth="2.8" />
            <ellipse cx="40" cy="56" rx="10" ry="9" fill="#fef08a" />
            {/* Head */}
            <rect x="20" y="16" width="40" height="32" rx="16" fill="#a855f7" stroke="#0f172a" strokeWidth="2.8" />
            {/* Eyes */}
            <circle cx="31" cy="30" r="4.5" fill="#fde047" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="31.5" cy="30" r="2" fill="#0f172a" />
            <circle cx="49" cy="30" r="4.5" fill="#fde047" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="49.5" cy="30" r="2" fill="#0f172a" />
            {/* Happy Snout */}
            <path d="M34 39 Q40 44 46 39" fill="none" stroke="#0f172a" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
};
