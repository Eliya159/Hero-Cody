import React from 'react';
import {
  Award,
  Bug,
  Calendar,
  Compass,
  Crown,
  Flame,
  Hammer,
  Lock,
  Puzzle,
  Repeat,
  Rocket,
  Settings,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Trophy,
  Waves,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { AchievementDef } from '../game/types';

interface AchievementsModalProps {
  unlockedAchievements: Record<string, string>;
  onClose: () => void;
}

const renderIcon = (icon: AchievementDef['icon'], unlocked: boolean) => {
  const cls = `w-6 h-6 ${unlocked ? 'text-white' : 'text-slate-400'}`;
  switch (icon) {
    case 'star':
      return <Star className={cls} />;
    case 'trophy':
      return <Trophy className={cls} />;
    case 'loop':
      return <Repeat className={cls} />;
    case 'calendar':
      return <Calendar className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'hammer':
      return <Hammer className={cls} />;
    case 'puzzle':
      return <Puzzle className={cls} />;
    case 'snowflake':
      return <Snowflake className={cls} />;
    case 'compass':
      return <Compass className={cls} />;
    case 'sun':
      return <Sun className={cls} />;
    case 'waves':
      return <Waves className={cls} />;
    case 'cog':
      return <Settings className={cls} />;
    case 'rocket':
      return <Rocket className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'bug':
      return <Bug className={cls} />;
    case 'sparkles':
    default:
      return <Sparkles className={cls} />;
  }
};

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  unlockedAchievements,
  onClose,
}) => {
  const unlockedCount = ACHIEVEMENTS.filter((a) => Boolean(unlockedAchievements[a.id])).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="לוח הישגים ומדליות גיבור"
    >
      <div className="w-full max-w-3xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border-4 border-violet-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-violet-50 border-b border-violet-100">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-500" />
            <div>
              <h2 className="font-display font-bold text-2xl text-slate-900">
                לוח הישגים ומדליות גיבור
              </h2>
              <div className="text-xs font-bold text-violet-700 tabular-nums">
                נפתחו {unlockedCount} מתוך {ACHIEVEMENTS.length} מדליות
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="סגור לוח הישגים"
            className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Medals Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
          {ACHIEVEMENTS.map((ach) => {
            const dateEarned = unlockedAchievements[ach.id];
            const unlocked = Boolean(dateEarned);
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border-2 p-4 flex items-center gap-3.5 transition-all ${
                  unlocked
                    ? 'bg-white border-amber-300 shadow-sm'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
                  style={{
                    backgroundColor: unlocked ? ach.color : '#e2e8f0',
                  }}
                >
                  {unlocked ? renderIcon(ach.icon, true) : <Lock className="w-5 h-5 text-slate-500" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-lg text-slate-900 leading-snug">
                    {ach.title}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-snug">
                    {ach.description}
                  </div>
                  {unlocked && (
                    <div className="text-[11px] font-bold text-emerald-700 mt-1" dir="ltr">
                      הושג בתאריך {dateEarned}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
