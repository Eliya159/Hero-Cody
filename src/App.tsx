import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  Bug,
  Calendar,
  LayoutGrid,
  Map,
  Pause,
  Shirt,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import { ACHIEVEMENTS, evaluateAchievements } from './game/achievements';
import {
  BUG_HUNT_CHALLENGES,
  BugHuntChallenge,
  cloneBlockTree,
} from './game/bugHunt';
import {
  ACCESSORIES,
  computeUnlockedAccessories,
  computeUnlockedPets,
  getEvolutionStage,
  getTotalStars,
} from './game/customization';
import {
  getDailyChallengeLevel,
  getEffectiveStreak,
  getLocalDateKey,
  isDailyCompletedToday,
  recordDailyCompletion,
} from './game/daily';
import {
  containsBlockId,
  DropTarget,
  findBlockById,
  insertBlockAt,
  isContainerBlockType,
  moveExistingBlockTo,
} from './game/blockTree';
import { simulateProgram } from './game/engine';
import { LEVELS, WORLDS } from './game/levels';
import { detectLevelTransitionInfo, RecentMapUnlock } from './game/mapLayout';
import {
  addProfile,
  deleteProfile,
  getActiveProfile,
  getProfileColorTheme,
  switchProfile,
  updateActiveProfileProgress,
  updateProfileMeta,
} from './game/profiles';
import {
  AccessorySlot,
  AudioMixerSettings,
  BlockType,
  CodeBlock,
  CustomLevelDef,
  LevelDef,
  PetId,
  PlayerProgress,
  ProfileAvatarColor,
  ProfilesStore,
  SimFrame,
  SimResult,
  WorldId,
} from './game/types';
import { soundFX } from './utils/audio';
import { narrator } from './utils/narration';
import { loadProfilesStore, saveProfilesStore } from './utils/storage';
import { MusicTrackId, worldMusic } from './utils/worldMusic';
import { AchievementsModal } from './components/AchievementsModal';
import { AudioMixerPopover } from './components/AudioMixerPopover';
import { BugHuntModal } from './components/BugHuntModal';
import { CertificateModal } from './components/CertificateModal';
import { CodeBookModal } from './components/CodeBookModal';
import { CodingWorkspace } from './components/CodingWorkspace';
import { DailyChallengeModal } from './components/DailyChallengeModal';
import { GameBoard } from './components/GameBoard';
import { GameGuideModal } from './components/GameGuideModal';
import { HeroMotionState } from './components/HeroAvatar';
import { HeroWardrobeModal } from './components/HeroWardrobeModal';
import { IntroVideoModal } from './components/IntroVideoModal';
import { LevelCreatorModal } from './components/LevelCreatorModal';
import { LevelMapModal } from './components/LevelMapModal';
import { LevelTransitionOverlay } from './components/LevelTransitionOverlay';
import { PauseModal, VictoryModal } from './components/OutcomeModal';
import { ProfilesModal } from './components/ProfilesModal';
import { TitleScreen } from './components/TitleScreen';

type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';
type PlayMode = 'campaign' | 'daily' | 'custom' | 'bug_hunt';

let blockUid = 1;
function makeBlockId(): string {
  return `blk-${blockUid++}`;
}

function addBlockRecursive(
  list: CodeBlock[],
  targetId: string | null,
  newBlock: CodeBlock,
  branch: 'then' | 'else' = 'then'
): { updated: CodeBlock[]; inserted: boolean } {
  if (!targetId) {
    return { updated: [...list, newBlock], inserted: true };
  }
  let inserted = false;
  const updated = list.map((item) => {
    if (item.id === targetId && isContainerBlockType(item.type)) {
      inserted = true;
      if (item.type === 'if_else' && branch === 'else') {
        return { ...item, elseChildren: [...(item.elseChildren ?? []), newBlock] };
      }
      return { ...item, children: [...(item.children ?? []), newBlock] };
    }
    let nextItem = item;
    if (item.children) {
      const res = addBlockRecursive(item.children, targetId, newBlock, branch);
      if (res.inserted) {
        inserted = true;
        nextItem = { ...nextItem, children: res.updated };
      }
    }
    if (!inserted && item.elseChildren) {
      const resElse = addBlockRecursive(item.elseChildren, targetId, newBlock, branch);
      if (resElse.inserted) {
        inserted = true;
        nextItem = { ...nextItem, elseChildren: resElse.updated };
      }
    }
    return nextItem;
  });
  return { updated, inserted };
}

function removeBlockRecursive(list: CodeBlock[], id: string): CodeBlock[] {
  return list
    .filter((b) => b.id !== id)
    .map((b) => ({
      ...b,
      children: b.children ? removeBlockRecursive(b.children, id) : b.children,
      elseChildren: b.elseChildren ? removeBlockRecursive(b.elseChildren, id) : b.elseChildren,
    }));
}

function moveBlockRecursive(list: CodeBlock[], id: string, delta: -1 | 1): CodeBlock[] {
  const idx = list.findIndex((b) => b.id === id);
  if (idx !== -1) {
    const target = idx + delta;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    return copy;
  }
  return list.map((b) => ({
    ...b,
    children: b.children ? moveBlockRecursive(b.children, id, delta) : b.children,
    elseChildren: b.elseChildren ? moveBlockRecursive(b.elseChildren, id, delta) : b.elseChildren,
  }));
}

function updateLoopRecursive(list: CodeBlock[], id: string, count: number): CodeBlock[] {
  const clamped = Math.max(2, Math.min(5, count));
  return list.map((b) => {
    if (b.id === id && b.type === 'loop') {
      return { ...b, count: clamped };
    }
    return {
      ...b,
      children: b.children ? updateLoopRecursive(b.children, id, clamped) : b.children,
      elseChildren: b.elseChildren ? updateLoopRecursive(b.elseChildren, id, clamped) : b.elseChildren,
    };
  });
}

function createInitialFrameForLevel(lvl: LevelDef): SimFrame {
  return {
    stepIndex: 0,
    activeBlockId: null,
    x: lvl.start.x,
    y: lvl.start.y,
    dir: lvl.start.dir,
    petX: lvl.start.x,
    petY: lvl.start.y,
    action: 'start',
    collectedGems: [],
    gatesOpen: (lvl.gates?.length ?? 0) === 0,
  };
}

