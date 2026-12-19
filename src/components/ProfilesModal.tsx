import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Plus,
  Star,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { getTotalStars } from '../game/customization';
import {
  getProfileColorTheme,
  MAX_PROFILES,
  PROFILE_AVATAR_COLORS,
} from '../game/profiles';
import { PlayerProfile, ProfileAvatarColor } from '../game/types';

interface ProfilesModalProps {
  profiles: PlayerProfile[];
  activeProfileId: string;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, color: ProfileAvatarColor) => string | null;
  onUpdateProfile: (profileId: string, name: string, color: ProfileAvatarColor) => void;
  onDeleteProfile: (profileId: string) => void;
  onClose: () => void;
}

export const ProfilesModal: React.FC<ProfilesModalProps> = ({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onClose,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<ProfileAvatarColor>(
    PROFILE_AVATAR_COLORS[profiles.length % PROFILE_AVATAR_COLORS.length].id
  );
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState<ProfileAvatarColor>('sky');

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onCreateProfile(newName, newColor);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setNewName('');
    setShowCreateForm(false);
  };

  const handleStartEdit = (prof: PlayerProfile) => {
    setEditingId(prof.id);
    setEditName(prof.name);
    setEditColor(prof.avatarColor);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = (e: React.FormEvent, profileId: string) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdateProfile(profileId, editName, editColor);
    setEditingId(null);
  };

  return (
    <div
      dir="rtl"
      data-testid="profiles-modal"
      className="fixed inset-0 z-[70] bg-slate-900/65 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="ניהול פרופילי שחקנים"
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border-4 border-sky-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-sky-50 border-b border-sky-100 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Users className="w-6 h-6" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 truncate">
                פרופילי שחקנים במכשיר
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                לכל אח, אחות או תלמיד בכיתה יש התקדמות, לבוש ותעודות משלו ({profiles.length}/{MAX_PROFILES})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="סגור חלון פרופילים"
            className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profiles Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {profiles.map((prof) => {
              const isActive = prof.id === activeProfileId;
              const theme = getProfileColorTheme(prof.avatarColor);
              const stars = getTotalStars(prof.progress);
              const completedCount = Object.values(prof.progress.completedLevels).filter(
                (r) => r.stars > 0
              ).length;
              const isEditing = editingId === prof.id;
              const isConfirmingDelete = confirmDeleteId === prof.id;

              if (isEditing) {
                return (
                  <form
                    key={prof.id}
                    onSubmit={(e) => handleSaveEdit(e, prof.id)}
                    className="rounded-3xl bg-sky-50 border-2 border-sky-400 p-4 space-y-3"
                  >
                    <div className="font-display font-bold text-sm text-sky-900">
                      עריכת פרופיל
                    </div>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      maxLength={24}
                      placeholder="שם השחקן"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border-2 border-sky-200 text-slate-900 font-bold text-sm focus:outline-none focus:border-sky-500"
                    />
                    <div className="flex items-center gap-2">
                      {PROFILE_AVATAR_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setEditColor(c.id)}
                          aria-label={c.labelHe}
                          className={`w-9 h-9 rounded-xl ${c.bgClass} flex items-center justify-center cursor-pointer transition-transform ${
                            editColor === c.id ? 'ring-3 ring-slate-900 scale-105' : 'opacity-80 hover:opacity-100'
                          }`}
                        >
                          {editColor === c.id && <Check className="w-4 h-4 text-white" />}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="flex-1 h-10 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm cursor-pointer"
                      >
                        שמור שינויים
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="h-10 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-sm cursor-pointer"
                      >
                        ביטול
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={prof.id}
                  data-testid={`profile-card-${prof.id}`}
                  className={`rounded-3xl p-4 border-2 transition-all flex flex-col justify-between gap-3 ${
                    isActive
                      ? `${theme.softBgClass} ${theme.borderClass} shadow-md`
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProfile(prof.id)}
                      className="flex items-center gap-3 text-right flex-1 min-w-0 cursor-pointer"
                    >
                      <span
                        className={`w-12 h-12 rounded-2xl ${theme.bgClass} text-white font-display font-bold text-xl flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        {prof.name.trim().charAt(0) || <User className="w-6 h-6" />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-bold text-lg text-slate-900 truncate">
                            {prof.name}
                          </span>
                          {isActive && (
                            <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">
                              · פעיל כעת
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                          <span className="inline-flex items-center gap-1 text-amber-700 whitespace-nowrap">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                            {stars} כוכבים
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">שלב {prof.progress.highestUnlockedLevel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">{completedCount} הושלמו</span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(prof)}
                        aria-label={`ערוך את ${prof.name}`}
                        className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
                        title="ערוך שם וצבע"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDeleteId(isConfirmingDelete ? null : prof.id)
                          }
                          aria-label={`מחק את ${prof.name}`}
                          className="w-9 h-9 rounded-xl bg-white/90 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                          title="מחק פרופיל"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isConfirmingDelete ? (
                    <div className="rounded-2xl bg-rose-50 border border-rose-200 p-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-rose-900">
                        למחוק את הפרופיל לצמיתות?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={`confirm-delete-${prof.id}`}
                          onClick={() => {
                            onDeleteProfile(prof.id);
                            setConfirmDeleteId(null);
                          }}
                          className="h-9 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
                        >
                          מחק
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-9 px-3 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
                        >
                          ביטול
                        </button>
                      </div>
                    </div>
                  ) : !isActive ? (
                    <button
                      type="button"
                      data-testid={`switch-profile-${prof.id}`}
                      onClick={() => onSelectProfile(prof.id)}
                      className="w-full h-11 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-sm cursor-pointer transition-colors"
                    >
                      החלף לשחקן זה
                    </button>
                  ) : (
                    <div className="h-11 rounded-2xl bg-white/80 border border-emerald-200 text-emerald-800 font-bold text-sm flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4" />
                      משחקים עכשיו בפרופיל זה
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add New Profile Card / Form */}
            {profiles.length < MAX_PROFILES && (
              showCreateForm ? (
                <form
                  onSubmit={handleSubmitCreate}
                  data-testid="create-profile-form"
                  className="rounded-3xl bg-emerald-50 border-2 border-emerald-300 p-4 space-y-3"
                >
                  <div className="font-display font-bold text-base text-emerald-950">
                    שחקן חדש במכשיר
                  </div>
                  <input
                    type="text"
                    data-testid="new-profile-name-input"
                    value={newName}
                    onChange={(e) => {
                      setNewName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    maxLength={24}
                    placeholder="למשל: דניאל, מאיה, כיתה ב׳1..."
                    autoFocus
                    className="w-full h-11 px-3.5 rounded-xl bg-white border-2 border-emerald-200 text-slate-900 font-bold text-sm focus:outline-none focus:border-emerald-500"
                  />
                  {formError && (
                    <div className="text-xs font-bold text-rose-700">{formError}</div>
                  )}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-600">בחרו צבע אישי:</div>
                    <div className="flex items-center gap-2">
                      {PROFILE_AVATAR_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setNewColor(c.id)}
                          aria-label={c.labelHe}
                          className={`w-9 h-9 rounded-xl ${c.bgClass} flex items-center justify-center cursor-pointer transition-transform ${
                            newColor === c.id ? 'ring-3 ring-slate-900 scale-105' : 'opacity-80 hover:opacity-100'
                          }`}
                        >
                          {newColor === c.id && <Check className="w-4 h-4 text-white" />}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      data-testid="submit-new-profile-btn"
                      className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm cursor-pointer"
                    >
                      צור והתחל לשחק
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setFormError(null);
                      }}
                      className="h-11 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-sm cursor-pointer"
                    >
                      ביטול
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  data-testid="open-create-profile-btn"
                  onClick={() => {
                    setNewColor(
                      PROFILE_AVATAR_COLORS[profiles.length % PROFILE_AVATAR_COLORS.length].id
                    );
                    setShowCreateForm(true);
                  }}
                  className="min-h-[152px] rounded-3xl border-2 border-dashed border-sky-300 bg-sky-50/60 hover:bg-sky-50 text-sky-900 flex flex-col items-center justify-center gap-2 p-4 cursor-pointer transition-colors"
                >
                  <span className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                    <Plus className="w-6 h-6" />
                  </span>
                  <span className="font-display font-bold text-base">
                    הוסף שחקן חדש
                  </span>
                  <span className="text-xs text-slate-600">
                    פרופיל נפרד לאח, אחות או תלמיד נוסף
                  </span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
