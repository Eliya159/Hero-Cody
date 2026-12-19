import React from 'react';
import { Calendar, CheckCircle2, Flame, Gift, Play, Sparkles, Trophy, X } from 'lucide-react';
import {
  getDailyChallengeLevel,
  getEffectiveStreak,
  isDailyCompletedToday,
} from '../game/daily';
import { DailyProgress } from '../game/types';

interface DailyChallengeModalProps {
  daily: DailyProgress;
  todayKey: string;
  onPlayDaily: () => void;
  onClose: () => void;
}

const STREAK_MILESTONES = [
  { day: 1, reward: 'משקפי כוכבים נדירים', color: 'border-amber-300 bg-amber-50' },
  { day: 3, reward: 'כתר השמש + דרקו הדרקון', color: 'border-orange-300 bg-orange-50' },
  { day: 5, reward: 'גלימת המטאור הנדירה', color: 'border-rose-300 bg-rose-50' },
  { day: 7, reward: 'שרביט אור הזריחה', color: 'border-violet-300 bg-violet-50' },
];

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  daily,
  todayKey,
  onPlayDaily,
  onClose,
}) => {
  const dailyLevel = getDailyChallengeLevel(todayKey);
  const effectiveStreak = getEffectiveStreak(daily, todayKey);
  const completedToday = isDailyCompletedToday(daily, todayKey);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="אתגר יומי ופרסי רצף"
    >
      <div className="w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border-4 border-amber-300 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-l from-amber-50 to-orange-50 border-b border-amber-200">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-6 h-6 text-amber-600" />
            <div>
              <h2 className="font-display font-bold text-2xl text-slate-900">
                האתגר היומי של קודי
              </h2>
              <div className="text-xs font-semibold text-amber-800" dir="ltr">
                {todayKey}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="סגור אתגר יומי"
            className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Streak Stats Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-orange-50 border-2 border-orange-200 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-orange-600 font-bold text-xs mb-1">
                <Flame className="w-4 h-4 fill-orange-500" />
                <span>רצף נוכחי</span>
              </div>
              <div className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {effectiveStreak} ימים
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-amber-700 font-bold text-xs mb-1">
                <Trophy className="w-4 h-4" />
                <span>שיא הרצף</span>
              </div>
              <div className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {daily.bestStreak} ימים
              </div>
            </div>

            <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-sky-700 font-bold text-xs mb-1">
                <Sparkles className="w-4 h-4" />
                <span>סה"כ יומיים</span>
              </div>
              <div className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {daily.totalCompleted}
              </div>
            </div>
          </div>

          {/* Today's Featured Puzzle Card */}
          <div className="rounded-3xl bg-sky-50 border-2 border-sky-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
                <span>{dailyLevel.conceptTag}</span>
                {completedToday && (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    הושלם היום!
                  </span>
                )}
              </div>
              <h3 className="font-display font-bold text-2xl text-slate-900">
                {dailyLevel.title}
              </h3>
              <p className="text-sm text-slate-700 font-medium leading-relaxed">
                {dailyLevel.story}
              </p>
              <div className="text-xs font-bold text-slate-500">
                יעד ל-3 כוכבים: {dailyLevel.optimalBlockCount} בלוקים
              </div>
            </div>

            <button
              type="button"
              onClick={onPlayDaily}
              className="w-full sm:w-auto min-w-[180px] h-14 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-lg border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-5 h-5 fill-current" />
              {completedToday ? 'שחק שוב היום' : 'שחק באתגר היום'}
            </button>
          </div>

          {/* 7-Day Streak Milestone Rewards */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-slate-900 font-display font-bold text-lg">
              <Gift className="w-5 h-5 text-rose-500" />
              <span>פרסים נדירים למתמידים כל יום</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STREAK_MILESTONES.map((m) => {
                const reached =
                  m.day === 1
                    ? daily.totalCompleted >= 1
                    : daily.bestStreak >= m.day;
                return (
                  <div
                    key={m.day}
                    className={`rounded-2xl border-2 p-3.5 flex items-center justify-between gap-3 ${
                      reached
                        ? 'border-emerald-400 bg-emerald-50'
                        : m.color
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-600">
                        {m.day === 1 ? 'יום 1 ראשון' : `רצף ${m.day} ימים`}
                      </div>
                      <div className="font-bold text-slate-900 text-sm sm:text-base">
                        {m.reward}
                      </div>
                    </div>
                    {reached ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    ) : (
                      <span className="text-xs font-bold text-slate-500 shrink-0">
                        נדיר
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
