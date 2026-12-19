import React from 'react';
import { Bug, CheckCircle2, Play, Search, X } from 'lucide-react';
import { BUG_HUNT_CHALLENGES, BugHuntChallenge } from '../game/bugHunt';
import { BugHuntRecord } from '../game/types';

interface BugHuntModalProps {
  completedBugHunts: Record<string, BugHuntRecord>;
  onStartChallenge: (challenge: BugHuntChallenge) => void;
  onClose: () => void;
}

const DIFFICULTY_STYLE: Record<BugHuntChallenge['difficulty'], string> = {
  מתחיל: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  מתקדם: 'text-amber-800 bg-amber-50 border-amber-200',
  מומחה: 'text-rose-800 bg-rose-50 border-rose-200',
};

export const BugHuntModal: React.FC<BugHuntModalProps> = ({
  completedBugHunts,
  onStartChallenge,
  onClose,
}) => {
  const fixedCount = BUG_HUNT_CHALLENGES.filter((c) => Boolean(completedBugHunts[c.id])).length;
  const pct = Math.round((fixedCount / BUG_HUNT_CHALLENGES.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="מצב מצא את הבאג"
    >
      <div className="w-full max-w-4xl h-[90vh] bg-white rounded-3xl shadow-2xl border-4 border-amber-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-amber-50 border-b border-amber-200 shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Bug className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 truncate">
                  בלש הקוד — מצא את הבאג!
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium truncate">
                  הריצו את הקוד המקולקל, גלו איפה קודי טועה ותקנו את הבאג
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="סגור מצב מצא את הבאג"
              className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="bg-white rounded-2xl border border-amber-200 px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800 whitespace-nowrap">
              <Search className="w-4 h-4 text-rose-500 shrink-0" />
              <span>
                תוקנו {fixedCount} מתוך {BUG_HUNT_CHALLENGES.length} באגים
              </span>
            </div>
            <div className="flex-1 max-w-xs h-3 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-rose-700 tabular-nums">{pct}%</span>
          </div>
        </div>

        {/* 10 Missions Grid */}
        <div
          data-testid="bughunt-list"
          className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {BUG_HUNT_CHALLENGES.map((challenge) => {
              const isFixed = Boolean(completedBugHunts[challenge.id]);
              return (
                <div
                  key={challenge.id}
                  data-testid={`bughunt-card-${challenge.id}`}
                  className={`rounded-2xl bg-white border-2 p-4 flex flex-col justify-between gap-3 shadow-xs ${
                    isFixed ? 'border-emerald-300' : 'border-amber-200'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-rose-100 text-rose-800 font-display font-bold text-sm shrink-0">
                          {challenge.order}
                        </span>
                        <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate">
                          {challenge.title}
                        </h3>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold shrink-0 ${DIFFICULTY_STYLE[challenge.difficulty]}`}
                      >
                        {challenge.difficulty}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700 font-medium leading-snug">
                      {challenge.bugSymptom}
                    </p>

                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                      <span>נושא: {challenge.conceptFocus}</span>
                      {isFixed && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          הבאג תוקן!
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid={`start-bughunt-${challenge.id}`}
                    onClick={() => onStartChallenge(challenge)}
                    className={`h-11 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      isFixed
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200'
                        : 'bg-rose-500 hover:bg-rose-600 text-white shadow-xs'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {isFixed ? 'שחקו שוב' : 'התחל חקירה ותיקון'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
