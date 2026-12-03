export type ViewId = 'home' | 'deck' | 'arcade' | 'missions' | 'rewards' | 'dashboard';

export type EthicsCategory = 'ideal' | 'duty' | 'conduct';

export type FontScale = 'sm' | 'md' | 'lg';

export type AccessoryId =
  | 'none'
  | 'crown'
  | 'detective_hat'
  | 'star_visor'
  | 'halo'
  | 'party_cap'
  | 'cat_ears'
  | 'graduation_cap'
  | 'headphones'
  | 'wizard_hat'
  | 'flower_clip';

export type SpriteName =
  | 'boyMascot'
  | 'boyCheer'
  | 'boyOops'
  | 'girlMascot'
  | 'girlCheer'
  | 'girlOops'
  | 'scaleGold'
  | 'thaiFlag'
  | 'magnifier'
  | 'heartShield'
  | 'trophy'
  | 'megaphone'
  | 'coin'
  | 'capsule'
  | 'star'
  | 'coffeeCup'
  | 'gamepad'
  | 'rubberStamp'
  | 'diamondGem'
  | 'rocket'
  | 'scroll'
  | 'giftNo'
  | 'catMascot';

export interface EthicsItem {
  id: string;
  category: EthicsCategory;
  catLabel: string;
  rhyme: string;
  fullTitle: string;
  dos: string[];
  donts: string[];
}

export interface ArcadeQuestion {
  id: string;
  text: string;
  isDo: boolean;
  cat: string;
  category: EthicsCategory;
  ref: string;
}

export interface CodeMatchQuestion {
  id: string;
  prompt: string;
  category: EthicsCategory;
  ref: string;
}

export interface MissionOption {
  label: string;
  correct: boolean;
  feedback: string;
}

export interface MissionCase {
  id: string;
  number: number;
  title: string;
  tag: string;
  location: string;
  scenario: string;
  options: MissionOption[];
}

export interface RankTier {
  id: string;
  level: number;
  name: string;
  shortTitle: string;
  minExp: number;
  nextExp: number;
  color: string;
  bgLight: string;
  accentHex: string;
  rewardCoins: number;
}

export type RewardRarity = 'common' | 'rare' | 'legendary';
export type RewardType = 'accessory' | 'toy' | 'badge';

export interface CollectibleItem {
  id: string;
  name: string;
  description: string;
  rarity: RewardRarity;
  type: RewardType;
  accessoryId?: AccessoryId;
  sprite: SpriteName;
  tint: string;
  capsuleColor: string;
}

export interface DailyMissionDef {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardCoins: number;
  rewardExp: number;
  rewardTicket?: number;
  actionView: ViewId;
  metricKey: 'cardsReadToday' | 'arcadePlayedToday' | 'bestComboToday' | 'missionsSolvedToday' | 'codeMatchPlayedToday';
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardExp: number;
  rewardTicket?: number;
  check: (state: PlayerState) => { current: number; target: number; unlocked: boolean };
}

export interface DailyTracker {
  dateKey: string;
  cardsReadToday: number;
  arcadePlayedToday: number;
  bestComboToday: number;
  missionsSolvedToday: number;
  codeMatchPlayedToday: number;
  claimedMissionIds: string[];
}

export interface PlayerState {
  exp: number;
  coins: number;
  tickets: number;
  shieldCharges: number;
  learnedIds: string[];
  arcadeBest: number;
  arcadeBestCombo: number;
  arcadeCompleted: boolean;
  arcadeTotalPlayed: number;
  codeMatchBest: number;
  completedMissions: string[];
  missionStars: Record<string, number>;
  collectedItems: Record<string, number>;
  equippedAccessory: AccessoryId;
  claimedAchievements: string[];
  daily: DailyTracker;
  participantName: string;
  participantDept: string;
  participantPos: string;
  participantLevel: string;
  hasSubmitted: boolean;
}

export interface ParticipantRecord {
  timestamp: string;
  fullName?: string;
  department: string;
  position: string;
  level: string;
  quizScore: number;
  totalScore?: number;
  exp: number;
  rpgLevel?: number;
  rank?: string;
  learnedCount?: string;
  missionsPassed?: string;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'gold' | 'green' | 'red' | 'blue' | 'neutral';
}