export default function App() {
  const [profilesStore, setProfilesStore] = useState<ProfilesStore>(() => {
    const store = loadProfilesStore();
    const initial = getActiveProfile(store).progress;
    soundFX.muted = initial.audioMixer.sfxMuted;
    soundFX.volume = initial.audioMixer.sfxVolume;
    narrator.muted = initial.audioMixer.narrationMuted;
    narrator.volume = initial.audioMixer.narrationVolume;
    worldMusic.setMuted(initial.audioMixer.musicMuted);
    worldMusic.setVolume(initial.audioMixer.musicVolume);
    return store;
  });

  const activeProfile = useMemo(() => getActiveProfile(profilesStore), [profilesStore]);
  const progress = activeProfile.progress;

  const setProgress: React.Dispatch<React.SetStateAction<PlayerProgress>> = useCallback(
    (updater) => {
      setProfilesStore((prev) =>
        updateActiveProfileProgress(prev, (curr) =>
          typeof updater === 'function'
            ? (updater as (p: PlayerProgress) => PlayerProgress)(curr)
            : updater
        )
      );
    },
    []
  );

  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [gameState, setGameState] = useState<GameScreenState>(
    autostart ? 'playing' : 'title'
  );
  const [playMode, setPlayMode] = useState<PlayMode>('campaign');
  const [currentLevelId, setCurrentLevelId] = useState<number>(() =>
    Math.min(LEVELS.length, Math.max(1, activeProfile.progress.highestUnlockedLevel))
  );
  const [activeCustomLevel, setActiveCustomLevel] = useState<CustomLevelDef | null>(null);
  const [activeBugChallenge, setActiveBugChallenge] = useState<BugHuntChallenge | null>(null);
  const [program, setProgram] = useState<CodeBlock[]>([]);
  const [functionBody, setFunctionBody] = useState<CodeBlock[]>([]);
  const [activeSection, setActiveSection] = useState<'main' | 'fn'>('main');
  const [activeTargetContainerId, setActiveTargetContainerId] = useState<string | null>(null);
  const [activeTargetBranch, setActiveTargetBranch] = useState<'then' | 'else'>('then');
  const [showHint, setShowHint] = useState(false);

  const todayKey = getLocalDateKey();

  const currentLevel: LevelDef = useMemo(() => {
    if (playMode === 'daily') {
      return getDailyChallengeLevel(todayKey);
    }
    if (playMode === 'custom' && activeCustomLevel) {
      return activeCustomLevel;
    }
    if (playMode === 'bug_hunt' && activeBugChallenge) {
      return activeBugChallenge.level;
    }
    return LEVELS.find((l) => l.id === currentLevelId) ?? LEVELS[0];
  }, [playMode, todayKey, activeCustomLevel, activeBugChallenge, currentLevelId]);

  const [currentFrame, setCurrentFrame] = useState<SimFrame>(() =>
    createInitialFrameForLevel(
      LEVELS.find(
        (l) => l.id === Math.min(LEVELS.length, Math.max(1, activeProfile.progress.highestUnlockedLevel))
      ) ?? LEVELS[0]
    )
  );
  const [isRunning, setIsRunning] = useState(false);
  const [failMessage, setFailMessage] = useState<string | null>(null);
  const [stepCursor, setStepCursor] = useState<number | null>(null);
  const [cachedSim, setCachedSim] = useState<SimResult | null>(null);
  const [runFrameIndex, setRunFrameIndex] = useState<number>(0);
  const [stepMotionOverride, setStepMotionOverride] = useState<HeroMotionState | null>(null);
  const [levelTransition, setLevelTransition] = useState<{
    fromLevelId: number;
    toLevel: LevelDef;
  } | null>(null);

  const [victoryInfo, setVictoryInfo] = useState<{
    mode: PlayMode;
    dailyStreak: number;
    result: SimResult;
    evolvedNow: boolean;
    newlyUnlockedIds: string[];
    newlyUnlockedPets: PetId[];
    newlyUnlockedAchievements: string[];
    completedWorldId: WorldId | null;
    unlockedWorldId: WorldId | null;
  } | null>(null);
  const [recentMapUnlock, setRecentMapUnlock] = useState<RecentMapUnlock | null>(null);
  const mapUnlockSeqRef = useRef(1);

  const [showWardrobe, setShowWardrobe] = useState(false);
  const [showLevelMap, setShowLevelMap] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showCodeBook, setShowCodeBook] = useState(false);
  const [showBugHunt, setShowBugHunt] = useState(false);
  const [showCertificates, setShowCertificates] = useState(false);
  const [certificateWorldId, setCertificateWorldId] = useState<WorldId | null>(null);
  const [showAudioMixer, setShowAudioMixer] = useState(false);
  const [showDaily, setShowDaily] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showCreator, setShowCreator] = useState(false);
  const [showProfiles, setShowProfiles] = useState(false);
  const [showMobileHudMenu, setShowMobileHudMenu] = useState(false);
  const [runSpeed, setRunSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [undoStack, setUndoStack] = useState<
    Array<{ program: CodeBlock[]; functionBody: CodeBlock[] }>
  >([]);
  const [showIntroVideo, setShowIntroVideo] = useState<boolean>(
    () => !autostart && !activeProfile.progress.hasSeenIntroVideo
  );
  const [introIsFirstTime, setIntroIsFirstTime] = useState<boolean>(
    () => !autostart && !activeProfile.progress.hasSeenIntroVideo
  );

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const narrationSupported = useMemo(() => narrator.isSupported(), []);
  const lastAutoNarratedKeyRef = useRef<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const stepMotionTimerRef = useRef<number | null>(null);

  const totalStars = useMemo(() => getTotalStars(progress), [progress]);
  const evolution = useMemo(() => getEvolutionStage(totalStars), [totalStars]);
  const effectiveStreak = useMemo(
    () => getEffectiveStreak(progress.daily, todayKey),
    [progress.daily, todayKey]
  );
  const dailyDoneToday = useMemo(
    () => isDailyCompletedToday(progress.daily, todayKey),
    [progress.daily, todayKey]
  );
  const achievementCount = useMemo(
    () => Object.keys(progress.unlockedAchievements).length,
    [progress.unlockedAchievements]
  );

  const fixedBugsCount = useMemo(
    () => Object.keys(progress.completedBugHunts ?? {}).length,
    [progress.completedBugHunts]
  );

  const activeMusicTrackId: MusicTrackId = useMemo(() => {
    if (gameState === 'title') return 'title';
    if (playMode === 'bug_hunt') return 'bug_hunt';
    return currentLevel.world;
  }, [gameState, playMode, currentLevel.world]);

  const narrationMuted =
    progress.audioMixer.narrationMuted || progress.audioMixer.narrationVolume <= 0;

  // Unlock background music smoothly after the first user gesture
  useEffect(() => {
    const unlock = () => {
      worldMusic.unlock();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Switch world music seamlessly whenever active track changes
  useEffect(() => {
    worldMusic.setTrack(activeMusicTrackId);
  }, [activeMusicTrackId]);

  // Gently duck background music during Hebrew narration or victory celebration
  useEffect(() => {
    worldMusic.setDucked(Boolean(speakingId) || gameState === 'gameover');
  }, [speakingId, gameState]);

  // Mirror gameState to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  // Subscribe to narrator playback status & clean up audio engines on unmount
  useEffect(() => {
    const unsubscribe = narrator.subscribe(setSpeakingId);
    return () => {
      unsubscribe();
      narrator.stop();
      worldMusic.stopLoop();
    };
  }, []);

  // Persist multi-profile store & sync 3-channel audio mixer whenever profilesStore changes
  useEffect(() => {
    saveProfilesStore(profilesStore);
    const m = progress.audioMixer;
    soundFX.muted = m.sfxMuted;
    soundFX.volume = m.sfxVolume;
    narrator.muted = m.narrationMuted;
    narrator.volume = m.narrationVolume;
    worldMusic.setMuted(m.musicMuted);
    worldMusic.setVolume(m.musicVolume);
  }, [profilesStore, progress.audioMixer]);

  // Auto-read level story when entering a new level if autoNarrate is enabled
  useEffect(() => {
    const blockedByOverlay =
      Boolean(levelTransition) ||
      Boolean(victoryInfo) ||
      showLevelMap ||
      showCodeBook ||
      showBugHunt ||
      showCertificates ||
      showWardrobe ||
      showDaily ||
      showAchievements ||
      showCreator ||
      showGuide ||
      showProfiles ||
      showIntroVideo;

    if (
      gameState !== 'playing' ||
      !progress.autoNarrate ||
      narrationMuted ||
      !narrationSupported ||
      blockedByOverlay
    ) {
      return;
    }

    const levelKey = `${playMode}-${currentLevel.id}`;
    if (lastAutoNarratedKeyRef.current === levelKey) return;
    lastAutoNarratedKeyRef.current = levelKey;

    const storyId = `story-${playMode}-${currentLevel.id}`;
    narrator.speak(storyId, `${currentLevel.title}. ${currentLevel.story}`);
  }, [
    gameState,
    playMode,
    currentLevel.id,
    currentLevel.title,
    currentLevel.story,
    progress.autoNarrate,
    narrationMuted,
    narrationSupported,
    levelTransition,
    victoryInfo,
    showLevelMap,
    showCodeBook,
    showBugHunt,
    showCertificates,
    showWardrobe,
    showDaily,
    showAchievements,
    showCreator,
    showGuide,
    showProfiles,
    showIntroVideo,
  ]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (stepMotionTimerRef.current !== null) {
      window.clearTimeout(stepMotionTimerRef.current);
      stepMotionTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const resetBoardForLevel = useCallback(
    (lvl: LevelDef, clearCode = false) => {
      clearTimer();
      narrator.stop();
      setIsRunning(false);
      setStepCursor(null);
      setCachedSim(null);
      setRunFrameIndex(0);
      setStepMotionOverride(null);
      setFailMessage(null);
      setVictoryInfo(null);
      setCurrentFrame(createInitialFrameForLevel(lvl));
      if (clearCode) {
        setProgram([]);
        setFunctionBody([]);
        setUndoStack([]);
        setActiveSection('main');
        setActiveTargetContainerId(null);
        setActiveTargetBranch('then');
        setShowHint(false);
      }
    },
    [clearTimer]
  );

  const pushUndoSnapshot = useCallback((currProgram: CodeBlock[], currFn: CodeBlock[]) => {
    setUndoStack((prev) => [
      ...prev.slice(-24),
      {
        program: cloneBlockTree(currProgram, 'u-main'),
        functionBody: cloneBlockTree(currFn, 'u-fn'),
      },
    ]);
  }, []);

  const handleUndo = useCallback(() => {
    if (isRunning) return;
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      soundFX.playTap();
      setFailMessage(null);
      setProgram(last.program);
      setFunctionBody(last.functionBody);
      setActiveTargetContainerId(null);
      setActiveTargetBranch('then');
      return prev.slice(0, -1);
    });
  }, [isRunning]);

  const handleCycleRunSpeed = useCallback(() => {
    soundFX.playTap();
    setRunSpeed((curr) => (curr === 'normal' ? 'slow' : curr === 'slow' ? 'fast' : 'normal'));
  }, []);

  const selectCampaignLevel = useCallback(
    (levelId: number, options?: { animateFrom?: number }) => {
      const target = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
      setPlayMode('campaign');
      setActiveCustomLevel(null);
      setCurrentLevelId(target.id);
      resetBoardForLevel(target, true);
      setShowLevelMap(false);
      setGameState('playing');
      if (options?.animateFrom && options.animateFrom !== target.id) {
        const transInfo = detectLevelTransitionInfo(options.animateFrom, target.id, LEVELS);
        if (transInfo.isWorldUnlock) {
          soundFX.playUnlock();
        }
        soundFX.playLevelTransition();
        setLevelTransition({ fromLevelId: options.animateFrom, toLevel: target });
      }
    },
    [resetBoardForLevel]
  );

  const launchDailyChallenge = useCallback(() => {
    soundFX.playTap();
    const dailyLvl = getDailyChallengeLevel(todayKey);
    setPlayMode('daily');
    setActiveCustomLevel(null);
    resetBoardForLevel(dailyLvl, true);
    setShowDaily(false);
    setShowLevelMap(false);
    setGameState('playing');
  }, [todayKey, resetBoardForLevel]);

  const launchCustomLevel = useCallback(
    (customLvl: CustomLevelDef) => {
      soundFX.playTap();
      setPlayMode('custom');
      setActiveCustomLevel(customLvl);
      setActiveBugChallenge(null);
      resetBoardForLevel(customLvl, true);
      setShowCreator(false);
      setShowLevelMap(false);
      setGameState('playing');
    },
    [resetBoardForLevel]
  );

  const launchBugHunt = useCallback(
    (challenge: BugHuntChallenge) => {
      soundFX.playTap();
      setPlayMode('bug_hunt');
      setActiveCustomLevel(null);
      setActiveBugChallenge(challenge);
      resetBoardForLevel(challenge.level, true);
      setProgram(cloneBlockTree(challenge.starterProgram, 'bh-main'));
      setFunctionBody(
        challenge.starterFunctionBody
          ? cloneBlockTree(challenge.starterFunctionBody, 'bh-fn')
          : []
      );
      setShowBugHunt(false);
      setShowLevelMap(false);
      setGameState('playing');
    },
    [resetBoardForLevel]
  );

  const handleRestoreBuggyCode = useCallback(() => {
    if (!activeBugChallenge) return;
    soundFX.playTap();
    resetBoardForLevel(activeBugChallenge.level, false);
    setProgram(cloneBlockTree(activeBugChallenge.starterProgram, 'bh-main'));
    setFunctionBody(
      activeBugChallenge.starterFunctionBody
        ? cloneBlockTree(activeBugChallenge.starterFunctionBody, 'bh-fn')
        : []
    );
    setActiveTargetContainerId(null);
    setActiveTargetBranch('then');
  }, [activeBugChallenge, resetBoardForLevel]);

  const handleOpenCertificates = useCallback((worldId?: WorldId) => {
    soundFX.playTap();
    narrator.stop();
    setCertificateWorldId(worldId ?? null);
    setShowCertificates(true);
  }, []);

  const handleUpdatePlayerName = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, playerName: name.slice(0, 40) }));
  }, []);

  const handleSaveAndPlayCustomLevel = useCallback(
    (customLvl: CustomLevelDef) => {
      setProgress((prev) => {
        const nextProgress: PlayerProgress = {
          ...prev,
          customLevels: [customLvl, ...prev.customLevels],
        };
        const ach = evaluateAchievements(nextProgress, todayKey);
        nextProgress.unlockedAchievements = ach.updated;
        if (ach.newlyUnlockedIds.length > 0) {
          soundFX.playUnlock();
        }
        return nextProgress;
      });
      launchCustomLevel(customLvl);
    },
    [todayKey, launchCustomLevel]
  );

  const handleDeleteCustomLevel = useCallback((customId: string) => {
    soundFX.playTap();
    setProgress((prev) => ({
      ...prev,
      customLevels: prev.customLevels.filter((c) => c.customId !== customId),
    }));
  }, []);

  // Keyboard shortcuts (Esc / P to pause/resume)
  useEffect(() => {
    const anyModal =
      showWardrobe ||
      showLevelMap ||
      showGuide ||
      showCodeBook ||
      showBugHunt ||
      showCertificates ||
      showAudioMixer ||
      showMobileHudMenu ||
      showDaily ||
      showAchievements ||
      showCreator;
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModal) {
        if (e.key === 'Escape') {
          narrator.stop();
          setShowWardrobe(false);
          setShowLevelMap(false);
          setShowGuide(false);
          setShowCodeBook(false);
          setShowBugHunt(false);
          setShowCertificates(false);
          setShowAudioMixer(false);
          setShowMobileHudMenu(false);
          setShowDaily(false);
          setShowAchievements(false);
          setShowCreator(false);
        }
        return;
      }
      if (gameState === 'playing' && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        clearTimer();
        narrator.stop();
        setIsRunning(false);
        setGameState('paused');
      } else if (gameState === 'paused' && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        setGameState('playing');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    showWardrobe,
    showLevelMap,
    showGuide,
    showCodeBook,
    showBugHunt,
    showCertificates,
    showAudioMixer,
    showMobileHudMenu,
    showDaily,
    showAchievements,
    showCreator,
    clearTimer,
  ]);

  const handleChangeAudioMixer = useCallback((nextMixer: AudioMixerSettings) => {
    worldMusic.unlock();
    if (nextMixer.narrationMuted || nextMixer.narrationVolume <= 0) {
      narrator.stop();
    }
    const allMuted =
      (nextMixer.musicMuted || nextMixer.musicVolume <= 0) &&
      (nextMixer.sfxMuted || nextMixer.sfxVolume <= 0) &&
      (nextMixer.narrationMuted || nextMixer.narrationVolume <= 0);
    setProgress((prev) => ({
      ...prev,
      muted: allMuted,
      audioMixer: nextMixer,
    }));
  }, []);

  const handleToggleAutoNarrate = useCallback(() => {
    soundFX.playTap();
    setProgress((prev) => {
      const nextAuto = !prev.autoNarrate;
      if (!nextAuto) {
        narrator.stop();
      } else {
        lastAutoNarratedKeyRef.current = null;
      }
      return { ...prev, autoNarrate: nextAuto };
    });
  }, []);

  const handleSpeakText = useCallback((id: string, text: string) => {
    narrator.toggleSpeak(id, text);
  }, []);

  const handleStopSpeaking = useCallback(() => {
    narrator.stop();
  }, []);

  const handleEquip = useCallback((slot: AccessorySlot, itemId: string | null) => {
    soundFX.playTap();
    setProgress((prev) => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [slot]: itemId,
      },
    }));
  }, []);

  const handleEquipById = useCallback((itemId: string) => {
    const item = ACCESSORIES.find((a) => a.id === itemId);
    if (!item) return;
    soundFX.playTap();
    setProgress((prev) => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [item.slot]: item.id,
      },
    }));
  }, []);

  const handleEquipPet = useCallback((petId: PetId | null) => {
    soundFX.playTap();
    setProgress((prev) => ({
      ...prev,
      equippedPet: petId,
    }));
  }, []);

  const handleSelectContainer = useCallback(
    (id: string | null, branch: 'then' | 'else' = 'then') => {
      setActiveTargetContainerId(id);
      setActiveTargetBranch(id ? branch : 'then');
    },
    []
  );

  const handleAddBlock = useCallback(
    (type: BlockType) => {
      pushUndoSnapshot(program, functionBody);
      soundFX.playBlockSnap();
      setFailMessage(null);
      const isContainer = isContainerBlockType(type);
      const newBlock: CodeBlock = {
        id: makeBlockId(),
        type,
        count: type === 'loop' ? 3 : undefined,
        children: isContainer ? [] : undefined,
        elseChildren: type === 'if_else' ? [] : undefined,
      };

      const targetIsFn =
        type !== 'call_fn' &&
        (activeTargetContainerId
          ? containsBlockId(functionBody, activeTargetContainerId)
          : activeSection === 'fn' && Boolean(currentLevel.supportsFunction));

      if (type === 'call_fn' && activeSection === 'fn') {
        setActiveSection('main');
        if (activeTargetContainerId && containsBlockId(functionBody, activeTargetContainerId)) {
          setActiveTargetContainerId(null);
          setActiveTargetBranch('then');
        }
      }

      if (targetIsFn) {
        setFunctionBody((prev) => {
          const res = addBlockRecursive(
            prev,
            activeTargetContainerId,
            newBlock,
            activeTargetBranch
          );
          return res.inserted ? res.updated : [...prev, newBlock];
        });
      } else {
        setProgram((prev) => {
          const res = addBlockRecursive(
            prev,
            activeTargetContainerId,
            newBlock,
            activeTargetBranch
          );
          return res.inserted ? res.updated : [...prev, newBlock];
        });
      }

      if (isContainer) {
        setActiveTargetContainerId(newBlock.id);
        setActiveTargetBranch('then');
      }
    },
    [
      activeTargetContainerId,
      activeTargetBranch,
      activeSection,
      currentLevel.supportsFunction,
      program,
      functionBody,
      pushUndoSnapshot,
    ]
  );

  const handleInsertBlockAt = useCallback(
    (type: BlockType, target: DropTarget) => {
      pushUndoSnapshot(program, functionBody);
      soundFX.playBlockSnap();
      setFailMessage(null);
      const isContainer = isContainerBlockType(type);
      const newBlock: CodeBlock = {
        id: makeBlockId(),
        type,
        count: type === 'loop' ? 3 : undefined,
        children: isContainer ? [] : undefined,
        elseChildren: type === 'if_else' ? [] : undefined,
      };
      const isFnTarget =
        target.parentId === 'fn_root' ||
        (target.parentId !== null && containsBlockId(functionBody, target.parentId));
      const normalizedTarget: DropTarget = {
        parentId: target.parentId === 'fn_root' ? null : target.parentId,
        branch: target.branch,
        index: target.index,
      };

      if (isFnTarget) {
        setFunctionBody((prev) => insertBlockAt(prev, newBlock, normalizedTarget));
      } else {
        setProgram((prev) => insertBlockAt(prev, newBlock, normalizedTarget));
      }
      if (isContainer) {
        setActiveTargetContainerId(newBlock.id);
        setActiveTargetBranch('then');
      }
    },
    [program, functionBody, pushUndoSnapshot]
  );

  const handleMoveBlockTo = useCallback(
    (draggedId: string, target: DropTarget) => {
      pushUndoSnapshot(program, functionBody);
      soundFX.playBlockSnap();
      setFailMessage(null);
      const fromFn = containsBlockId(functionBody, draggedId);
      const toFn =
        target.parentId === 'fn_root' ||
        (target.parentId !== null && containsBlockId(functionBody, target.parentId));
      const normalizedTarget: DropTarget = {
        parentId: target.parentId === 'fn_root' ? null : target.parentId,
        branch: target.branch,
        index: target.index,
      };

      if (fromFn === toFn) {
        if (fromFn) {
          setFunctionBody((prev) => moveExistingBlockTo(prev, draggedId, normalizedTarget));
        } else {
          setProgram((prev) => moveExistingBlockTo(prev, draggedId, normalizedTarget));
        }
        return;
      }

      const sourceList = fromFn ? functionBody : program;
      const extracted = findBlockById(sourceList, draggedId);
      if (!extracted) return;

      if (fromFn) {
        setFunctionBody((prev) => removeBlockRecursive(prev, draggedId));
        setProgram((prev) => insertBlockAt(prev, extracted, normalizedTarget));
      } else {
        setProgram((prev) => removeBlockRecursive(prev, draggedId));
        setFunctionBody((prev) => insertBlockAt(prev, extracted, normalizedTarget));
      }
    },
    [functionBody, program, pushUndoSnapshot]
  );

  const handleRemoveBlock = useCallback(
    (id: string) => {
      pushUndoSnapshot(program, functionBody);
      soundFX.playBlockDelete();
      setFailMessage(null);
      if (activeTargetContainerId === id) {
        setActiveTargetContainerId(null);
      }
      setProgram((prev) => removeBlockRecursive(prev, id));
      setFunctionBody((prev) => removeBlockRecursive(prev, id));
    },
    [activeTargetContainerId, program, functionBody, pushUndoSnapshot]
  );

  const handleMoveBlock = useCallback(
    (id: string, delta: -1 | 1) => {
      pushUndoSnapshot(program, functionBody);
      soundFX.playBlockSnap();
      setProgram((prev) => moveBlockRecursive(prev, id, delta));
      setFunctionBody((prev) => moveBlockRecursive(prev, id, delta));
    },
    [program, functionBody, pushUndoSnapshot]
  );

  const handleUpdateLoopCount = useCallback(
    (id: string, count: number) => {
      pushUndoSnapshot(program, functionBody);
      soundFX.playLoopTick(count >= 3);
      setProgram((prev) => updateLoopRecursive(prev, id, count));
      setFunctionBody((prev) => updateLoopRecursive(prev, id, count));
    },
    [program, functionBody, pushUndoSnapshot]
  );

  const playFrameSound = (frame: SimFrame, prevFrame: SimFrame | null) => {
    if (frame.action === 'win') {
      if (playMode === 'bug_hunt') {
        soundFX.playBugFixed();
      } else {
        soundFX.playWin();
      }
      return;
    }
    if (frame.action === 'splash') {
      soundFX.playSplash();
      return;
    }
    if (frame.action === 'bump') {
      soundFX.playBump();
      return;
    }
    if (frame.action === 'switch') {
      soundFX.playSwitch();
      return;
    }
    if (frame.action === 'teleport') {
      soundFX.playTeleport();
    } else if (frame.action === 'slide') {
      soundFX.playSlide();
    } else if (frame.action === 'jump') {
      soundFX.playJump();
    } else if (frame.action === 'turn') {
      soundFX.playTurn();
    } else if (frame.action === 'move') {
      soundFX.playMove();
    }
    if (prevFrame && frame.collectedGems.length > prevFrame.collectedGems.length) {
      soundFX.playGem(frame.collectedGems.length);
    }
  };

  const finalizeVictory = useCallback(
    (sim: SimResult, wonProgram: CodeBlock[]) => {
      setProgress((prev) => {
        const oldStars = getTotalStars(prev);
        const oldStage = getEvolutionStage(oldStars).stage;
        const oldUnlocked = new Set(prev.unlockedAccessories);
        const oldPets = new Set(prev.unlockedPets);

        let nextProgress: PlayerProgress = { ...prev };
        let completedWorldId: WorldId | null = null;
        let unlockedWorldId: WorldId | null = null;

        if (playMode === 'daily') {
          nextProgress.daily = recordDailyCompletion(prev.daily, todayKey);
        } else if (playMode === 'bug_hunt' && activeBugChallenge) {
          const prevBug = prev.completedBugHunts?.[activeBugChallenge.id];
          nextProgress = {
            ...nextProgress,
            completedBugHunts: {
              ...(prev.completedBugHunts ?? {}),
              [activeBugChallenge.id]: {
                fixedAt: prevBug?.fixedAt ?? todayKey,
                bestBlocks: prevBug
                  ? Math.min(prevBug.bestBlocks, sim.blockCount)
                  : sim.blockCount,
              },
            },
          };
        } else if (playMode === 'campaign') {
          const prevRec = prev.completedLevels[currentLevel.id];
          const bestStars = Math.max(prevRec?.stars ?? 0, sim.starsEarned) as 0 | 1 | 2 | 3;
          const bestBlocks = prevRec
            ? Math.min(prevRec.bestBlocks, sim.blockCount)
            : sim.blockCount;

          const worldLevels = LEVELS.filter((l) => l.world === currentLevel.world);
          const wasWorldComplete = worldLevels.every(
            (l) => (prev.completedLevels[l.id]?.stars ?? 0) > 0
          );

          const nextHighest = Math.min(
            LEVELS.length,
            Math.max(prev.highestUnlockedLevel, currentLevel.id + 1)
          );
          const advancedFrontier = nextHighest > prev.highestUnlockedLevel;

          nextProgress = {
            ...nextProgress,
            completedLevels: {
              ...prev.completedLevels,
              [currentLevel.id]: { stars: bestStars, bestBlocks },
            },
            highestUnlockedLevel: nextHighest,
          };

          const isNowWorldComplete = worldLevels.every(
            (l) => (nextProgress.completedLevels[l.id]?.stars ?? 0) > 0
          );
          if (!wasWorldComplete && isNowWorldComplete) {
            completedWorldId = currentLevel.world;
          }

          if (currentLevel.id < LEVELS.length) {
            const transInfo = detectLevelTransitionInfo(
              currentLevel.id,
              currentLevel.id + 1,
              LEVELS
            );
            if (advancedFrontier || transInfo.isWorldUnlock) {
              if (transInfo.isWorldUnlock && transInfo.unlockedWorldId) {
                unlockedWorldId = transInfo.unlockedWorldId;
              }
              setRecentMapUnlock({
                id: mapUnlockSeqRef.current++,
                fromLevelId: currentLevel.id,
                toLevelId: currentLevel.id + 1,
                unlockedWorldId: transInfo.isWorldUnlock ? transInfo.unlockedWorldId : null,
                earnedStars: sim.starsEarned,
              });
            }
          }
        }

        const updatedUnlocked = computeUnlockedAccessories(nextProgress);
        const updatedPets = computeUnlockedPets(nextProgress);
        nextProgress.unlockedAccessories = updatedUnlocked;
        nextProgress.unlockedPets = updatedPets;

        const ach = evaluateAchievements(nextProgress, todayKey, { wonProgram });
        nextProgress.unlockedAchievements = ach.updated;

        const newStars = getTotalStars(nextProgress);
        const newStage = getEvolutionStage(newStars).stage;
        const newlyUnlockedIds = updatedUnlocked.filter((id) => !oldUnlocked.has(id));
        const newlyUnlockedPets = updatedPets.filter((id) => !oldPets.has(id));

        if (
          newlyUnlockedIds.length > 0 ||
          newlyUnlockedPets.length > 0 ||
          ach.newlyUnlockedIds.length > 0 ||
          newStage > oldStage ||
          Boolean(unlockedWorldId)
        ) {
          soundFX.playUnlock();
        }

        setVictoryInfo({
          mode: playMode,
          dailyStreak: nextProgress.daily.currentStreak,
          result: sim,
          evolvedNow: newStage > oldStage,
          newlyUnlockedIds,
          newlyUnlockedPets,
          newlyUnlockedAchievements: ach.newlyUnlockedIds,
          completedWorldId,
          unlockedWorldId,
        });
        setGameState('gameover');

        return nextProgress;
      });
    },
    [playMode, todayKey, currentLevel.id, currentLevel.world, activeBugChallenge]
  );

  const heroMotionState: HeroMotionState = useMemo(() => {
    if (stepMotionOverride) return stepMotionOverride;
    if (currentFrame.action === 'win') return 'win';
    if (currentFrame.action === 'jump') return 'jump';
    if (currentFrame.action === 'slide') return 'run';
    if (isRunning && currentFrame.action === 'move') {
      const prevAction = cachedSim?.frames[runFrameIndex - 1]?.action;
      const nextAction = cachedSim?.frames[runFrameIndex + 1]?.action;
      if (
        prevAction === 'move' ||
        prevAction === 'slide' ||
        nextAction === 'move' ||
        nextAction === 'slide'
      ) {
        return 'run';
      }
      return 'walk';
    }
    return 'idle';
  }, [stepMotionOverride, currentFrame.action, isRunning, cachedSim, runFrameIndex]);

  const handleRun = useCallback(() => {
    if (program.length === 0) return;
    clearTimer();
    narrator.stop();
    soundFX.playRunStart();
    setFailMessage(null);
    setStepCursor(null);
    setStepMotionOverride(null);

    const sim = simulateProgram(currentLevel, program, functionBody);
    setCachedSim(sim);
    setIsRunning(true);
    setRunFrameIndex(0);
    setCurrentFrame(sim.frames[0]);

    let idx = 1;
    const advance = () => {
      if (idx >= sim.frames.length) {
        setIsRunning(false);
        if (sim.outcome === 'win') {
          finalizeVictory(sim, program);
        } else {
          setRunFrameIndex(0);
          setFailMessage(sim.failReason ?? 'נסו לשנות את הקוד!');
        }
        return;
      }

      const frame = sim.frames[idx];
      const prevFrame = sim.frames[idx - 1];
      setRunFrameIndex(idx);
      setCurrentFrame(frame);
      playFrameSound(frame, prevFrame);
      idx += 1;

      const stepDelayMs = runSpeed === 'slow' ? 540 : runSpeed === 'fast' ? 170 : 340;
      timerRef.current = window.setTimeout(advance, stepDelayMs);
    };

    if (sim.frames.length <= 1) {
      setIsRunning(false);
      setFailMessage(sim.failReason ?? 'הוסיפו פקודות כדי לזוז!');
      return;
    }

    const firstDelayMs = runSpeed === 'slow' ? 300 : runSpeed === 'fast' ? 120 : 220;
    timerRef.current = window.setTimeout(advance, firstDelayMs);
  }, [program, functionBody, currentLevel, clearTimer, finalizeVictory, runSpeed]);

  const handleStep = useCallback(() => {
    if (program.length === 0 || isRunning) return;
    setFailMessage(null);

    const sim = cachedSim ?? simulateProgram(currentLevel, program, functionBody);
    if (!cachedSim) setCachedSim(sim);

    const nextIdx = (stepCursor ?? 0) + 1;
    if (nextIdx >= sim.frames.length) {
      if (sim.outcome === 'win') {
        finalizeVictory(sim, program);
      } else {
        setFailMessage(sim.failReason ?? 'התוכנית הסתיימה! לחצו על איפוס כדי לנסות שוב.');
      }
      return;
    }

    const frame = sim.frames[nextIdx];
    const prevFrame = sim.frames[nextIdx - 1];
    setRunFrameIndex(nextIdx);
    setCurrentFrame(frame);
    setStepCursor(nextIdx);
    playFrameSound(frame, prevFrame);

    if (frame.action === 'move' || frame.action === 'slide' || frame.action === 'jump') {
      const transient: HeroMotionState =
        frame.action === 'slide' ? 'run' : frame.action === 'jump' ? 'jump' : 'walk';
      setStepMotionOverride(transient);
      if (stepMotionTimerRef.current !== null) {
        window.clearTimeout(stepMotionTimerRef.current);
      }
      stepMotionTimerRef.current = window.setTimeout(() => {
        setStepMotionOverride(null);
      }, 340);
    } else {
      setStepMotionOverride(null);
    }

    if (nextIdx === sim.frames.length - 1) {
      if (sim.outcome === 'win') {
        timerRef.current = window.setTimeout(() => finalizeVictory(sim, program), 320);
      } else {
        setFailMessage(sim.failReason ?? 'נסו לשנות את הפקודות!');
      }
    }
  }, [program, functionBody, isRunning, cachedSim, stepCursor, currentLevel, finalizeVictory]);

  const handleStop = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    setStepCursor(null);
    setCachedSim(null);
    setRunFrameIndex(0);
    setStepMotionOverride(null);
    setCurrentFrame(createInitialFrameForLevel(currentLevel));
  }, [clearTimer, currentLevel]);

  // If program or function changes while stepping, clear step cache
  useEffect(() => {
    setCachedSim(null);
    setStepCursor(null);
    setRunFrameIndex(0);
  }, [program, functionBody]);

  const handleFinishIntroVideo = useCallback(() => {
    soundFX.playTap();
    setShowIntroVideo(false);
    setIntroIsFirstTime(false);
    setProgress((prev) =>
      prev.hasSeenIntroVideo ? prev : { ...prev, hasSeenIntroVideo: true }
    );
  }, [setProgress]);

  const handleToggleIntroMusic = useCallback(() => {
    worldMusic.unlock();
    setProgress((prev) => ({
      ...prev,
      audioMixer: {
        ...prev.audioMixer,
        musicMuted: !prev.audioMixer.musicMuted,
      },
    }));
  }, [setProgress]);

  const applyProfileSwitchState = useCallback(
    (nextStore: ProfilesStore, openIntroIfNew: boolean) => {
      clearTimer();
      narrator.stop();
      setIsRunning(false);
      setVictoryInfo(null);
      setLevelTransition(null);
      setShowAudioMixer(false);

      const nextActive = getActiveProfile(nextStore);
      const targetLvlId = Math.min(
        LEVELS.length,
        Math.max(1, nextActive.progress.highestUnlockedLevel)
      );
      const targetLvl = LEVELS.find((l) => l.id === targetLvlId) ?? LEVELS[0];
      setPlayMode('campaign');
      setActiveCustomLevel(null);
      setActiveBugChallenge(null);
      setCurrentLevelId(targetLvl.id);
      resetBoardForLevel(targetLvl, true);

      if (openIntroIfNew && !nextActive.progress.hasSeenIntroVideo) {
        setIntroIsFirstTime(true);
        setShowIntroVideo(true);
      }
    },
    [clearTimer, resetBoardForLevel]
  );

  const handleSelectProfile = useCallback(
    (profileId: string) => {
      soundFX.playTap();
      const nextStore = switchProfile(profilesStore, profileId);
      setProfilesStore(nextStore);
      setShowProfiles(false);
      applyProfileSwitchState(nextStore, false);
    },
    [profilesStore, applyProfileSwitchState]
  );

  const handleCreateProfile = useCallback(
    (name: string, color: ProfileAvatarColor): string | null => {
      const res = addProfile(profilesStore, name, color);
      if (res.error || !res.created) {
        return res.error ?? 'לא ניתן ליצור פרופיל חדש.';
      }
      soundFX.playGem(1);
      setProfilesStore(res.store);
      setShowProfiles(false);
      applyProfileSwitchState(res.store, true);
      return null;
    },
    [profilesStore, applyProfileSwitchState]
  );

  const handleUpdateProfileMeta = useCallback(
    (profileId: string, name: string, color: ProfileAvatarColor) => {
      soundFX.playTap();
      setProfilesStore((prev) => updateProfileMeta(prev, profileId, { name, avatarColor: color }));
    },
    []
  );

  const handleDeleteProfile = useCallback(
    (profileId: string) => {
      soundFX.playBlockDelete();
      const wasActive = profileId === profilesStore.activeProfileId;
      const res = deleteProfile(profilesStore, profileId);
      if (!res.deleted) return;
      setProfilesStore(res.store);
      if (wasActive) {
        applyProfileSwitchState(res.store, false);
      }
    },
    [profilesStore, applyProfileSwitchState]
  );

  const activeProfileTheme = useMemo(
    () => getProfileColorTheme(activeProfile.avatarColor),
    [activeProfile.avatarColor]
  );

  const renderSharedModals = () => (
    <>
      {showWardrobe && (
        <HeroWardrobeModal
          evolution={evolution}
          totalStars={totalStars}
          unlockedAccessories={progress.unlockedAccessories}
          equipped={progress.equipped}
          unlockedPets={progress.unlockedPets}
          equippedPet={progress.equippedPet}
          onEquip={handleEquip}
          onEquipPet={handleEquipPet}
          onClose={() => setShowWardrobe(false)}
        />
      )}

      {showDaily && (
        <DailyChallengeModal
          daily={progress.daily}
          todayKey={todayKey}
          onPlayDaily={launchDailyChallenge}
          onClose={() => setShowDaily(false)}
        />
      )}

      {showAchievements && (
        <AchievementsModal
          unlockedAchievements={progress.unlockedAchievements}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showCreator && (
        <LevelCreatorModal
          customLevels={progress.customLevels}
          onSaveAndPlay={handleSaveAndPlayCustomLevel}
          onPlayExisting={launchCustomLevel}
          onDeleteCustomLevel={handleDeleteCustomLevel}
          onClose={() => setShowCreator(false)}
        />
      )}

      {showCodeBook && (
        <CodeBookModal
          highestUnlockedLevel={progress.highestUnlockedLevel}
          narrationSupported={narrationSupported}
          muted={narrationMuted}
          speakingId={speakingId}
          onSpeak={handleSpeakText}
          onStopSpeaking={handleStopSpeaking}
          onClose={() => setShowCodeBook(false)}
        />
      )}

      {showBugHunt && (
        <BugHuntModal
          completedBugHunts={progress.completedBugHunts ?? {}}
          onStartChallenge={launchBugHunt}
          onClose={() => setShowBugHunt(false)}
        />
      )}

      {showCertificates && (
        <CertificateModal
          progress={progress}
          initialWorldId={certificateWorldId}
          onUpdatePlayerName={handleUpdatePlayerName}
          onClose={() => setShowCertificates(false)}
        />
      )}

      {showProfiles && (
        <ProfilesModal
          profiles={profilesStore.profiles}
          activeProfileId={profilesStore.activeProfileId}
          onSelectProfile={handleSelectProfile}
          onCreateProfile={handleCreateProfile}
          onUpdateProfile={handleUpdateProfileMeta}
          onDeleteProfile={handleDeleteProfile}
          onClose={() => setShowProfiles(false)}
        />
      )}

      {showIntroVideo && (
        <IntroVideoModal
          isFirstTime={introIsFirstTime}
          musicMuted={progress.audioMixer.musicMuted || progress.audioMixer.musicVolume <= 0}
          onToggleMusicMute={handleToggleIntroMusic}
          onFinish={handleFinishIntroVideo}
        />
      )}
    </>
  );

  if (gameState === 'title') {
    const anyModal =
      showWardrobe ||
      showGuide ||
      showCodeBook ||
      showBugHunt ||
      showCertificates ||
      showAudioMixer ||
      showDaily ||
      showAchievements ||
      showCreator ||
      showProfiles ||
      showIntroVideo;

    return (
      <>
        <TitleScreen
          evolution={evolution}
          equipped={progress.equipped}
          equippedPet={progress.equippedPet}
          totalStars={totalStars}
          highestUnlockedLevel={progress.highestUnlockedLevel}
          dailyStreak={effectiveStreak}
          dailyCompletedToday={dailyDoneToday}
          achievementCount={achievementCount}
          totalAchievements={ACHIEVEMENTS.length}
          fixedBugsCount={fixedBugsCount}
          totalBugsCount={BUG_HUNT_CHALLENGES.length}
          activeProfileName={activeProfile.name}
          activeProfileColor={activeProfile.avatarColor}
          profileCount={profilesStore.profiles.length}
          mixer={progress.audioMixer}
          mixerOpen={showAudioMixer}
          narrationSupported={narrationSupported}
          autoNarrate={progress.autoNarrate}
          modalOpen={anyModal}
          onStart={() => {
            soundFX.playTap();
            setPlayMode('campaign');
            setActiveCustomLevel(null);
            setActiveBugChallenge(null);
            const lvl = LEVELS.find((l) => l.id === currentLevelId) ?? LEVELS[0];
            resetBoardForLevel(lvl, false);
            setGameState('playing');
          }}
          onOpenWardrobe={() => {
            soundFX.playTap();
            setShowWardrobe(true);
          }}
          onOpenGuide={() => {
            soundFX.playTap();
            setShowGuide(true);
          }}
          onOpenIntroVideo={() => {
            soundFX.playTap();
            narrator.stop();
            setIntroIsFirstTime(false);
            setShowIntroVideo(true);
          }}
          onOpenProfiles={() => {
            soundFX.playTap();
            narrator.stop();
            setShowProfiles(true);
          }}
          onOpenCodeBook={() => {
            soundFX.playTap();
            narrator.stop();
            setShowCodeBook(true);
          }}
          onOpenBugHunt={() => {
            soundFX.playTap();
            narrator.stop();
            setShowBugHunt(true);
          }}
          onOpenCertificates={() => handleOpenCertificates()}
          onOpenDaily={() => {
            soundFX.playTap();
            setShowDaily(true);
          }}
          onOpenAchievements={() => {
            soundFX.playTap();
            setShowAchievements(true);
          }}
          onOpenCreator={() => {
            soundFX.playTap();
            setShowCreator(true);
          }}
          onToggleMixer={() => setShowAudioMixer((o) => !o)}
          onCloseMixer={() => setShowAudioMixer(false)}
          onChangeMixer={handleChangeAudioMixer}
          onToggleAutoNarrate={handleToggleAutoNarrate}
          onTestSfx={() => soundFX.playBlockSnap()}
        />

        {renderSharedModals()}

        {showGuide && (
          <GameGuideModal
            onClose={() => setShowGuide(false)}
            onWatchIntroVideo={() => {
              soundFX.playTap();
              setShowGuide(false);
              setIntroIsFirstTime(false);
              setShowIntroVideo(true);
            }}
            onStartPlaying={() => {
              soundFX.playTap();
              setShowGuide(false);
              setPlayMode('campaign');
              const lvl = LEVELS.find((l) => l.id === currentLevelId) ?? LEVELS[0];
              resetBoardForLevel(lvl, false);
              setGameState('playing');
            }}
          />
        )}
      </>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-sky-100 animate-screen-enter">
      {/* Compact Perimeter Game HUD Bar */}
      <header className="relative z-40 shrink-0 h-16 px-3 sm:px-6 bg-white border-b-2 border-sky-200 flex items-center justify-between gap-2 shadow-xs">
        {/* Right side (RTL start): Level Map, Active Profile Chip & Title */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playTap();
              setShowLevelMap(true);
            }}
            className="h-11 px-3.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Map className="w-5 h-5 text-sky-700" />
            <span>
              {playMode === 'daily'
                ? 'אתגר יומי'
                : playMode === 'custom'
                ? 'מפה אישית'
                : playMode === 'bug_hunt'
                ? 'בלש קוד'
                : `שלב ${currentLevel.id}`}
            </span>
          </button>

          <button
            type="button"
            data-testid="hud-profiles-btn"
            onClick={() => {
              soundFX.playTap();
              narrator.stop();
              setShowProfiles(true);
            }}
            title={`פרופיל פעיל: ${activeProfile.name} — לחצו להחלפת שחקן`}
            className="hidden sm:flex h-11 px-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span
              className={`w-7 h-7 rounded-xl ${activeProfileTheme.bgClass} text-white font-display font-bold text-xs flex items-center justify-center shrink-0`}
            >
              {activeProfile.name.trim().charAt(0) || 'ק'}
            </span>
            <span className="hidden lg:inline font-bold text-xs text-slate-800 max-w-[84px] truncate">
              {activeProfile.name}
            </span>
          </button>

          <div className="min-w-0 hidden sm:block">
            <h1 className="font-display font-bold text-base sm:text-xl text-slate-900 truncate">
              {currentLevel.title}
            </h1>
            <div className="text-xs text-slate-500 font-medium truncate">
              {playMode === 'custom'
                ? 'מפת יוצר אישית'
                : playMode === 'bug_hunt'
                ? 'מצב מצא את הבאג'
                : WORLDS[currentLevel.world].name}
            </div>
          </div>
        </div>

        {/* Left side (RTL end): Responsive HUD tools — zero overlaps on mobile */}
        <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            data-testid="hud-bughunt-btn"
            onClick={() => {
              soundFX.playTap();
              narrator.stop();
              setShowBugHunt(true);
            }}
            aria-label="מצא את הבאג"
            title="מצב בלש קוד — מצא את הבאג"
            className="hidden md:flex h-11 px-2.5 sm:px-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold text-xs sm:text-sm items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Bug className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600" />
            <span className="hidden xl:inline">מצא את הבאג</span>
          </button>

          <button
            type="button"
            data-testid="hud-codebook-btn"
            onClick={() => {
              soundFX.playTap();
              narrator.stop();
              setShowCodeBook(true);
            }}
            aria-label="ספר הקוד של קודי"
            title="ספר הקוד המאויר"
            className="hidden md:flex h-11 px-2.5 sm:px-3 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-bold text-xs sm:text-sm items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookMarked className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
            <span className="hidden xl:inline">ספר הקוד</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playTap();
              setShowDaily(true);
            }}
            aria-label="אתגר יומי"
            className="hidden md:flex h-11 px-2.5 sm:px-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 font-bold text-xs sm:text-sm items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
            <span className="hidden lg:inline">אתגר יומי</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playTap();
              setShowAchievements(true);
            }}
            aria-label="לוח הישגים"
            className="hidden md:flex w-11 h-11 rounded-2xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-700 items-center justify-center cursor-pointer"
          >
            <Trophy className="w-5 h-5 text-amber-500" />
          </button>

          <div
            className="h-11 px-2.5 sm:px-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-1 font-display font-bold text-amber-700 tabular-nums shrink-0"
            title="סך הכוכבים שנצברו"
          >
            <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 fill-amber-400" />
            <span>{totalStars}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.playTap();
              setShowWardrobe(true);
            }}
            aria-label="התאמה אישית של הגיבור"
            className="hidden md:flex h-11 px-3 rounded-2xl bg-violet-100 hover:bg-violet-200 text-violet-900 font-bold text-sm items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Shirt className="w-5 h-5 text-violet-700" />
            <span className="hidden xl:inline">{evolution.title}</span>
          </button>

          <AudioMixerPopover
            open={showAudioMixer}
            onToggleOpen={() => {
              setShowMobileHudMenu(false);
              setShowAudioMixer((o) => !o);
            }}
            onClose={() => setShowAudioMixer(false)}
            mixer={progress.audioMixer}
            activeTrackId={activeMusicTrackId}
            narrationSupported={narrationSupported}
            autoNarrate={progress.autoNarrate}
            onChangeMixer={handleChangeAudioMixer}
            onToggleAutoNarrate={handleToggleAutoNarrate}
            onTestSfx={() => soundFX.playBlockSnap()}
            buttonVariant="hud"
          />

          {/* Compact Mobile Tools Popover Button (< md) */}
          <button
            type="button"
            data-testid="mobile-hud-menu-btn"
            onClick={() => {
              soundFX.playTap();
              setShowAudioMixer(false);
              setShowMobileHudMenu((o) => !o);
            }}
            aria-label="כלים נוספים"
            aria-expanded={showMobileHudMenu}
            className={`relative z-50 md:hidden w-11 h-11 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors ${
              showMobileHudMenu
                ? 'bg-sky-600 border-sky-700 text-white'
                : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
          </button>

          {showMobileHudMenu && (
            <>
              <div
                className="fixed inset-0 z-40 md:hidden"
                onClick={() => setShowMobileHudMenu(false)}
              />
              <div
                data-testid="mobile-hud-menu-popover"
                className="md:hidden absolute left-0 top-14 z-50 w-64 rounded-3xl bg-white shadow-2xl border-2 border-sky-200 p-3 grid grid-cols-2 gap-2 animate-pop-in"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    narrator.stop();
                    setShowMobileHudMenu(false);
                    setShowBugHunt(true);
                  }}
                  className="h-12 px-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Bug className="w-4 h-4 text-rose-600 shrink-0" />
                  מצא את הבאג
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    narrator.stop();
                    setShowMobileHudMenu(false);
                    setShowCodeBook(true);
                  }}
                  className="h-12 px-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookMarked className="w-4 h-4 text-indigo-600 shrink-0" />
                  ספר הקוד
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    setShowMobileHudMenu(false);
                    setShowDaily(true);
                  }}
                  className="h-12 px-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                  אתגר יומי
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    setShowMobileHudMenu(false);
                    setShowAchievements(true);
                  }}
                  className="h-12 px-2.5 rounded-2xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  הישגים
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    setShowMobileHudMenu(false);
                    setShowWardrobe(true);
                  }}
                  className="h-12 px-2.5 rounded-2xl bg-violet-100 hover:bg-violet-200 text-violet-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Shirt className="w-4 h-4 text-violet-700 shrink-0" />
                  ציוד וחיות
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    narrator.stop();
                    setShowMobileHudMenu(false);
                    setShowProfiles(true);
                  }}
                  className="h-12 px-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-slate-700 shrink-0" />
                  פרופילים
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              clearTimer();
              narrator.stop();
              setShowMobileHudMenu(false);
              setIsRunning(false);
              setGameState('paused');
            }}
            aria-label="השהה משחק"
            className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Playfield + Coding Workspace (Tablet md+ puts CodingWorkspace on Right, Board on Left) */}
      <main className="flex-1 min-h-0 p-2.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 overflow-y-auto md:overflow-hidden">
        {/* Game Board (Top on mobile, Left side on Tablet & Desktop in RTL) */}
        <section className="order-1 md:order-2 md:col-span-6 lg:col-span-7 shrink-0 md:h-full md:min-h-0">
          <GameBoard
            level={currentLevel}
            frame={currentFrame}
            evolution={evolution}
            equipped={progress.equipped}
            equippedPet={progress.equippedPet}
            motionState={heroMotionState}
            isRunning={isRunning}
            failMessage={failMessage}
            narrationSupported={narrationSupported}
            muted={narrationMuted}
            isSpeakingStory={speakingId === `story-${playMode}-${currentLevel.id}`}
            onNarrateStory={() =>
              handleSpeakText(
                `story-${playMode}-${currentLevel.id}`,
                failMessage ? failMessage : `${currentLevel.title}. ${currentLevel.story}`
              )
            }
          />
        </section>

        {/* Visual Block-Coding Workspace (Right side on Tablet & Desktop in RTL) */}
        <section className="order-2 md:order-1 md:col-span-6 lg:col-span-5 min-h-[380px] md:h-full">
          <CodingWorkspace
            level={currentLevel}
            program={program}
            functionBody={functionBody}
            activeSection={activeSection}
            activeTargetContainerId={activeTargetContainerId}
            activeTargetBranch={activeTargetBranch}
            activeBlockId={currentFrame.activeBlockId}
            isRunning={isRunning}
            showHint={showHint}
            onSelectSection={(sec) => {
              soundFX.playTap();
              setActiveSection(sec);
            }}
            onSelectContainer={handleSelectContainer}
            onAddBlock={handleAddBlock}
            onInsertBlockAt={handleInsertBlockAt}
            onMoveBlockTo={handleMoveBlockTo}
            onRemoveBlock={handleRemoveBlock}
            onMoveBlock={handleMoveBlock}
            onUpdateLoopCount={handleUpdateLoopCount}
            onClearProgram={() => {
              pushUndoSnapshot(program, functionBody);
              soundFX.playBlockDelete();
              setProgram([]);
              setActiveTargetContainerId(null);
              setActiveTargetBranch('then');
              resetBoardForLevel(currentLevel, false);
            }}
            onClearFunction={() => {
              pushUndoSnapshot(program, functionBody);
              soundFX.playBlockDelete();
              setFunctionBody([]);
              setActiveTargetContainerId(null);
              setActiveTargetBranch('then');
              resetBoardForLevel(currentLevel, false);
            }}
            canUndo={undoStack.length > 0}
            onUndo={handleUndo}
            runSpeed={runSpeed}
            onCycleRunSpeed={handleCycleRunSpeed}
            onRun={handleRun}
            onStep={handleStep}
            onStop={handleStop}
            onResetBoard={() => {
              soundFX.playTap();
              resetBoardForLevel(currentLevel, false);
            }}
            onToggleHint={() => {
              setShowHint((h) => {
                if (h) {
                  soundFX.playTap();
                  narrator.stop();
                } else {
                  soundFX.playHintChime();
                }
                return !h;
              });
            }}
            narrationSupported={narrationSupported}
            muted={narrationMuted}
            isSpeakingHint={speakingId === `hint-${playMode}-${currentLevel.id}`}
            onNarrateHint={() =>
              handleSpeakText(
                `hint-${playMode}-${currentLevel.id}`,
                `רמז לשלב ${currentLevel.id}: ${currentLevel.hint}`
              )
            }
            bugHuntBanner={
              playMode === 'bug_hunt' && activeBugChallenge
                ? {
                    title: activeBugChallenge.title,
                    symptom: activeBugChallenge.bugSymptom,
                    onRestoreBuggyCode: handleRestoreBuggyCode,
                  }
                : undefined
            }
          />
        </section>
      </main>

      {/* Modals */}
      {renderSharedModals()}

      {showLevelMap && (
        <LevelMapModal
          currentLevelId={currentLevel.id}
          highestUnlockedLevel={progress.highestUnlockedLevel}
          completedLevels={progress.completedLevels}
          customLevels={progress.customLevels}
          evolution={evolution}
          equipped={progress.equipped}
          recentUnlock={recentMapUnlock}
          onClearRecentUnlock={() => setRecentMapUnlock(null)}
          onSelectLevel={(id) =>
            selectCampaignLevel(
              id,
              id !== currentLevel.id ? { animateFrom: currentLevel.id } : undefined
            )
          }
          onSelectCustomLevel={launchCustomLevel}
          onImportCustomLevel={handleSaveAndPlayCustomLevel}
          onDeleteCustomLevel={handleDeleteCustomLevel}
          onOpenCreator={() => {
            setShowLevelMap(false);
            setShowCreator(true);
          }}
          onOpenCertificates={(worldId) => {
            setShowLevelMap(false);
            handleOpenCertificates(worldId);
          }}
          onClose={() => setShowLevelMap(false)}
        />
      )}

      {gameState === 'paused' && (
        <PauseModal
          level={currentLevel}
          onResume={() => setGameState('playing')}
          onRestart={() => {
            resetBoardForLevel(currentLevel, false);
            setGameState('playing');
          }}
          onTitle={() => {
            resetBoardForLevel(currentLevel, false);
            setGameState('title');
          }}
        />
      )}

      {gameState === 'gameover' && victoryInfo && (
        <VictoryModal
          mode={victoryInfo.mode}
          dailyStreak={victoryInfo.dailyStreak}
          level={currentLevel}
          result={victoryInfo.result}
          hasNextLevel={currentLevel.id < LEVELS.length}
          evolution={evolution}
          evolvedNow={victoryInfo.evolvedNow}
          newlyUnlockedIds={victoryInfo.newlyUnlockedIds}
          newlyUnlockedPets={victoryInfo.newlyUnlockedPets}
          newlyUnlockedAchievements={victoryInfo.newlyUnlockedAchievements}
          completedWorldId={victoryInfo.completedWorldId}
          unlockedNextWorld={
            victoryInfo.unlockedWorldId
              ? {
                  id: victoryInfo.unlockedWorldId,
                  order: WORLDS[victoryInfo.unlockedWorldId].order,
                  name: WORLDS[victoryInfo.unlockedWorldId].name,
                  accentColor: WORLDS[victoryInfo.unlockedWorldId].accentColor,
                }
              : null
          }
          equipped={progress.equipped}
          equippedPet={progress.equippedPet}
          onEquipItem={handleEquipById}
          onEquipPet={(petId) => handleEquipPet(petId)}
          onNextLevel={() =>
            selectCampaignLevel(currentLevel.id + 1, { animateFrom: currentLevel.id })
          }
          onOpenMap={() => {
            soundFX.playTap();
            resetBoardForLevel(currentLevel, false);
            setGameState('playing');
            setShowLevelMap(true);
          }}
          onOpenCreator={() => {
            resetBoardForLevel(currentLevel, false);
            setGameState('title');
            setShowCreator(true);
          }}
          onOpenBugHunt={() => {
            resetBoardForLevel(currentLevel, false);
            setGameState('playing');
            setShowBugHunt(true);
          }}
          onOpenCertificate={(worldId) => {
            resetBoardForLevel(currentLevel, false);
            setGameState('playing');
            handleOpenCertificates(worldId);
          }}
          onReplay={() => {
            resetBoardForLevel(currentLevel, false);
            setGameState('playing');
          }}
          onOpenTitle={() => {
            resetBoardForLevel(currentLevel, false);
            setGameState('title');
          }}
        />
      )}

      {levelTransition && (
        <LevelTransitionOverlay
          fromLevelId={levelTransition.fromLevelId}
          toLevel={levelTransition.toLevel}
          evolution={evolution}
          equipped={progress.equipped}
          onDone={() => setLevelTransition(null)}
        />
      )}
    </div>
  );
}
