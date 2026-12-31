export type GamePhase = 'title' | 'playing' | 'paused' | 'levelup' | 'gameover';

export type EnemyKind = 'scout' | 'shooter' | 'kamikaze' | 'tank' | 'elite' | 'boss';

export type PickupKind = 'weapon' | 'firerate' | 'shield' | 'heal' | 'bomb' | 'xp';

export type UpgradeId =
  | 'mainWeapon'
  | 'wingman'
  | 'damage'
  | 'fireRate'
  | 'shield'
  | 'moveSpeed'
  | 'pickupRange'
  | 'bombCapacity';

export interface UpgradeChoice {
  id: UpgradeId;
  name: string;
  tag: string;
  description: string;
  accent: string;
  icon: string;
  currentLevel: number;
  maxLevel: number;
  effectText: string;
}

export interface UpgradeLevels {
  mainWeapon: number;
  wingman: number;
  damage: number;
  fireRate: number;
  shield: number;
  moveSpeed: number;
  pickupRange: number;
  bombCapacity: number;
}

export interface PlayBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  spawnZ: number;
  despawnZ: number;
}

export const PLAY_BOUNDS: PlayBounds = {
  minX: -14.5,
  maxX: 14.5,
  minZ: -20,
  maxZ: 14.5,
  spawnZ: -44,
  despawnZ: 22,
};

export interface PlayerStats {
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  shieldRegenDelay: number;
  bombs: number;
  maxBombs: number;
  level: number;
  xp: number;
  xpToNext: number;
  score: number;
  highScore: number;
  kills: number;
  wave: number;
  difficulty: number;
  elapsedSeconds: number;
  combo: number;
  comboTimer: number;
  upgrades: UpgradeLevels;
}

export interface BossHudState {
  active: boolean;
  name: string;
  hp: number;
  maxHp: number;
  isElite: boolean;
}

export interface HudSnapshot extends PlayerStats {
  phase: GamePhase;
  muted: boolean;
  fps: number;
  boss: BossHudState;
  lastPickupLabel: string;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  mouseActive: boolean;
  mouseX: number;
  mouseZ: number;
  joyActive: boolean;
  joyX: number;
  joyZ: number;
}

export const UPGRADE_MAX_LEVELS: Record<UpgradeId, number> = {
  mainWeapon: 6,
  wingman: 4,
  damage: 8,
  fireRate: 6,
  shield: 5,
  moveSpeed: 5,
  pickupRange: 5,
  bombCapacity: 5,
};

export const PICKUP_META: Record<PickupKind, { label: string; color: number; score: number }> = {
  weapon: { label: '武器升级', color: 0x38bdf8, score: 150 },
  firerate: { label: '射速提升', color: 0xfacc15, score: 120 },
  shield: { label: '能量护盾', color: 0x22d3ee, score: 120 },
  heal: { label: '生命恢复', color: 0x4ade80, score: 100 },
  bomb: { label: '清屏炸弹', color: 0xf97316, score: 180 },
  xp: { label: '经验晶体', color: 0xc084fc, score: 25 },
};
