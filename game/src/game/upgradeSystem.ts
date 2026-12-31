import {
  UPGRADE_MAX_LEVELS,
  type PlayerStats,
  type UpgradeChoice,
  type UpgradeId,
  type UpgradeLevels,
} from './types';

interface UpgradeDef {
  id: UpgradeId;
  name: string;
  tag: string;
  description: string;
  accent: string;
  icon: string;
  effectText: string;
}

const UPGRADE_CATALOG: UpgradeDef[] = [
  {
    id: 'mainWeapon',
    name: '主武器矩阵',
    tag: 'WEAPON',
    description: '增加平行弹道与扇形等离子火网，大幅提升清线覆盖率。',
    accent: '#38bdf8',
    icon: '⚡',
    effectText: '主炮 +1 等级',
  },
  {
    id: 'wingman',
    name: '追踪僚机',
    tag: 'DRONE',
    description: '在翼侧部署自动追踪浮游炮，发射紫晶导向导弹。',
    accent: '#c084fc',
    icon: '🛸',
    effectText: '僚机 +1 架',
  },
  {
    id: 'damage',
    name: '聚变弹头',
    tag: 'POWER',
    description: '全面提升主武器与僚机单发伤害，快速击穿重甲敌舰。',
    accent: '#f43f5e',
    icon: '🔥',
    effectText: '伤害 +25%',
  },
  {
    id: 'fireRate',
    name: '超频射控',
    tag: 'ROF',
    description: '压缩发射冷却时间，形成更密集的激光弹幕。',
    accent: '#facc15',
    icon: '⚙️',
    effectText: '射速 +18%',
  },
  {
    id: 'shield',
    name: '偏导护盾',
    tag: 'DEFENSE',
    description: '提升护盾上限并立即满充能，吸收致命弹幕冲击。',
    accent: '#22d3ee',
    icon: '🛡️',
    effectText: '护盾上限 +35 & 回满',
  },
  {
    id: 'moveSpeed',
    name: '矢量推进',
    tag: 'AGILITY',
    description: '增强引擎推力与机动性，轻松穿梭密集弹幕。',
    accent: '#4ade80',
    icon: '🚀',
    effectText: '移速 +14%',
  },
  {
    id: 'pickupRange',
    name: '引力磁吸',
    tag: 'MAGNET',
    description: '大幅扩大经验晶体与战地道具的自动吸附半径。',
    accent: '#a78bfa',
    icon: '🧲',
    effectText: '拾取范围 +45%',
  },
  {
    id: 'bombCapacity',
    name: '核爆挂载',
    tag: 'NOVA',
    description: '增加清屏炸弹上限并立刻补给 1 枚超新星炸弹。',
    accent: '#fb923c',
    icon: '💥',
    effectText: '炸弹上限 +1 & +1 枚',
  },
];

export function createInitialUpgrades(): UpgradeLevels {
  return {
    mainWeapon: 1,
    wingman: 0,
    damage: 0,
    fireRate: 0,
    shield: 0,
    moveSpeed: 0,
    pickupRange: 0,
    bombCapacity: 0,
  };
}

export function computeXpToNext(level: number): number {
  return Math.round(70 + (level - 1) * 48 + Math.pow(level - 1, 1.35) * 14);
}

export function computePickupRange(upgrades: UpgradeLevels): number {
  return 6.8 * Math.pow(1.26, upgrades.pickupRange);
}

export function rollUpgradeChoices(upgrades: UpgradeLevels): UpgradeChoice[] {
  const available = UPGRADE_CATALOG.filter((u) => upgrades[u.id] < UPGRADE_MAX_LEVELS[u.id]);
  const source = available.length >= 3 ? available : UPGRADE_CATALOG;

  // Fisher-Yates shuffle copy
  const pool = [...source];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  return pool.slice(0, 3).map((def) => ({
    ...def,
    currentLevel: upgrades[def.id],
    maxLevel: UPGRADE_MAX_LEVELS[def.id],
  }));
}

export function applyUpgrade(stats: PlayerStats, id: UpgradeId): void {
  const max = UPGRADE_MAX_LEVELS[id];
  if (stats.upgrades[id] < max) {
    stats.upgrades[id] += 1;
  } else {
    // Fallback reward if player maxed every single upgrade
    stats.score += 1000;
    stats.hp = Math.min(stats.maxHp, stats.hp + 25);
  }

  if (id === 'shield') {
    stats.maxShield += 35;
    stats.shield = stats.maxShield;
  } else if (id === 'bombCapacity') {
    stats.maxBombs += 1;
    stats.bombs = Math.min(stats.maxBombs, stats.bombs + 1);
  } else if (id === 'mainWeapon') {
    stats.score += 200;
  }
}
