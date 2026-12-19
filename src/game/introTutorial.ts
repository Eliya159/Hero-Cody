export type IntroSceneId =
  | 'meet_kodi'
  | 'build_blocks'
  | 'run_collect'
  | 'worlds_rewards';

export interface IntroSubtitleCue {
  /** Normalized progress within scene (0..1) */
  from: number;
  text: string;
}

export interface IntroSceneDef {
  id: IntroSceneId;
  chapterNumber: number;
  titleHe: string;
  startMs: number;
  durationMs: number;
  subtitles: IntroSubtitleCue[];
}

export const INTRO_SCENES: IntroSceneDef[] = [
  {
    id: 'meet_kodi',
    chapterNumber: 1,
    titleHe: 'הכירו את קודי',
    startMs: 0,
    durationMs: 6000,
    subtitles: [
      { from: 0, text: 'שלום! זה קודי הגיבור — הוא יוצא להרפתקת תכנות קסומה!' },
      { from: 0.5, text: 'המטרה שלכם: להוביל את קודי אל השער הזוהר ולאסוף קריסטלים בדרך.' },
    ],
  },
  {
    id: 'build_blocks',
    chapterNumber: 2,
    titleHe: 'מרכיבים פקודות',
    startMs: 6000,
    durationMs: 6000,
    subtitles: [
      { from: 0, text: 'בוחרים בלוקים צבעוניים כמו "זוז קדימה" ו"קפוץ" ומחברים אותם לפי הסדר.' },
      { from: 0.55, text: 'אפשר לגרור את הבלוקים או פשוט להקיש עליהם בקלות!' },
    ],
  },
  {
    id: 'run_collect',
    chapterNumber: 3,
    titleHe: 'מפעילים ואוספים',
    startMs: 12000,
    durationMs: 6000,
    subtitles: [
      { from: 0, text: 'לוחצים על "הפעל קוד!" וצופים בקודי מבצע את התוכנית שלכם!' },
      { from: 0.55, text: 'אספתם את הקריסטלים והגעתם לשער? זוכים ב-3 כוכבים נוצצים!' },
    ],
  },
  {
    id: 'worlds_rewards',
    chapterNumber: 4,
    titleHe: 'עולמות ותעודות',
    startMs: 18000,
    durationMs: 6000,
    subtitles: [
      { from: 0, text: '10 עולמות תכנות, 120 שלבים, מצב "מצא את הבאג" וחיות מחמד מחכים לכם!' },
      { from: 0.52, text: 'בסיום כל עולם תוכלו להפיק תעודת אלוף אישית עם השם שלכם. מוכנים?' },
    ],
  },
];

export const TOTAL_INTRO_DURATION_MS = INTRO_SCENES.reduce(
  (sum, s) => sum + s.durationMs,
  0
);

export interface ActiveIntroSceneState {
  scene: IntroSceneDef;
  sceneIndex: number;
  /** 0..1 progress within the active scene */
  sceneProgress: number;
  subtitleText: string;
}

export function getIntroSceneAtTime(elapsedMs: number): ActiveIntroSceneState {
  const clamped = Math.max(0, Math.min(elapsedMs, TOTAL_INTRO_DURATION_MS));
  let sceneIndex = INTRO_SCENES.length - 1;

  for (let i = 0; i < INTRO_SCENES.length; i++) {
    const s = INTRO_SCENES[i];
    if (clamped < s.startMs + s.durationMs) {
      sceneIndex = i;
      break;
    }
  }

  const scene = INTRO_SCENES[sceneIndex];
  const sceneProgress = Math.max(
    0,
    Math.min(1, (clamped - scene.startMs) / scene.durationMs)
  );

  let subtitleText = scene.subtitles[0]?.text ?? '';
  for (const cue of scene.subtitles) {
    if (sceneProgress >= cue.from) {
      subtitleText = cue.text;
    }
  }

  return { scene, sceneIndex, sceneProgress, subtitleText };
}

export function formatTutorialTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
