import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Download, Lock, Sparkles, Star, X } from 'lucide-react';
import {
  computeCertificates,
  renderCertificateCanvas,
} from '../game/certificates';
import { PlayerProgress, WorldId } from '../game/types';
import { soundFX } from '../utils/audio';

interface CertificateModalProps {
  progress: PlayerProgress;
  initialWorldId?: WorldId | null;
  onUpdatePlayerName: (name: string) => void;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  progress,
  initialWorldId = null,
  onUpdatePlayerName,
  onClose,
}) => {
  const certificates = useMemo(() => computeCertificates(progress), [progress]);

  const initialId = useMemo(() => {
    if (initialWorldId) {
      const match = certificates.find((c) => c.worldId === initialWorldId);
      if (match) return match.id;
    }
    const firstUnlockedWorld = certificates.find((c) => c.kind === 'world' && c.isUnlocked);
    return firstUnlockedWorld?.id ?? certificates[0]?.id ?? 'journey_explorer';
  }, [certificates, initialWorldId]);

  const [selectedId, setSelectedId] = useState<string>(initialId);
  const [savedNotice, setSavedNotice] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedCert =
    certificates.find((c) => c.id === selectedId) ?? certificates[0];

  const dateLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('he-IL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date());
    } catch {
      return new Date().toLocaleDateString();
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedCert) return;
    renderCertificateCanvas(canvas, selectedCert, progress.playerName, dateLabel);
  }, [selectedCert, progress.playerName, dateLabel]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedCert || !selectedCert.isUnlocked) return;
    soundFX.playCertificateFanfare();
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `kodi-certificate-${selectedCert.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const unlockedCount = certificates.filter((c) => c.isUnlocked).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="תעודות אלוף עולם אישיות"
    >
      <div className="w-full max-w-5xl h-[92vh] bg-white rounded-3xl shadow-2xl border-4 border-amber-200 overflow-hidden flex flex-col animate-pop-in">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-amber-50 border-b border-amber-200 shrink-0 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Award className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 truncate">
                תעודות אלוף עולם אישיות
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium truncate">
                נפתחו {unlockedCount} מתוך {certificates.length} תעודות · הוסיפו שם ושמרו כתמונה להדפסה!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="סגור תעודות הצטיינות"
            className="w-11 h-11 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body: Sidebar list + Live Certificate Preview */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden bg-slate-50">
          {/* Certificate Selector List */}
          <aside className="md:w-72 shrink-0 border-b md:border-b-0 md:border-l border-slate-200 bg-white overflow-y-auto p-3 space-y-2 max-h-44 md:max-h-none">
            {certificates.map((cert) => {
              const isSelected = cert.id === selectedCert.id;
              return (
                <button
                  key={cert.id}
                  type="button"
                  data-testid={`cert-select-${cert.id}`}
                  onClick={() => {
                    soundFX.playTap();
                    setSelectedId(cert.id);
                  }}
                  className={`w-full text-right p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-amber-50 border-amber-400 shadow-xs'
                      : cert.isUnlocked
                      ? 'bg-white border-slate-200 hover:bg-slate-50'
                      : 'bg-slate-50 border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 truncate">
                      {cert.title}
                    </div>
                    <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-0.5 tabular-nums">
                      <span>
                        {cert.completedCount}/{cert.totalLevels} שלבים
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-700">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        {cert.starsEarned}
                      </span>
                    </div>
                  </div>
                  {cert.isUnlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </aside>

          {/* Preview & Name Customizer */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col items-center gap-4">
            {/* Name Input + Download Bar */}
            <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1">
                <label
                  htmlFor="cert-player-name"
                  className="block text-xs font-bold text-slate-600 mb-1"
                >
                  שם הילד/ה על התעודה:
                </label>
                <input
                  id="cert-player-name"
                  data-testid="cert-name-input"
                  type="text"
                  maxLength={36}
                  value={progress.playerName}
                  onChange={(e) => onUpdatePlayerName(e.target.value)}
                  placeholder="למשל: נועה כהן / איתי לוי"
                  className="w-full h-11 px-3.5 rounded-xl border-2 border-slate-200 focus:border-amber-400 focus:outline-none text-slate-900 font-bold text-sm"
                />
              </div>

              <button
                type="button"
                data-testid="download-cert-btn"
                disabled={!selectedCert.isUnlocked}
                onClick={handleDownloadPng}
                className="h-12 sm:mt-5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-xs whitespace-nowrap transition-colors"
              >
                <Download className="w-5 h-5" />
                שמור תעודה כתמונה (PNG)
              </button>
            </div>

            {savedNotice && (
              <div className="w-full max-w-2xl rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-emerald-900 font-bold text-sm flex items-center justify-center gap-2 animate-pop-in">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                התעודה נשמרה למחשב/טאבלט בהצלחה!
              </div>
            )}

            {/* Live High-DPI Canvas Preview */}
            <div className="w-full max-w-2xl relative">
              <canvas
                ref={canvasRef}
                data-testid="certificate-canvas"
                className={`w-full h-auto rounded-2xl shadow-xl border-2 border-amber-200 bg-white ${
                  !selectedCert.isUnlocked ? 'opacity-45 grayscale-[35%]' : ''
                }`}
              />

              {!selectedCert.isUnlocked && (
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <div className="bg-white/95 border-2 border-amber-300 rounded-2xl px-5 py-4 shadow-xl text-center max-w-sm space-y-1.5">
                    <Lock className="w-7 h-7 text-amber-600 mx-auto" />
                    <div className="font-display font-bold text-lg text-slate-900">
                      התעודה עדיין נעולה
                    </div>
                    <p className="text-sm text-slate-600 font-medium">
                      {selectedCert.kind === 'journey'
                        ? 'השלימו שלב ראשון אחד או משימת בלשות אחת כדי לפתוח את התעודה!'
                        : `השלימו את כל ${selectedCert.totalLevels} השלבים בעולם (${selectedCert.completedCount}/${selectedCert.totalLevels}) כדי לפתוח ולהוריד את התעודה!`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
