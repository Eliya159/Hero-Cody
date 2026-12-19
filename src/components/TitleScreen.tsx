import React, { useEffect } from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  Bug,
  Calendar,
  Film,
  Flame,
  Hammer,
  Play,
  Shirt,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { getProfileColorTheme } from '../game/profiles';
import {
  AudioMixerSettings,
  EquippedAccessories,
  EvolutionStage,
  PetId,
  ProfileAvatarColor,
} from '../game/types';
import { AudioMixerPopover } from './AudioMixerPopover';
import { CompanionPetSprite } from './CompanionPetSprite';
import { HeroAvatar } from './HeroAvatar';

interface TitleScreenProps {
  evolution: EvolutionStage;
  equipped: EquippedAccessories;
  equippedPet: PetId | null;
  totalStars: number;
  highestUnlockedLevel: number;
  dailyStreak: number;
  dailyCompletedToday: boolean;
  achievementCount: number;
  totalAchievements: number;
  fixedBugsCount: number;
  totalBugsCount: number;
  activeProfileName: string;
  activeProfileColor: ProfileAvatarColor;
  profileCount: number;
  mixer: AudioMixerSettings;
  mixerOpen: boolean;
  narrationSupported: boolean;
  autoNarrate: boolean;
  modalOpen?: boolean;
  onStart: () => void;
  onOpenWardrobe: () => void;
  onOpenGuide: () => void;
  onOpenIntroVideo: () => void;
  onOpenProfiles: () => void;
  onOpenCodeBook: () => void;
  onOpenBugHunt: () => void;
  onOpenCertificates: () => void;
  onOpenDaily: () => void;
  onOpenAchievements: () => void;
  onOpenCreator: () => void;
  onToggleMixer: () => void;
  onCloseMixer: () => void;
  onChangeMixer: (next: AudioMixerSettings) => void;
  onToggleAutoNarrate: () => void;
  onTestSfx: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  evolution,
  equipped,
  equippedPet,
  totalStars,
  highestUnlockedLevel,
  dailyStreak,
  dailyCompletedToday,
  achievementCount,
  totalAchievements,
  fixedBugsCount,
  totalBugsCount,
  activeProfileName,
  activeProfileColor,
  profileCount,
  mixer,
  mixerOpen,
  narrationSupported,
  autoNarrate,
  modalOpen = false,
  onStart,
  onOpenWardrobe,
  onOpenGuide,
  onOpenIntroVideo,
  onOpenProfiles,
  onOpenCodeBook,
  onOpenBugHunt,
  onOpenCertificates,
  onOpenDaily,
  onOpenAchievements,
  onOpenCreator,
  onToggleMixer,
  onCloseMixer,
  onChangeMixer,
  onToggleAutoNarrate,
  onTestSfx,
}) => {
  const profileTheme = getProfileColorTheme(activeProfileColor);
  useEffect(() => {
    if (modalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStart, modalOpen]);

  return (
    <div className="relative w-full h-full min-h-screen overflow-hidden flex flex-col justify-between bg-sky-200 animate-screen-enter">
      {/* Illustrated Key-Art Backdrop */}
      <img
        src="./src/assets/images/title_world_bg_1797580365797.jpg"
        alt="עולם ההרפתקאות של קודי הגיבור"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Soft top-sky readability gradient without muddying the illustration */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(240,249,255,0.68) 0%, rgba(240,249,255,0.18) 48%, rgba(15,23,42,0.45) 100%)',
        }}
      />

      {/* Top Utility Strip */}
      <div className="relative z-40 flex items-center justify-between px-4 pt-4 sm:px-8 sm:pt-5 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            data-testid="title-profiles-btn"
            onClick={onOpenProfiles}
            title="החלפת שחקן / ניהול פרופילים במכשיר"
            className="h-12 px-3 rounded-2xl bg-white/95 hover:bg-white text-slate-800 border border-white shadow-md flex items-center gap-2 cursor-pointer transition-transform active:scale-95 min-w-0"
          >
            <span
              className={`w-7 h-7 rounded-xl ${profileTheme.bgClass} text-white font-display font-bold text-sm flex items-center justify-center shrink-0`}
            >
              {activeProfileName.trim().charAt(0) || 'ק'}
            </span>
            <span className="font-bold text-xs sm:text-sm text-slate-900 truncate max-w-[90px] sm:max-w-[130px]">
              {activeProfileName}
            </span>
            {profileCount > 1 && (
              <Users className="w-4 h-4 text-sky-600 shrink-0 hidden sm:block" />
            )}
          </button>

          <div className="hidden md:flex items-center gap-2.5 text-slate-800 bg-white/85 px-3.5 py-2 rounded-2xl shadow-sm border border-white whitespace-nowrap">
            <span className="font-display font-bold text-base text-amber-600 tabular-nums">
              ★ {totalStars}
            </span>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <span className="text-xs sm:text-sm font-semibold text-slate-700">
              דרגה {evolution.stage}: {evolution.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenDaily}
            className={`h-12 px-3.5 rounded-2xl border shadow-md font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95 whitespace-nowrap ${
              dailyCompletedToday
                ? 'bg-emerald-50 hover:bg-white text-emerald-800 border-emerald-200'
                : 'bg-amber-50 hover:bg-white text-amber-900 border-amber-200'
            }`}
          >
            {dailyStreak > 0 ? (
              <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
            ) : (
              <Calendar className="w-5 h-5 text-amber-600" />
            )}
            <span>אתגר יומי</span>
            {dailyStreak > 0 && (
              <span className="font-display tabular-nums text-orange-700">({dailyStreak})</span>
            )}
          </button>

          <AudioMixerPopover
            open={mixerOpen}
            onToggleOpen={onToggleMixer}
            onClose={onCloseMixer}
            mixer={mixer}
            activeTrackId="title"
            narrationSupported={narrationSupported}
            autoNarrate={autoNarrate}
            onChangeMixer={onChangeMixer}
            onToggleAutoNarrate={onToggleAutoNarrate}
            onTestSfx={onTestSfx}
            buttonVariant="title"
          />
        </div>
      </div>

      {/* Center Stage: Title Lockup over Calm Sky + Live Customizable Hero & Companion */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-3 gap-4 max-w-4xl mx-auto w-full">
        {/* Bespoke Inline SVG Title Emblem */}
        <div className="w-full max-w-lg flex flex-col items-center text-center">
          <svg
            viewBox="0 0 520 150"
            className="w-full max-w-[430px] h-auto drop-shadow-[0_6px_18px_rgba(15,23,42,0.18)]"
            role="img"
            aria-label="קודי הגיבור"
          >
            <defs>
              <linearGradient id="titleRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="50%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <rect
              x="28"
              y="18"
              width="464"
              height="92"
              rx="30"
              fill="url(#titleRibbon)"
              stroke="#ffffff"
              strokeWidth="6"
            />
            <rect
              x="38"
              y="26"
              width="444"
              height="76"
              rx="23"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2.5"
            />
            <polygon
              points="72,48 76,58 86,59 78,66 80,76 72,71 64,76 66,66 58,59 68,58"
              fill="#fde047"
            />
            <polygon
              points="448,48 452,58 462,59 454,66 456,76 448,71 440,76 442,66 434,59 444,58"
              fill="#fde047"
            />
            <text
              x="260"
              y="80"
              textAnchor="middle"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="5"
              paintOrder="stroke fill"
              fontFamily="Fredoka, Rubik, sans-serif"
              fontSize="52"
              fontWeight="700"
            >
              קודי הגיבור
            </text>
            <rect
              x="120"
              y="98"
              width="280"
              height="36"
              rx="18"
              fill="#fef08a"
              stroke="#0f172a"
              strokeWidth="3"
            />
            <text
              x="260"
              y="122"
              textAnchor="middle"
              fill="#0f172a"
              fontFamily="Rubik, sans-serif"
              fontSize="19"
              fontWeight="700"
            >
              הרפתקת תכנות ולוגיקה לילדים
            </text>
          </svg>
        </div>

        {/* Hero Centerpiece & Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-8">
          {/* Interactive Hero + Pet Preview */}
          <button
            type="button"
            onClick={onOpenWardrobe}
            aria-label="פתח את חדר ההלבשה של הגיבור"
            className="group relative bg-white/90 hover:bg-white rounded-3xl p-4 sm:p-5 border-4 border-white shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center"
          >
            <div className="flex items-end justify-center gap-1">
              <HeroAvatar
                stage={evolution.stage}
                equipped={equipped}
                dir={1}
                size={112}
                isCelebrating={true}
              />
              {equippedPet && (
                <CompanionPetSprite petId={equippedPet} size={52} isCelebrating={true} />
              )}
            </div>
            <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Shirt className="w-4 h-4 text-sky-600" />
              התאימו את קודי
            </span>
          </button>

          {/* Action Hub */}
          <div className="flex flex-col items-stretch gap-2.5 w-full max-w-[330px]">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="h-15 px-7 rounded-3xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-2xl shadow-[0_6px_0_#047857] hover:shadow-[0_4px_0_#047857] active:translate-y-1 active:shadow-none border-2 border-emerald-200 flex items-center justify-center gap-3 transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="w-7 h-7 fill-current" />
              {highestUnlockedLevel > 1 ? `המשך לשלב ${highestUnlockedLevel}` : 'שחקו עכשיו'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenWardrobe}
                className="h-12 px-3 rounded-2xl bg-white/95 hover:bg-white text-slate-800 font-bold text-xs sm:text-sm shadow-md border-2 border-sky-200 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                ציוד וחיות
              </button>

              <button
                type="button"
                onClick={onOpenGuide}
                className="h-12 px-3 rounded-2xl bg-sky-50/95 hover:bg-white text-sky-900 font-bold text-xs sm:text-sm shadow-md border-2 border-sky-300 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-sky-600 shrink-0" />
                הוראות משחק
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenCreator}
                className="h-12 px-3 rounded-2xl bg-teal-50/95 hover:bg-white text-teal-900 font-bold text-xs sm:text-sm shadow-md border-2 border-teal-300 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Hammer className="w-4 h-4 text-teal-600 shrink-0" />
                יוצר שלבים
              </button>

              <button
                type="button"
                onClick={onOpenAchievements}
                className="h-12 px-3 rounded-2xl bg-violet-50/95 hover:bg-white text-violet-900 font-bold text-xs sm:text-sm shadow-md border-2 border-violet-300 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                <span>הישגים</span>
                <span className="tabular-nums text-violet-700" dir="ltr">
                  {achievementCount}/{totalAchievements}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="title-bughunt-btn"
                onClick={onOpenBugHunt}
                className="h-12 px-3 rounded-2xl bg-rose-50/95 hover:bg-white text-rose-900 font-bold text-xs sm:text-sm shadow-md border-2 border-rose-300 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Bug className="w-4 h-4 text-rose-600 shrink-0" />
                <span>מצא את הבאג</span>
                <span className="tabular-nums text-rose-700" dir="ltr">
                  {fixedBugsCount}/{totalBugsCount}
                </span>
              </button>

              <button
                type="button"
                data-testid="title-certificates-btn"
                onClick={onOpenCertificates}
                className="h-12 px-3 rounded-2xl bg-amber-50/95 hover:bg-white text-amber-950 font-bold text-xs sm:text-sm shadow-md border-2 border-amber-300 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Award className="w-4 h-4 text-amber-600 shrink-0" />
                תעודות אלוף
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="title-codebook-btn"
                onClick={onOpenCodeBook}
                className="h-12 px-3 rounded-2xl bg-indigo-50/95 hover:bg-white text-indigo-950 font-bold text-xs sm:text-sm shadow-md border-2 border-indigo-300 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <BookMarked className="w-4 h-4 text-indigo-600 shrink-0" />
                ספר הקוד המאויר
              </button>

              <button
                type="button"
                data-testid="title-intro-video-btn"
                onClick={onOpenIntroVideo}
                className="h-12 px-3 rounded-2xl bg-cyan-50/95 hover:bg-white text-cyan-950 font-bold text-xs sm:text-sm shadow-md border-2 border-cyan-300 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Film className="w-4 h-4 text-cyan-600 shrink-0" />
                סרטון הדרכה
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Single Flat Borderless Control Hint Line */}
      <footer className="relative z-10 pb-3.5 px-4 text-center">
        <p className="text-sm sm:text-base font-semibold text-white drop-shadow-[0_2px_4px_rgba(15,23,42,0.85)]">
          הקישו על פקודות לבניית מסלול · הפעילו את הקוד · אספו קריסטלים ומדליות גיבור
        </p>
      </footer>
    </div>
  );
};
