import React, { useState } from 'react';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import {
  ACCESSORIES,
  COMPANION_PETS,
  EVOLUTION_STAGES,
  SLOT_LABELS,
  getNextEvolutionStage,
} from '../game/customization';
import { AccessorySlot, EquippedAccessories, EvolutionStage, PetId } from '../game/types';
import { CompanionPetSprite } from './CompanionPetSprite';
import { HeroAvatar } from './HeroAvatar';

interface HeroWardrobeModalProps {
  evolution: EvolutionStage;
  totalStars: number;
  unlockedAccessories: string[];
  equipped: EquippedAccessories;
  unlockedPets: PetId[];
  equippedPet: PetId | null;
  onEquip: (slot: AccessorySlot, itemId: string | null) => void;
  onEquipPet: (petId: PetId | null) => void;
  onClose: () => void;
}

type WardrobeTab = AccessorySlot | 'pets';

const TABS: { id: WardrobeTab; label: string }[] = [
  { id: 'hat', label: SLOT_LABELS.hat },
  { id: 'glasses', label: SLOT_LABELS.glasses },
  { id: 'cape', label: SLOT_LABELS.cape },
  { id: 'tool', label: SLOT_LABELS.tool },
  { id: 'pets', label: 'חיות מלוות' },
];

export const HeroWardrobeModal: React.FC<HeroWardrobeModalProps> = ({
  evolution,
  totalStars,
  unlockedAccessories,
  equipped,
  unlockedPets,
  equippedPet,
  onEquip,
  onEquipPet,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<WardrobeTab>('hat');
  const nextStage = getNextEvolutionStage(totalStars);
  const unlockedSet = new Set(unlockedAccessories);
  const unlockedPetSet = new Set(unlockedPets);
  const itemsInSlot = activeTab === 'pets' ? [] : ACCESSORIES.filter((a) => a.slot === activeTab);

  const progressPct = nextStage
    ? Math.min(
        100,
        Math.round(
          ((totalStars - evolution.minStars) /
            Math.max(1, nextStage.minStars - evolution.minStars)) *
            100
        )
      )
    : 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="התאמה אישית והתפתחות של קודי הגיבור"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border-4 border-sky-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-sky-50 border-b border-sky-100">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-amber-500" />
            <h2 className="font-display font-bold text-2xl text-slate-900">
              הגיבור שלי — התפתחות וציוד
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור חדר הלבשה"
            className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Column: Live Hero & Evolution Ladder */}
          <div className="md:col-span-5 flex flex-col items-center bg-gradient-to-b from-sky-50 to-indigo-50 rounded-3xl p-5 border border-sky-100">
            <div className="flex items-end justify-center gap-2">
              <HeroAvatar
                stage={evolution.stage}
                equipped={equipped}
                dir={1}
                size={146}
                isCelebrating={true}
              />
              {equippedPet && (
                <CompanionPetSprite petId={equippedPet} size={66} isCelebrating={true} />
              )}
            </div>

            <div className="mt-3 text-center">
              <div className="text-xs font-bold text-sky-700">
                דרגת התפתחות {evolution.stage} מתוך 4
              </div>
              <h3 className="font-display font-bold text-2xl text-slate-900 mt-0.5">
                {evolution.title}
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">{evolution.subtitle}</p>
            </div>

            {/* Progress to next stage */}
            <div className="w-full mt-4 bg-white rounded-2xl p-3 border border-sky-100">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5 tabular-nums">
                <span>★ {totalStars} כוכבים</span>
                <span>
                  {nextStage
                    ? `התפתחות הבאה: ${nextStage.minStars} ★`
                    : 'הגעתם לשיא ההתפתחות!'}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* 4 Evolution Tiers Overview */}
            <div className="w-full mt-4 grid grid-cols-2 gap-2">
              {EVOLUTION_STAGES.map((st) => {
                const reached = totalStars >= st.minStars;
                return (
                  <div
                    key={st.stage}
                    className={`rounded-xl px-2.5 py-2 text-center border text-xs font-bold ${
                      reached
                        ? 'bg-white border-amber-300 text-slate-800 shadow-xs'
                        : 'bg-slate-100 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div className="text-sm font-display">דרגה {st.stage}</div>
                    <div className="text-[11px] leading-tight mt-0.5">{st.title}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Accessory Slots & Companion Pets */}
          <div className="md:col-span-7 flex flex-col">
            {/* Slot Tabs */}
            <div className="flex flex-wrap gap-2 mb-4" role="tablist">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-11 px-3.5 rounded-2xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'pets' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 flex-1 content-start">
                <button
                  type="button"
                  onClick={() => onEquipPet(null)}
                  className={`p-3.5 rounded-2xl border-2 text-right flex items-center justify-between transition-all cursor-pointer ${
                    equippedPet === null
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold text-slate-800 text-base">ללא חיה מלווה</div>
                    <div className="text-xs text-slate-500">קודי יוצא למשימה לבד</div>
                  </div>
                  {equippedPet === null && (
                    <span className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </span>
                  )}
                </button>

                {COMPANION_PETS.map((pet) => {
                  const isUnlocked = unlockedPetSet.has(pet.id);
                  const isEquipped = equippedPet === pet.id;
                  return (
                    <button
                      key={pet.id}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => isUnlocked && onEquipPet(pet.id)}
                      className={`p-3.5 rounded-2xl border-2 text-right flex items-center gap-3 transition-all ${
                        !isUnlocked
                          ? 'border-slate-200 bg-slate-50 opacity-75 cursor-not-allowed'
                          : isEquipped
                          ? 'border-emerald-500 bg-emerald-50 shadow-sm cursor-pointer'
                          : 'border-slate-200 bg-white hover:border-sky-300 cursor-pointer'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-2xl bg-sky-100/70 flex items-center justify-center shrink-0">
                        <CompanionPetSprite petId={pet.id} size={48} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                          {pet.name}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 leading-snug">
                          {pet.description}
                        </div>
                      </div>
                      {isEquipped ? (
                        <span className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                          <Check className="w-5 h-5" />
                        </span>
                      ) : !isUnlocked ? (
                        <span className="w-8 h-8 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                          <Lock className="w-4 h-4" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Accessory Items Grid */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 flex-1 content-start">
                <button
                  type="button"
                  onClick={() => onEquip(activeTab, null)}
                  className={`p-3.5 rounded-2xl border-2 text-right flex items-center justify-between transition-all cursor-pointer ${
                    equipped[activeTab] === null
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold text-slate-800 text-base">ללא אביזר</div>
                    <div className="text-xs text-slate-500">מראה בסיסי נקי</div>
                  </div>
                  {equipped[activeTab] === null && (
                    <span className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center">
                      <Check className="w-5 h-5" />
                    </span>
                  )}
                </button>

                {itemsInSlot.map((item) => {
                  const isUnlocked = unlockedSet.has(item.id);
                  const isEquipped = equipped[activeTab] === item.id;
                  const previewEquipped: EquippedAccessories = {
                    hat: null,
                    cape: null,
                    glasses: null,
                    tool: null,
                    [activeTab]: item.id,
                  };

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => isUnlocked && onEquip(activeTab, item.id)}
                      className={`p-3.5 rounded-2xl border-2 text-right flex items-center gap-3 transition-all ${
                        !isUnlocked
                          ? 'border-slate-200 bg-slate-50 opacity-75 cursor-not-allowed'
                          : isEquipped
                          ? 'border-emerald-500 bg-emerald-50 shadow-sm cursor-pointer'
                          : item.rare
                          ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400 cursor-pointer'
                          : 'border-slate-200 bg-white hover:border-sky-300 cursor-pointer'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-2xl bg-sky-100/70 flex items-center justify-center shrink-0">
                        <HeroAvatar
                          stage={evolution.stage}
                          equipped={previewEquipped}
                          dir={1}
                          size={52}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                          {item.name}
                          {item.rare && (
                            <span className="text-amber-600 text-xs font-bold mr-1.5">· נדיר</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 leading-snug">
                          {item.description}
                        </div>
                      </div>
                      {isEquipped ? (
                        <span className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                          <Check className="w-5 h-5" />
                        </span>
                      ) : !isUnlocked ? (
                        <span className="w-8 h-8 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                          <Lock className="w-4 h-4" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
