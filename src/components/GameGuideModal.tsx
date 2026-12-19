import React, { useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  CornerUpRight,
  Film,
  Play,
  Repeat,
  ShieldAlert,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';

interface GameGuideModalProps {
  onClose: () => void;
  onStartPlaying: () => void;
  onWatchIntroVideo?: () => void;
}

type GuideTab = 'what_is_coding' | 'concepts' | 'how_to_play';

export const GameGuideModal: React.FC<GameGuideModalProps> = ({
  onClose,
  onStartPlaying,
  onWatchIntroVideo,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('what_is_coding');

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="הוראות משחק ולימוד תכנות"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border-4 border-sky-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-sky-50 border-b border-sky-100">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-sky-600" />
            <h2 className="font-display font-bold text-2xl text-slate-900">
              הוראות משחק — המדריך של קודי
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור הוראות משחק"
            className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="px-4 sm:px-6 pt-4 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-3 gap-2 pb-3" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'what_is_coding'}
              onClick={() => setActiveTab('what_is_coding')}
              className={`min-h-[46px] px-3 py-2 rounded-2xl font-bold text-sm sm:text-base transition-all cursor-pointer ${
                activeTab === 'what_is_coding'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white hover:bg-sky-100 text-slate-700 border border-slate-200'
              }`}
            >
              מה זה תכנות?
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'concepts'}
              onClick={() => setActiveTab('concepts')}
              className={`min-h-[46px] px-3 py-2 rounded-2xl font-bold text-sm sm:text-base transition-all cursor-pointer ${
                activeTab === 'concepts'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-white hover:bg-violet-50 text-slate-700 border border-slate-200'
              }`}
            >
              רצף, לולאה ותנאי
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'how_to_play'}
              onClick={() => setActiveTab('how_to_play')}
              className={`min-h-[46px] px-3 py-2 rounded-2xl font-bold text-sm sm:text-base transition-all cursor-pointer ${
                activeTab === 'how_to_play'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white hover:bg-emerald-50 text-slate-700 border border-slate-200'
              }`}
            >
              איך משחקים?
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {activeTab === 'what_is_coding' && (
            <div className="space-y-5 animate-pop-in">
              <div className="rounded-3xl bg-sky-50 border-2 border-sky-200 p-5">
                <h3 className="font-display font-bold text-2xl text-sky-950 mb-2">
                  תכנות הוא כמו לכתוב מתכון מדויק לגיבור!
                </h3>
                <p className="text-slate-700 text-base sm:text-lg leading-relaxed">
                  מחשבים ורובוטים הם מהירים וחזקים מאוד, אבל הם לא יודעים לנחש מה אנחנו רוצים.
                  כשאנחנו <strong>מתכנתים</strong>, אנחנו כותבים רשימה ברורה של הוראות צעד-אחר-צעד
                  שנקראת <strong>אלגוריתם</strong>, כדי שקודי יידע בדיוק לאן ללכת, מתי להסתובב ומתי לקפוץ!
                </p>
              </div>

              {/* 3-Step Visual Story */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 font-display font-bold text-2xl flex items-center justify-center mb-2">
                    1
                  </div>
                  <h4 className="font-display font-bold text-lg text-slate-900">
                    מסתכלים על המפה
                  </h4>
                  <p className="text-sm text-slate-600 mt-1">
                    בודקים איפה קודי עומד, לאיזה כיוון החץ שלו מצביע, ואיפה מחכים הקריסטלים והשער.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 font-display font-bold text-2xl flex items-center justify-center mb-2">
                    2
                  </div>
                  <h4 className="font-display font-bold text-lg text-slate-900">
                    מחברים בלוקים של קוד
                  </h4>
                  <p className="text-sm text-slate-600 mt-1">
                    גוררים או מקישים על פקודות כמו <strong>זוז קדימה</strong> ומחברים אותן כמו חלקי פאזל.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 font-display font-bold text-2xl flex items-center justify-center mb-2">
                    3
                  </div>
                  <h4 className="font-display font-bold text-lg text-slate-900">
                    מריצים ומתקנים
                  </h4>
                  <p className="text-sm text-slate-600 mt-1">
                    לוחצים על <strong>הפעל קוד!</strong> ואם קודי נתקע — מתקנים את הקוד ומנסים שוב!
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-amber-950 text-sm sm:text-base font-medium">
                💡 <strong>טיפ של מתכנתים:</strong> סדר הפקודות חשוב מאוד! להסתובב ימינה ואז לזוז קדימה
                מביא למקום אחר לגמרי מאשר לזוז קדימה ואז להסתובב ימינה.
              </div>
            </div>
          )}

          {activeTab === 'concepts' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pop-in">
              {/* Concept 1: Sequence */}
              <div className="rounded-3xl bg-sky-50 border-2 border-sky-200 p-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-xl text-sky-900">
                    1. רצף (Sequence)
                  </h3>
                  <p className="text-sm text-slate-700 mt-1 mb-3">
                    פקודות שמחוברות אחת מתחת לשנייה ומתבצעות בדיוק לפי הסדר, מלמעלה למטה.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <div className="rounded-xl bg-sky-500 text-white px-3 py-2 font-bold text-sm flex items-center gap-2 border-b-4 border-sky-700">
                    <ArrowUp className="w-4 h-4" />
                    זוז קדימה
                  </div>
                  <div className="rounded-xl bg-emerald-500 text-white px-3 py-2 font-bold text-sm flex items-center gap-2 border-b-4 border-emerald-700">
                    <CornerUpRight className="w-4 h-4" />
                    הסתובב ימינה
                  </div>
                  <div className="rounded-xl bg-sky-500 text-white px-3 py-2 font-bold text-sm flex items-center gap-2 border-b-4 border-sky-700">
                    <ArrowUp className="w-4 h-4" />
                    זוז קדימה
                  </div>
                </div>
              </div>

              {/* Concept 2: Loop */}
              <div className="rounded-3xl bg-violet-50 border-2 border-violet-200 p-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-xl text-violet-900">
                    2. לולאה (Loop)
                  </h3>
                  <p className="text-sm text-slate-700 mt-1 mb-3">
                    כאשר צריך לחזור על אותה פעולה כמה פעמים, עוטפים אותה בבלוק <strong>חזור על פעולה</strong>!
                  </p>
                </div>
                <div className="rounded-2xl overflow-hidden shadow-xs">
                  <div className="bg-violet-600 text-white px-3 py-2 font-bold text-sm flex items-center justify-between border-b-2 border-violet-800">
                    <span className="flex items-center gap-1.5">
                      <Repeat className="w-4 h-4" />
                      חזור על פעולה
                    </span>
                    <span className="font-code bg-white/20 px-2 rounded">×4</span>
                  </div>
                  <div className="pr-3 pl-2 py-2 bg-white border-r-[8px] border-violet-600">
                    <div className="rounded-xl bg-sky-500 text-white px-3 py-2 font-bold text-sm flex items-center gap-2 border-b-4 border-sky-700">
                      <ArrowUp className="w-4 h-4" />
                      זוז קדימה
                    </div>
                  </div>
                  <div className="h-3 bg-violet-600 border-b-2 border-violet-800" />
                </div>
              </div>

              {/* Concept 3: Conditional */}
              <div className="rounded-3xl bg-rose-50 border-2 border-rose-200 p-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-xl text-rose-900">
                    3. תנאי (If)
                  </h3>
                  <p className="text-sm text-slate-700 mt-1 mb-3">
                    קודי בודק מה נמצא לפניו! הפקודות שבתוך הבלוק רצות <strong>רק אם</strong> התנאי מתקיים.
                  </p>
                </div>
                <div className="rounded-2xl overflow-hidden shadow-xs">
                  <div className="bg-rose-500 text-white px-3 py-2 font-bold text-sm flex items-center gap-1.5 border-b-2 border-rose-700">
                    <ShieldAlert className="w-4 h-4" />
                    אם יש מכשול לפניי
                  </div>
                  <div className="pr-3 pl-2 py-2 bg-white border-r-[8px] border-rose-500">
                    <div className="rounded-xl bg-amber-500 text-white px-3 py-2 font-bold text-sm flex items-center gap-2 border-b-4 border-amber-700">
                      <Zap className="w-4 h-4" />
                      קפוץ
                    </div>
                  </div>
                  <div className="h-3 bg-rose-500 border-b-2 border-rose-700" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'how_to_play' && (
            <div className="space-y-4 animate-pop-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
                  <h4 className="font-display font-bold text-lg text-slate-900 mb-1">
                    גרירה במגע או הקשה מהירה
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    בטאבלט ובמחשב תוכלו <strong>לגרור</strong> בלוקים מארגז הפקודות ישירות לתוכנית או לתוך בלוק
                    <strong> חזור על פעולה</strong>, וגם לשנות סדר בגרירה. רוצים מהר יותר? אפשר פשוט <strong>להקיש</strong> על הבלוק!
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                  <h4 className="font-display font-bold text-lg text-slate-900 mb-1">
                    בדיקה צעד-אחר-צעד (Debugging)
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    כפתור <strong>צעד</strong> מריץ פקודה אחת בכל לחיצה כדי שתראו בדיוק איפה קודי נמצא.
                    כדי למחוק בלוק, לחצו על <strong>✕</strong> או גררו אותו חזרה לארגז הפקודות!
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
                  <h4 className="font-display font-bold text-lg text-slate-900 mb-1 flex items-center gap-1.5">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                    איך משיגים 3 כוכבים?
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    אספו את כל הקריסטלים הכחולים בדרך, והגיעו לשער הזוהר במספר פקודות קטן או שווה ליעד השלב (לולאות חוסכות המון בלוקים!).
                  </p>
                </div>

                <div className="rounded-2xl bg-violet-50 border border-violet-200 p-4">
                  <h4 className="font-display font-bold text-lg text-slate-900 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                    התפתחות והתאמה אישית
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    ככל שתצברו יותר כוכבים ותסיימו שלבים, קודי יתפתח מ<strong>חניך סקרן</strong> ועד
                    <strong> אמן האלגוריתמים</strong>, ותוכלו להלביש לו כובעים, משקפיים, גלימות ואביזרי כוח!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-12 px-4 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-sm sm:text-base cursor-pointer whitespace-nowrap"
            >
              חזרה למסך הבית
            </button>
            {onWatchIntroVideo && (
              <button
                type="button"
                onClick={onWatchIntroVideo}
                className="h-12 px-4 rounded-2xl bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 font-bold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Film className="w-4 h-4 text-sky-700 shrink-0" />
                סרטון הדרכה
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onStartPlaying}
            className="h-12 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-lg border-b-4 border-emerald-700 flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-current" />
            הבנתי, בואו נשחק!
          </button>
        </div>
      </div>
    </div>
  );
};
