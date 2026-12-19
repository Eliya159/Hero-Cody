export type Direction = 0 | 1 | 2 | 3; // 0: North (Up), 1: East (Right), 2: South (Down), 3: West (Left)

export type TileType =
  | 'empty'
  | 'floor'
  | 'wall'
  | 'water'
  | 'hurdle'
  | 'bridge'
  | 'ice'
  | 'goal';

export interface Coord {
  x: number;
  y: number;
}

export interface TeleportPair {
  id: string;
  color: string;
  a: Coord;
  b: Coord;
}

export type BlockType =
  | 'forward'
  | 'turn_right'
  | 'turn_left'
  | 'jump'
  | 'loop'
  | 'if_obstacle'
  | 'if_else'
  | 'while_clear'
  | 'if_wall'
  | 'until_goal'
  | 'call_fn';

export interface CodeBlock {
  id: string;
  type: BlockType;
  count?: number; // for 'loop' (2..6)
  children?: CodeBlock[]; // for container blocks & 'if_else' THEN branch
  elseChildren?: CodeBlock[]; // for 'if_else' ELSE branch
}

export type WorldId =
  | 'meadow'
  | 'bridge'
  | 'citadel'
  | 'glacier'
  | 'jungle'
  | 'canyon'
  | 'coral'
  | 'clockwork'
  | 'nebula'
  | 'core';

export interface LevelDef {
  id: number;
  world: WorldId;
  title: string;
  story: string;
  conceptTag: string;
  hint: string;
  optimalBlockCount: number;
  allowedBlocks: BlockType[];
  grid: TileType[][]; // grid[y][x]
  start: {
    x: number;
    y: number;
    dir: Direction;
  };
  goal: Coord;
  gems: Coord[];
  switches?: Coord[];
  gates?: Coord[];
  teleports?: TeleportPair[];
  supportsFunction?: boolean;
  unlockRewardId?: string;
}

export interface CustomLevelDef extends LevelDef {
  customId: string;
  createdAt: string;
}

export type AccessorySlot = 'hat' | 'cape' | 'glasses' | 'tool';

export interface AccessoryItem {
  id: string;
  slot: AccessorySlot;
  name: string;
  description: string;
  unlockType: 'starter' | 'level' | 'stars' | 'streak' | 'daily';
  unlockValue: number; // level id, stars, streak days, or daily count
  rare?: boolean;
  accentColor: string;
}

export type PetId = 'pet_owl' | 'pet_fox' | 'pet_dragon';

export interface CompanionPet {
  id: PetId;
  name: string;
  description: string;
  unlockType: 'starter' | 'level' | 'streak';
  unlockValue: number;
  accentColor: string;
}

export interface EvolutionStage {
  stage: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  minStars: number;
  auraColor: string;
  armorColor: string;
}

export interface SimFrame {
  stepIndex: number;
  activeBlockId: string | null;
  x: number;
  y: number;
  dir: Direction;
  petX: number;
  petY: number;
  action:
    | 'start'
    | 'move'
    | 'turn'
    | 'jump'
    | 'slide'
    | 'teleport'
    | 'bump'
    | 'splash'
    | 'switch'
    | 'win'
    | 'idle';
  collectedGems: string[]; // "x,y" keys
  gatesOpen: boolean;
  message?: string;
}

export interface SimResult {
  outcome: 'win' | 'fail' | 'incomplete';
  failReason?: string;
  frames: SimFrame[];
  gemsCollected: number;
  totalGems: number;
  blockCount: number;
  starsEarned: 0 | 1 | 2 | 3;
}

export interface LevelRecord {
  stars: 0 | 1 | 2 | 3;
  bestBlocks: number;
}

export interface EquippedAccessories {
  hat: string | null;
  cape: string | null;
  glasses: string | null;
  tool: string | null;
}

export interface DailyProgress {
  lastCompletedDate: string | null;
  currentStreak: number;
  bestStreak: number;
  totalCompleted: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  color: string;
  icon:
    | 'star'
    | 'loop'
    | 'flame'
    | 'trophy'
    | 'hammer'
    | 'sparkles'
    | 'calendar'
    | 'award'
    | 'puzzle'
    | 'snowflake'
    | 'compass'
    | 'sun'
    | 'waves'
    | 'cog'
    | 'rocket'
    | 'crown'
    | 'bug';
}

export interface AudioMixerSettings {
  musicVolume: number; // 0..1
  musicMuted: boolean;
  sfxVolume: number; // 0..1
  sfxMuted: boolean;
  narrationVolume: number; // 0..1
  narrationMuted: boolean;
}

export interface BugHuntRecord {
  fixedAt: string; // YYYY-MM-DD
  bestBlocks: number;
}

export interface PlayerProgress {
  completedLevels: Record<number, LevelRecord>;
  unlockedAccessories: string[];
  equipped: EquippedAccessories;
  unlockedPets: PetId[];
  equippedPet: PetId | null;
  daily: DailyProgress;
  unlockedAchievements: Record<string, string>; // id -> YYYY-MM-DD
  customLevels: CustomLevelDef[];
  highestUnlockedLevel: number;
  muted: boolean;
  autoNarrate: boolean;
  audioMixer: AudioMixerSettings;
  completedBugHunts: Record<string, BugHuntRecord>;
  playerName: string;
  hasSeenIntroVideo: boolean;
}

export type ProfileAvatarColor =
  | 'sky'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'teal';

export interface PlayerProfile {
  id: string;
  name: string;
  avatarColor: ProfileAvatarColor;
  createdAt: string;
  progress: PlayerProgress;
}

export interface ProfilesStore {
  version: 2;
  activeProfileId: string;
  profiles: PlayerProfile[];
}
