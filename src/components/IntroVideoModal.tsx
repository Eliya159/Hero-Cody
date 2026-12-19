import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Award,
  Bug,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  formatTutorialTime,
  getIntroSceneAtTime,
  INTRO_SCENES,
  TOTAL_INTRO_DURATION_MS,
} from '../game/introTutorial';
import { CompanionPetSprite } from './CompanionPetSprite';
import { HeroAvatar } from './HeroAvatar';

interface IntroVideoModalProps {
  isFirstTime?: boolean;
  musicMuted: boolean;
  onToggleMusicMute: () => void;
  onFinish: () => void;
}

const DEMO_EQUIPPED = {
  hat: 'hat_explorer_cap',
  cape: 'cape_leaf_pack',
  glasses: null,
  tool: null,
};

const REWARD_EQUIPPED = {
  hat: 'hat_master_crown',
  cape: 'cape_star_cloak',
  glasses: 'glasses_sun',
  tool: 'tool_compass',
};

export const IntroVideoModal: React.FC<IntroVideoModalProps> = ({
  isFirstTime = false,
  musicMuted,
  onToggleMusicMute,
  onFinish,
}) => {
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const lastTickRef = useRef<number | null>(null);

  const isFinished = elapsedMs >= TOTAL_INTRO_DURATION_MS;

  useEffect(() => {
    if (!isPlaying || isFinished) {
      lastTickRef.current = null;
      return;
    }

    let rafId = 0;
    const step = (now: number) => {
      if (lastTickRef.current !== null) {
        const dt = Math.min(120, now - lastTickRef.current);
        setElapsedMs((prev) => {
          const next = prev + dt;
          if (next >= TOTAL_INTRO_DURATION_MS) {
            setIsPlaying(false);
            return TOTAL_INTRO_DURATION_MS;
          }
          return next;
        });
      }
      lastTickRef.current = now;
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastTickRef.current = null;
    };
  }, [isPlaying, isFinished]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onFinish();
      } else if (e.key === ' ') {
        e.preventDefault();
        if (elapsedMs >= TOTAL_INTRO_DURATION_MS) {
          setElapsedMs(0);
          setIsPlaying(true);
        } else {
          setIsPlaying((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [elapsedMs, onFinish]);

  const { scene, sceneIndex, sceneProgress, subtitleText } = getIntroSceneAtTime(elapsedMs);
  const totalPct = Math.min(100, (elapsedMs / TOTAL_INTRO_DURATION_MS) * 100);

  const handleTogglePlay = () => {
    if (isFinished) {
      setElapsedMs(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleRestart = () => {
    setElapsedMs(0);
    setIsPlaying(true);
  };

  const handleJumpToChapter = (startMs: number) => {
    setElapsedMs(startMs);
    setIsPlaying(true);
  };

  // Scene 3 motion choreography (run -> jump over hurdle -> collect gem -> portal win)
  const s3KodiTile =
    scene.id !== 'run_collect'
      ? 0
      : sceneProgress < 0.2
      ? 0
      : sceneProgress < 0.42
      ? ((sceneProgress - 0.2) / 0.22) * 1
      : sceneProgress < 0.68
      ? 1 + ((sceneProgress - 0.42) / 0.26) * 2
      : sceneProgress < 0.85
      ? 3 + ((sceneProgress - 0.68) / 0.17) * 1
      : 4;
  const s3IsJumping = scene.id === 'run_collect' && sceneProgress >= 0.42 && sceneProgress < 0.68;
  const s3GemCollected = scene.id === 'run_collect' && sceneProgress >= 0.64;
  const s3Won = scene.id === 'run_collect' && sceneProgress >= 0.84;

  // Scene 2 animated block stacking steps
  const s2BlocksAdded =
    scene.id !== 'build_blocks'
      ? 0
      : sceneProgress < 0.24
      ? 1
      : sceneProgress < 0.56
      ? 2
      : 3;

  return (
    <div
      dir="rtl"
      data-testid="intro-video-modal"
      className="fixed inset-0 z-[80] bg-slate-950/75 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="סרטון הדרכה לקודי הגיבור"
    >
      <div className="w-full max-w-4xl max-h-[94vh] bg-white rounded-3xl shadow-2xl border-4 border-sky-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-sky-50 border-b border-sky-100 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Film className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 truncate">
                {isFirstTime ? 'ברוכים הבאים לקודי הגיבור!' : 'סרטון הדרכה — איך משחקים?'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 truncate">
                פרק {scene.chapterNumber} מתוך {INTRO_SCENES.length} · {scene.titleHe}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="intro-skip-btn"
              onClick={onFinish}
              className="h-11 px-4 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-sm cursor-pointer transition-colors whitespace-nowrap"
            >
              דלג
            </button>
            <button
              type="button"
              onClick={onFinish}
              aria-label="סגור סרטון הדרכה"
              className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Animated 16:9 Stage with Subtitles */}
        <div className="relative w-full aspect-[16/9] max-h-[54vh] bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-100 overflow-hidden select-none">
          {/* Illustrated Backdrop */}
          <img
            src="./src/assets/images/title_world_bg_1797580365797.jpg"
            alt="רקע סרטון ההדרכה"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.45) 0%, rgba(15,23,42,0.28) 100%)',
            }}
          />

          {/* SCENE 1: Meet Kodi & Goal */}
          {scene.id === 'meet_kodi' && (
            <div
              key="scene-1"
              className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 pb-16 gap-5 animate-screen-enter"
            >
              <div className="bg-white/95 rounded-3xl px-5 py-3 shadow-xl border-2 border-sky-200 flex items-center gap-4">
                <div className="animate-float-slow">
                  <HeroAvatar
                    stage={1}
                    equipped={DEMO_EQUIPPED}
                    dir={1}
                    size={76}
                    isCelebrating={true}
                  />
                </div>
                <div className="text-right">
                  <div className="font-display font-bold text-xl sm:text-2xl text-slate-900">
                    היי! אני קודי הגיבור
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-sky-700">
                    תנו לי פקודות קוד ואצא להרפתקה!
                  </div>
                </div>
              </div>

              {/* Preview Path */}
              <div
                dir="ltr"
                className="flex items-center gap-2 bg-slate-900/35 p-2.5 rounded-2xl border-2 border-white/75 shadow-xl"
              >
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 flex items-center justify-center relative ${
                      idx === 3
                        ? 'bg-amber-100 border-amber-400'
                        : 'bg-emerald-50 border-emerald-300'
                    }`}
                  >
                    {idx === 0 && (
                      <HeroAvatar
                        stage={1}
                        equipped={DEMO_EQUIPPED}
                        dir={1}
                        size={46}
                        showDirectionBadge={true}
                      />
                    )}
                    {idx === 2 && (
                      <svg
                        viewBox="0 0 32 32"
                        className="w-7 h-7 animate-gem-bob drop-shadow"
                        aria-hidden="true"
                      >
                        <polygon
                          points="16,3 27,12 16,29 5,12"
                          fill="#22d3ee"
                          stroke="#0e7490"
                          strokeWidth="2.5"
                        />
                      </svg>
                    )}
                    {idx === 3 && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 via-cyan-400 to-amber-300 p-1 animate-portal-spin flex items-center justify-center">
                        <div className="w-4 h-4 rounded-full bg-white/90" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SCENE 2: Snap Coding Blocks */}
          {scene.id === 'build_blocks' && (
            <div
              key="scene-2"
              className="relative z-10 w-full h-full flex items-center justify-center px-4 sm:px-8 pb-16 animate-screen-enter"
            >
              <div className="w-full max-w-2xl grid grid-cols-2 gap-4 bg-white/95 rounded-3xl p-4 sm:p-5 shadow-2xl border-2 border-sky-200">
                {/* Palette side */}
                <div className="space-y-2.5">
                  <div className="text-xs sm:text-sm font-display font-bold text-slate-600">
                    1. בוחרים פקודות:
                  </div>
                  <div
                    className={`rounded-2xl bg-sky-500 text-white px-3.5 py-2.5 font-bold text-sm flex items-center gap-2 border-b-4 border-sky-700 transition-transform ${
                      s2BlocksAdded === 1 || s2BlocksAdded === 3 ? 'scale-105 ring-4 ring-amber-300' : ''
                    }`}
                  >
                    <ArrowUp className="w-4 h-4" />
                    זוז קדימה
                  </div>
                  <div
                    className={`rounded-2xl bg-amber-500 text-white px-3.5 py-2.5 font-bold text-sm flex items-center gap-2 border-b-4 border-amber-700 transition-transform ${
                      s2BlocksAdded === 2 ? 'scale-105 ring-4 ring-amber-300' : ''
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    קפוץ מעל מכשול
                  </div>
                </div>

                {/* Program stack side */}
                <div className="space-y-2 bg-sky-50 rounded-2xl p-3 border-2 border-dashed border-sky-300 min-h-[168px]">
                  <div className="text-xs sm:text-sm font-display font-bold text-sky-900">
                    2. התוכנית שלי:
                  </div>
                  {s2BlocksAdded >= 1 && (
                    <div className="rounded-xl bg-sky-500 text-white px-3 py-2 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-4 border-sky-700 animate-pop-in">
                      <ArrowUp className="w-4 h-4" />
                      זוז קדימה
                    </div>
                  )}
                  {s2BlocksAdded >= 2 && (
                    <div className="rounded-xl bg-amber-500 text-white px-3 py-2 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-4 border-amber-700 animate-pop-in">
                      <Zap className="w-4 h-4" />
                      קפוץ
                    </div>
                  )}
                  {s2BlocksAdded >= 3 && (
                    <div className="rounded-xl bg-sky-500 text-white px-3 py-2 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-4 border-sky-700 animate-pop-in">
                      <ArrowUp className="w-4 h-4" />
                      זוז קדימה
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SCENE 3: Run, Jump, Collect Crystal VFX & Win */}
          {scene.id === 'run_collect' && (
            <div
              key="scene-3"
              className="relative z-10 w-full h-full flex flex-col items-center justify-center px-4 pb-16 gap-4 animate-screen-enter"
            >
              {/* Animated Play Button indicator + Gem Counter */}
              <div className="flex items-center gap-3">
                <div
                  className={`px-4 py-2 rounded-2xl font-display font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg border-2 transition-transform ${
                    sceneProgress < 0.22
                      ? 'bg-emerald-500 text-white border-emerald-200 scale-105'
                      : 'bg-white/95 text-emerald-700 border-emerald-200'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  הפעל קוד!
                </div>

                <div
                  className={`px-3.5 py-2 rounded-2xl bg-white/95 border-2 font-bold text-sm text-cyan-800 flex items-center gap-1.5 shadow-md transition-transform ${
                    s3GemCollected ? 'border-cyan-400 scale-110 shadow-[0_0_16px_rgba(34,211,238,0.65)]' : 'border-cyan-200'
                  }`}
                >
                  <span className="inline-block w-3.5 h-3.5 rotate-45 bg-cyan-400 border border-cyan-700 rounded-[2px]" />
                  <span dir="ltr" className="tabular-nums">
                    {s3GemCollected ? '1 / 1' : '0 / 1'}
                  </span>
                </div>
              </div>

              {/* Live 5-tile runway */}
              <div
                dir="ltr"
                className="relative bg-slate-900/40 p-2.5 rounded-2xl border-2 border-white/75 shadow-2xl"
                style={{ width: 5 * 58 + 20, height: 58 + 20 }}
              >
                <div className="grid grid-cols-5" style={{ width: 5 * 58, height: 58 }}>
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="p-1 relative flex items-center justify-center">
                      <div
                        className={`w-full h-full rounded-xl border-2 flex items-center justify-center ${
                          idx === 4
                            ? 'bg-amber-100 border-amber-400'
                            : 'bg-emerald-50 border-emerald-300'
                        }`}
                      >
                        {idx === 2 && (
                          <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
                            <polygon
                              points="8,32 14,12 20,24 26,10 32,32"
                              fill="#f97316"
                              stroke="#9a3412"
                              strokeWidth="2.5"
                            />
                          </svg>
                        )}
                        {idx === 3 && !s3GemCollected && (
                          <svg viewBox="0 0 32 32" className="w-7 h-7 animate-gem-bob" aria-hidden="true">
                            <polygon
                              points="16,3 27,12 16,29 5,12"
                              fill="#22d3ee"
                              stroke="#0e7490"
                              strokeWidth="2.5"
                            />
                          </svg>
                        )}
                        {idx === 4 && (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 via-cyan-400 to-amber-300 p-1 animate-portal-spin flex items-center justify-center">
                            <div className="w-4 h-4 rounded-full bg-white/90" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Animated Hero */}
                <div
                  className="absolute top-2.5 left-2.5 pointer-events-none flex items-center justify-center"
                  style={{
                    width: 58,
                    height: 58,
                    transform: `translate3d(${s3KodiTile * 58}px, ${s3IsJumping ? -18 : 0}px, 0)`,
                  }}
                >
                  <HeroAvatar
                    stage={1}
                    equipped={DEMO_EQUIPPED}
                    dir={1}
                    size={52}
                    motionState={s3Won ? 'win' : s3IsJumping ? 'jump' : sceneProgress >= 0.2 ? 'walk' : 'idle'}
                    isJumping={s3IsJumping}
                    isCelebrating={s3Won}
                    showDirectionBadge={true}
                  />
                </div>

                {/* Crystal Burst VFX when collected */}
                {s3GemCollected && (
                  <div
                    className="absolute top-2.5 left-2.5 pointer-events-none flex items-center justify-center"
                    style={{
                      width: 58,
                      height: 58,
                      transform: `translate3d(${3 * 58}px, 0, 0)`,
                    }}
                  >
                    <span className="absolute w-10 h-10 rounded-full border-2 border-cyan-300 animate-vfx-ring" />
                    <span className="font-display font-bold text-sm text-white bg-sky-600 px-2 py-0.5 rounded-xl animate-vfx-float shadow">
                      +1
                    </span>
                  </div>
                )}
              </div>

              {/* 3 Golden Stars Victory Pop */}
              {s3Won && (
                <div className="flex items-center gap-2 bg-white/95 px-4 py-1.5 rounded-2xl shadow-lg border-2 border-amber-300 animate-pop-in">
                  {[0, 1, 2].map((s) => (
                    <Star
                      key={s}
                      className="w-6 h-6 text-amber-400 fill-amber-400"
                    />
                  ))}
                  <span className="font-display font-bold text-base text-slate-900">
                    כל הכבוד!
                  </span>
                </div>
              )}
            </div>
          )}

          {/* SCENE 4: 10 Worlds, Rewards, Bug Hunt & Certificates */}
          {scene.id === 'worlds_rewards' && (
            <div
              key="scene-4"
              className="relative z-10 w-full h-full flex items-center justify-center px-4 sm:px-8 pb-16 animate-screen-enter"
            >
              <div className="w-full max-w-2xl grid grid-cols-3 gap-3">
                <div className="bg-white/95 rounded-3xl p-3.5 sm:p-4 shadow-xl border-2 border-emerald-200 flex flex-col items-center text-center gap-2">
                  <div className="flex items-end justify-center">
                    <HeroAvatar
                      stage={4}
                      equipped={REWARD_EQUIPPED}
                      dir={1}
                      size={66}
                      isCelebrating={true}
                    />
                    <CompanionPetSprite petId="pet_owl" size={34} isCelebrating={true} />
                  </div>
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900">
                    10 עולמות וציוד
                  </div>
                  <div className="text-xs text-slate-600">
                    120 שלבים וחיות מלוות
                  </div>
                </div>

                <div className="bg-white/95 rounded-3xl p-3.5 sm:p-4 shadow-xl border-2 border-rose-200 flex flex-col items-center justify-center text-center gap-2">
                  <span className="w-14 h-14 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-md">
                    <Bug className="w-8 h-8" />
                  </span>
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900">
                    מצא את הבאג
                  </div>
                  <div className="text-xs text-slate-600">
                    10 משימות בלשות קוד
                  </div>
                </div>

                <div className="bg-white/95 rounded-3xl p-3.5 sm:p-4 shadow-xl border-2 border-amber-300 flex flex-col items-center justify-center text-center gap-2">
                  <span className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md">
                    <Award className="w-8 h-8" />
                  </span>
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900">
                    תעודות אלוף
                  </div>
                  <div className="text-xs text-slate-600">
                    שמירה כתמונה עם שמכם
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* High-Contrast Hebrew Subtitles Strip (NO auto-speech) */}
          <div className="absolute inset-x-3 sm:inset-x-8 bottom-3 z-20 flex justify-center pointer-events-none">
            <div
              data-testid="intro-subtitle-text"
              className="max-w-2xl bg-slate-950/85 text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl text-center text-sm sm:text-base font-semibold leading-snug shadow-lg border border-white/15"
            >
              {subtitleText}
            </div>
          </div>
        </div>

        {/* Video Player Transport Controls & Chapter Scrubber */}
        <div className="px-4 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 space-y-3 shrink-0">
          {/* Interactive 4-Chapter Timeline */}
          <div className="space-y-1.5">
            <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden" dir="ltr">
              <div
                className="h-full bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 transition-[width] duration-75"
                style={{ width: `${totalPct}%` }}
              />
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {INTRO_SCENES.map((ch, idx) => {
                const isActive = idx === sceneIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    data-testid={`intro-chapter-${ch.chapterNumber}`}
                    onClick={() => handleJumpToChapter(ch.startMs)}
                    className={`min-h-[40px] px-2 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer truncate ${
                      isActive
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'bg-white hover:bg-sky-50 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {ch.chapterNumber}. {ch.titleHe}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="intro-play-pause-btn"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'השהה סרטון' : 'נגן סרטון'}
                className="h-11 px-4 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isPlaying ? 'השהה' : isFinished ? 'נגן שוב' : 'המשך'}</span>
              </button>

              <button
                type="button"
                onClick={handleRestart}
                aria-label="התחל סרטון מהתחלה"
                className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                title="מההתחלה"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                data-testid="intro-music-toggle-btn"
                onClick={onToggleMusicMute}
                aria-label={musicMuted ? 'הפעל מוזיקת רקע' : 'השתק מוזיקת רקע'}
                className={`h-11 px-3 rounded-2xl border font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer ${
                  musicMuted
                    ? 'bg-slate-100 border-slate-200 text-slate-600'
                    : 'bg-white border-sky-200 text-sky-800'
                }`}
              >
                {musicMuted ? (
                  <VolumeX className="w-4 h-4 text-rose-500" />
                ) : (
                  <Volume2 className="w-4 h-4 text-sky-600" />
                )}
                <span className="hidden sm:inline">{musicMuted ? 'מוזיקה מושתקת' : 'מוזיקה פעילה'}</span>
              </button>

              <span
                className="text-xs font-bold text-slate-500 tabular-nums px-1"
                dir="ltr"
              >
                {formatTutorialTime(elapsedMs)} / {formatTutorialTime(TOTAL_INTRO_DURATION_MS)}
              </span>
            </div>

            <button
              type="button"
              data-testid="intro-start-playing-btn"
              onClick={onFinish}
              className={`h-12 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-base sm:text-lg border-b-4 border-emerald-700 flex items-center gap-2 cursor-pointer transition-transform active:scale-95 ${
                isFinished ? 'ring-4 ring-emerald-200' : ''
              }`}
            >
              <Sparkles className="w-5 h-5" />
              בואו נתחיל לשחק!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
