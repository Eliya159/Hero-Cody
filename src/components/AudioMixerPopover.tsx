import React, { useEffect, useRef } from 'react';
import {
  AudioLines,
  Music,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AudioMixerSettings } from '../game/types';
import { MusicTrackId, WORLD_MUSIC_THEMES } from '../utils/worldMusic';

interface AudioMixerPopoverProps {
  open: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  mixer: AudioMixerSettings;
  activeTrackId: MusicTrackId;
  narrationSupported: boolean;
  autoNarrate: boolean;
  onChangeMixer: (next: AudioMixerSettings) => void;
  onToggleAutoNarrate?: () => void;
  onTestSfx?: () => void;
  buttonVariant?: 'hud' | 'title';
}

export const AudioMixerPopover: React.FC<AudioMixerPopoverProps> = ({
  open,
  onToggleOpen,
  onClose,
  mixer,
  activeTrackId,
  narrationSupported,
  autoNarrate,
  onChangeMixer,
  onToggleAutoNarrate,
  onTestSfx,
  buttonVariant = 'hud',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const allMuted =
    (mixer.musicMuted || mixer.musicVolume <= 0) &&
    (mixer.sfxMuted || mixer.sfxVolume <= 0) &&
    (!narrationSupported || mixer.narrationMuted || mixer.narrationVolume <= 0);

  const activeTheme = WORLD_MUSIC_THEMES[activeTrackId];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  const handleToggleAll = () => {
    if (allMuted) {
      onChangeMixer({
        ...mixer,
        musicMuted: false,
        sfxMuted: false,
        narrationMuted: false,
        musicVolume: mixer.musicVolume <= 0 ? 0.45 : mixer.musicVolume,
        sfxVolume: mixer.sfxVolume <= 0 ? 0.85 : mixer.sfxVolume,
        narrationVolume: mixer.narrationVolume <= 0 ? 0.95 : mixer.narrationVolume,
      });
    } else {
      onChangeMixer({
        ...mixer,
        musicMuted: true,
        sfxMuted: true,
        narrationMuted: true,
      });
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        data-testid="audio-mixer-btn"
        onClick={(e) => {
          e.currentTarget.blur();
          onToggleOpen();
        }}
        aria-expanded={open}
        aria-label="פתח מיקסר שמע"
        title="מיקסר שמע: מוזיקה, אפקטים וקריינות"
        className={
          buttonVariant === 'title'
            ? 'h-12 px-3 rounded-2xl bg-white/95 hover:bg-white text-slate-800 border border-white shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer'
            : `h-11 px-2.5 rounded-2xl border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                open
                  ? 'bg-sky-600 border-sky-700 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
              }`
        }
      >
        {allMuted ? (
          <VolumeX className="w-5 h-5 text-rose-500" />
        ) : (
          <Volume2 className={`w-5 h-5 ${open && buttonVariant === 'hud' ? 'text-white' : 'text-sky-600'}`} />
        )}
        <SlidersHorizontal
          className={`w-3.5 h-3.5 hidden sm:block ${
            open && buttonVariant === 'hud' ? 'text-sky-100' : 'text-slate-500'
          }`}
        />
      </button>

      {open && (
        <div
          dir="rtl"
          data-testid="audio-mixer-popover"
          role="dialog"
          aria-label="מיקסר שמע"
          className="fixed sm:absolute left-3 right-3 sm:right-auto sm:left-0 top-16 sm:top-full sm:mt-2 sm:w-80 z-50 bg-white rounded-3xl shadow-2xl border-2 border-sky-200 p-4 space-y-3.5 animate-pop-in"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
              </span>
              <h3 className="font-display font-bold text-base text-slate-900">
                מיקסר שמע
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleAll}
                className={`h-9 px-2.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${
                  allMuted
                    ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                }`}
              >
                {allMuted ? 'הפעל הכל' : 'השתק הכל'}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="סגור מיקסר שמע"
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Now Playing World Soundtrack Strip */}
          <div className="rounded-2xl bg-sky-50 border border-sky-200 px-3 py-2 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Music className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-sky-700">
                {mixer.musicMuted || mixer.musicVolume <= 0 ? 'מנגינת רקע מושתקת' : 'עכשיו מתנגן'}
              </div>
              <div className="text-xs font-bold text-slate-900 truncate">
                {activeTheme.titleHe} ·{' '}
                <span className="font-medium text-slate-600">{activeTheme.instrumentLabelHe}</span>
              </div>
            </div>
          </div>

          {/* Channel 1: World Background Music */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="mixer-music-mute"
                  onClick={() =>
                    onChangeMixer({ ...mixer, musicMuted: !mixer.musicMuted })
                  }
                  aria-label={mixer.musicMuted ? 'הפעל מוזיקת רקע' : 'השתק מוזיקת רקע'}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                    mixer.musicMuted || mixer.musicVolume <= 0
                      ? 'bg-slate-100 text-slate-400'
                      : 'bg-sky-100 text-sky-700'
                  }`}
                >
                  {mixer.musicMuted || mixer.musicVolume <= 0 ? (
                    <VolumeX className="w-5 h-5 text-rose-500" />
                  ) : (
                    <Music className="w-5 h-5" />
                  )}
                </button>
                <span className="font-bold text-sm text-slate-800">מוזיקת רקע</span>
              </div>
              <span className="text-xs font-bold text-slate-600 tabular-nums" dir="ltr">
                {mixer.musicMuted ? '0%' : `${Math.round(mixer.musicVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={mixer.musicMuted ? 0 : Math.round(mixer.musicVolume * 100)}
              aria-label="עוצמת מוזיקת רקע"
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                onChangeMixer({
                  ...mixer,
                  musicVolume: v,
                  musicMuted: v <= 0,
                });
              }}
              className="w-full accent-sky-600 h-2.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Channel 2: Sound Effects */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="mixer-sfx-mute"
                  onClick={() =>
                    onChangeMixer({ ...mixer, sfxMuted: !mixer.sfxMuted })
                  }
                  aria-label={mixer.sfxMuted ? 'הפעל אפקטי צליל' : 'השתק אפקטי צליל'}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                    mixer.sfxMuted || mixer.sfxVolume <= 0
                      ? 'bg-slate-100 text-slate-400'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {mixer.sfxMuted || mixer.sfxVolume <= 0 ? (
                    <VolumeX className="w-5 h-5 text-rose-500" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                </button>
                <span className="font-bold text-sm text-slate-800">אפקטי צליל</span>
              </div>
              <span className="text-xs font-bold text-slate-600 tabular-nums" dir="ltr">
                {mixer.sfxMuted ? '0%' : `${Math.round(mixer.sfxVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={mixer.sfxMuted ? 0 : Math.round(mixer.sfxVolume * 100)}
              aria-label="עוצמת אפקטי צליל"
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                onChangeMixer({
                  ...mixer,
                  sfxVolume: v,
                  sfxMuted: v <= 0,
                });
              }}
              onMouseUp={() => onTestSfx?.()}
              onTouchEnd={() => onTestSfx?.()}
              className="w-full accent-emerald-600 h-2.5 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Channel 3: Hebrew Voice Narration */}
          {narrationSupported && (
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="mixer-narration-mute"
                    onClick={() =>
                      onChangeMixer({ ...mixer, narrationMuted: !mixer.narrationMuted })
                    }
                    aria-label={mixer.narrationMuted ? 'הפעל קריינות בעברית' : 'השתק קריינות בעברית'}
                    className={`w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                      mixer.narrationMuted || mixer.narrationVolume <= 0
                        ? 'bg-slate-100 text-slate-400'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {mixer.narrationMuted || mixer.narrationVolume <= 0 ? (
                      <VolumeX className="w-5 h-5 text-rose-500" />
                    ) : (
                      <AudioLines className="w-5 h-5" />
                    )}
                  </button>
                  <span className="font-bold text-sm text-slate-800">קריינות בעברית</span>
                </div>
                <span className="text-xs font-bold text-slate-600 tabular-nums" dir="ltr">
                  {mixer.narrationMuted ? '0%' : `${Math.round(mixer.narrationVolume * 100)}%`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={mixer.narrationMuted ? 0 : Math.round(mixer.narrationVolume * 100)}
                aria-label="עוצמת קריינות בעברית"
                onChange={(e) => {
                  const v = Number(e.target.value) / 100;
                  onChangeMixer({
                    ...mixer,
                    narrationVolume: v,
                    narrationMuted: v <= 0,
                  });
                }}
                className="w-full accent-indigo-600 h-2.5 bg-slate-200 rounded-lg cursor-pointer"
              />

              {onToggleAutoNarrate && (
                <button
                  type="button"
                  onClick={onToggleAutoNarrate}
                  aria-pressed={autoNarrate}
                  className={`w-full h-11 px-3 rounded-xl border font-bold text-xs flex items-center justify-between cursor-pointer transition-colors ${
                    autoNarrate
                      ? 'bg-indigo-600 border-indigo-700 text-white'
                      : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-900'
                  }`}
                >
                  <span>הקראה אוטומטית בכניסה לשלב</span>
                  <span>{autoNarrate ? 'פעיל' : 'כבוי'}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
