import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Lock,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  CODE_BOOK_CHAPTERS,
  CodeBookChapterId,
  CodeBookVisualType,
  computeCodeBookDiscovery,
} from '../game/codeBook';

interface CodeBookModalProps {
  highestUnlockedLevel: number;
  narrationSupported: boolean;
  muted: boolean;
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
  onStopSpeaking: () => void;
  onClose: () => void;
}

const ConceptIllustration: React.FC<{
  type: CodeBookVisualType;
  accentColor: string;
}> = ({ type, accentColor }) => {
  switch (type) {
    case 'forward':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <path
            d="M12 16 h22 l5 6 h16 l5-6 h48 a8 8 0 0 1 8 8 v26 a8 8 0 0 1-8 8 h-48 l-5 6 h-16 l-5-6 h-22 a8 8 0 0 1-8-8 v-26 a8 8 0 0 1 8-8 z"
            fill={accentColor}
            stroke="#0369a1"
            strokeWidth="3"
          />
          <path
            d="M60 47 V25 M60 25 l-9 9 M60 25 l9 9"
            stroke="#ffffff"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    case 'turn_right':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <path
            d="M12 16 h22 l5 6 h16 l5-6 h48 a8 8 0 0 1 8 8 v26 a8 8 0 0 1-8 8 h-48 l-5 6 h-16 l-5-6 h-22 a8 8 0 0 1-8-8 v-26 a8 8 0 0 1 8-8 z"
            fill={accentColor}
            stroke="#047857"
            strokeWidth="3"
          />
          <path
            d="M46 47 V32 a10 10 0 0 1 10-10 h18 M74 22 l-8-7 M74 22 l-8 7"
            stroke="#ffffff"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    case 'turn_left':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <path
            d="M12 16 h22 l5 6 h16 l5-6 h48 a8 8 0 0 1 8 8 v26 a8 8 0 0 1-8 8 h-48 l-5 6 h-16 l-5-6 h-22 a8 8 0 0 1-8-8 v-26 a8 8 0 0 1 8-8 z"
            fill={accentColor}
            stroke="#0f766e"
            strokeWidth="3"
          />
          <path
            d="M74 47 V32 a10 10 0 0 0-10-10 H46 M46 22 l8-7 M46 22 l8 7"
            stroke="#ffffff"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    case 'jump':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <path
            d="M12 16 h22 l5 6 h16 l5-6 h48 a8 8 0 0 1 8 8 v26 a8 8 0 0 1-8 8 h-48 l-5 6 h-16 l-5-6 h-22 a8 8 0 0 1-8-8 v-26 a8 8 0 0 1 8-8 z"
            fill={accentColor}
            stroke="#b45309"
            strokeWidth="3"
          />
          <path
            d="M34 45 Q60 14 84 43"
            stroke="#ffffff"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M84 43 l-9-2 M84 43 l-2-9"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="52" y="42" width="16" height="8" rx="3" fill="#fef3c7" />
        </svg>
      );

    case 'loop':
    case 'while_clear':
    case 'until_goal':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          {/* C-block container shape */}
          <path
            d="M12 8 h96 a6 6 0 0 1 6 6 v14 a6 6 0 0 1-6 6 h-74 v14 h74 a6 6 0 0 1 6 6 v8 a6 6 0 0 1-6 6 h-96 a6 6 0 0 1-6-6 v-48 a6 6 0 0 1 6-6 z"
            fill={accentColor}
            stroke="#0f172a33"
            strokeWidth="2.5"
          />
          <rect x="40" y="36" width="66" height="10" rx="4" fill="#38bdf8" />
          <text
            x="64"
            y="25"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Fredoka, Rubik, sans-serif"
            fontSize="13"
            fontWeight="700"
          >
            {type === 'loop' ? '× 3 חזור' : type === 'while_clear' ? 'כל עוד פנוי' : 'עד היעד'}
          </text>
        </svg>
      );

    case 'if_obstacle':
    case 'if_wall':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <path
            d="M12 8 h96 a6 6 0 0 1 6 6 v14 a6 6 0 0 1-6 6 h-74 v14 h74 a6 6 0 0 1 6 6 v8 a6 6 0 0 1-6 6 h-96 a6 6 0 0 1-6-6 v-48 a6 6 0 0 1 6-6 z"
            fill={accentColor}
            stroke="#0f172a33"
            strokeWidth="2.5"
          />
          <polygon points="24,21 31,14 38,21 31,28" fill="#fef08a" />
          <rect x="40" y="36" width="66" height="10" rx="4" fill="#f59e0b" />
          <text
            x="75"
            y="25"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Fredoka, Rubik, sans-serif"
            fontSize="12"
            fontWeight="700"
          >
            {type === 'if_obstacle' ? 'אם מכשול?' : 'אם קיר?'}
          </text>
        </svg>
      );

    case 'if_else':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <path
            d="M10 6 h100 a5 5 0 0 1 5 5 v11 a5 5 0 0 1-5 5 h-76 v10 h76 a5 5 0 0 1 5 5 v9 a5 5 0 0 1-5 5 h-76 v7 h76 a4 4 0 0 1 4 4 v2 a4 4 0 0 1-4 4 h-100 a5 5 0 0 1-5-5 v-57 a5 5 0 0 1 5-5 z"
            fill={accentColor}
            stroke="#9a3412"
            strokeWidth="2"
          />
          <rect x="38" y="29" width="68" height="7" rx="3" fill="#fbbf24" />
          <rect x="38" y="57" width="68" height="6" rx="3" fill="#38bdf8" />
          <text
            x="64"
            y="20"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Fredoka, Rubik, sans-serif"
            fontSize="11"
            fontWeight="700"
          >
            אם ... / אחרת
          </text>
        </svg>
      );

    case 'call_fn':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <rect
            x="10"
            y="14"
            width="100"
            height="44"
            rx="12"
            fill={accentColor}
            stroke="#312e81"
            strokeWidth="3"
          />
          <circle cx="30" cy="36" r="10" fill="#c7d2fe" />
          <text
            x="30"
            y="40"
            textAnchor="middle"
            fill="#312e81"
            fontFamily="Fredoka, sans-serif"
            fontSize="13"
            fontWeight="700"
          >
            fx
          </text>
          <text
            x="74"
            y="40"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Fredoka, Rubik, sans-serif"
            fontSize="14"
            fontWeight="700"
          >
            פונקציה
          </text>
        </svg>
      );

    case 'tile_ice':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <rect
            x="18"
            y="12"
            width="84"
            height="48"
            rx="12"
            fill="#bae6fd"
            stroke="#0284c7"
            strokeWidth="3"
          />
          <path d="M30 48 L52 22 M48 52 L74 20 M70 50 L90 26" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          <circle cx="88" cy="22" r="3" fill="#ffffff" />
        </svg>
      );

    case 'tile_teleport':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <ellipse cx="34" cy="36" rx="20" ry="20" fill="#f3e8ff" stroke="#9333ea" strokeWidth="4" />
          <ellipse cx="34" cy="36" rx="10" ry="10" fill="#c084fc" />
          <path d="M56 36 h10 M62 31 l5 5-5 5" stroke="#7e22ce" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <ellipse cx="88" cy="36" rx="20" ry="20" fill="#f3e8ff" stroke="#9333ea" strokeWidth="4" />
          <ellipse cx="88" cy="36" rx="10" ry="10" fill="#c084fc" />
        </svg>
      );

    case 'tile_switch':
      return (
        <svg viewBox="0 0 120 72" className="w-28 h-16 shrink-0" aria-hidden="true">
          <rect x="14" y="20" width="34" height="34" rx="10" fill="#ffedd5" stroke="#ea580c" strokeWidth="3" />
          <circle cx="31" cy="37" r="10" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
          <path d="M52 37 h14 M62 32 l5 5-5 5" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="74" y="16" width="32" height="40" rx="8" fill="#ffe4e6" stroke="#e11d48" strokeWidth="3" />
          <line x1="84" y1="16" x2="84" y2="56" stroke="#e11d48" strokeWidth="3" />
          <line x1="96" y1="16" x2="96" y2="56" stroke="#e11d48" strokeWidth="3" />
        </svg>
      );
  }
};

export const CodeBookModal: React.FC<CodeBookModalProps> = ({
  highestUnlockedLevel,
  narrationSupported,
  muted,
  speakingId,
  onSpeak,
  onStopSpeaking,
  onClose,
}) => {
  const [activeChapter, setActiveChapter] = useState<'all' | CodeBookChapterId>('all');
  const [peekedIds, setPeekedIds] = useState<Record<string, boolean>>({});

  // Stop any reading when closing Code Book
  useEffect(() => {
    return () => {
      onStopSpeaking();
    };
  }, [onStopSpeaking]);

  const discovery = useMemo(
    () => computeCodeBookDiscovery(highestUnlockedLevel),
    [highestUnlockedLevel]
  );

  const visibleEntries = useMemo(() => {
    if (activeChapter === 'all') return discovery.entriesWithStatus;
    return discovery.entriesWithStatus.filter((e) => e.chapter === activeChapter);
  }, [discovery.entriesWithStatus, activeChapter]);

  const discoveryPct = Math.round((discovery.discoveredCount / discovery.totalCount) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="ספר הקוד של קודי"
    >
      <div className="w-full max-w-4xl h-[90vh] bg-white rounded-3xl shadow-2xl border-4 border-indigo-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-indigo-50 border-b border-indigo-200 shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-xl sm:text-2xl text-indigo-950 truncate">
                  ספר הקוד של קודי
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium truncate">
                  מדריך מאויר לכל בלוקי התכנות והסודות של עולמות המשחק
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onStopSpeaking();
                onClose();
              }}
              aria-label="סגור ספר הקוד"
              className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Discovery Meter + Chapter Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setActiveChapter('all')}
                className={`h-11 px-3.5 rounded-xl font-bold text-xs sm:text-sm shrink-0 cursor-pointer transition-colors ${
                  activeChapter === 'all'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-indigo-100'
                }`}
              >
                הכל ({discovery.totalCount})
              </button>
              {CODE_BOOK_CHAPTERS.map((chap) => {
                const isActive = activeChapter === chap.id;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => setActiveChapter(chap.id)}
                    className={`h-11 px-3.5 rounded-xl font-bold text-xs sm:text-sm shrink-0 cursor-pointer border transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-white border-transparent shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                    style={isActive ? { backgroundColor: chap.accentColor } : undefined}
                  >
                    {chap.label}
                  </button>
                );
              })}
            </div>

            {/* Concept Discovery Progress */}
            <div className="flex items-center gap-2.5 shrink-0 bg-white px-3 py-2 rounded-xl border border-indigo-200">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <div className="w-24">
                <div className="flex items-center justify-between text-[11px] font-bold text-indigo-950 tabular-nums mb-0.5">
                  <span>נחשפו</span>
                  <span>
                    {discovery.discoveredCount}/{discovery.totalCount}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-indigo-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${discoveryPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Entries Grid */}
        <div
          data-testid="code-book-entries"
          className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleEntries.map((entry) => {
              const isRevealed = entry.isDiscovered || Boolean(peekedIds[entry.id]);
              const speakKey = `book-${entry.id}`;
              const isSpeakingThis = speakingId === speakKey;

              if (!isRevealed) {
                return (
                  <div
                    key={entry.id}
                    data-testid={`codebook-card-${entry.id}`}
                    className="rounded-2xl bg-white border-2 border-dashed border-slate-300 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-slate-500 font-bold text-xs mb-1">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            נפתח בשלב {entry.unlockLevel} · {entry.worldLabel}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-slate-700">
                          {entry.title}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1">
                          התקדמו במסע כדי לגלות את הכוח של הבלוק הזה, או הציצו כבר עכשיו!
                        </p>
                      </div>
                      <div className="opacity-35 grayscale shrink-0">
                        <ConceptIllustration
                          type={entry.visualType}
                          accentColor={entry.accentColor}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setPeekedIds((prev) => ({ ...prev, [entry.id]: true }))
                      }
                      className="h-11 px-3.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-indigo-800 border border-slate-200 hover:border-indigo-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      הצצה מוקדמת למושג
                    </button>
                  </div>
                );
              }

              return (
                <article
                  key={entry.id}
                  data-testid={`codebook-card-${entry.id}`}
                  className="rounded-2xl bg-white border-2 p-4 shadow-xs flex flex-col gap-3"
                  style={{ borderColor: `${entry.accentColor}66` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold mb-1">
                        {entry.isDiscovered ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            נלמד · {entry.worldLabel}
                          </span>
                        ) : (
                          <span className="text-indigo-700">
                            הצצה מוקדמת · {entry.worldLabel}
                          </span>
                        )}
                      </div>
                      <h3
                        className="font-display font-bold text-lg sm:text-xl leading-snug"
                        style={{ color: entry.accentColor }}
                      >
                        {entry.title}
                      </h3>
                    </div>

                    <ConceptIllustration
                      type={entry.visualType}
                      accentColor={entry.accentColor}
                    />
                  </div>

                  <p className="text-sm sm:text-[15px] text-slate-800 font-medium leading-relaxed">
                    {entry.kidExplanation}
                  </p>

                  {/* Mini visual example */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                    <div className="text-xs font-bold text-slate-500">
                      {entry.exampleLabel}:
                    </div>
                    <ul className="space-y-0.5 text-xs sm:text-sm font-semibold text-slate-800">
                      {entry.exampleSteps.map((step, i) => (
                        <li key={i} className="leading-snug">
                          • {step}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pro tip + Voice Narration CTA */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 mt-auto">
                    <p className="text-xs text-slate-600 font-medium flex-1 min-w-[180px]">
                      <strong className="text-amber-700">טיפ של קודי:</strong> {entry.proTip}
                    </p>

                    {narrationSupported && (
                      <button
                        type="button"
                        disabled={muted}
                        onClick={() => onSpeak(speakKey, entry.narrationText)}
                        aria-label={
                          isSpeakingThis
                            ? `עצור הקראה עבור ${entry.title}`
                            : `הקרא הסבר עבור ${entry.title}`
                        }
                        title={
                          muted
                            ? 'הצלילים מושתקים — בטלו השתקה כדי לשמוע קריינות'
                            : 'הקרא הסבר בעברית'
                        }
                        className={`h-11 px-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors shrink-0 ${
                          isSpeakingThis
                            ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                            : 'bg-sky-100 hover:bg-sky-200 text-sky-900'
                        }`}
                      >
                        {isSpeakingThis ? (
                          <>
                            <Square className="w-3.5 h-3.5 fill-current" />
                            עצור
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4" />
                            הקרא הסבר
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
