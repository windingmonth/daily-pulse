import { PLAY_BOUNDS, type EnemyKind, type PickupKind } from './types';

export interface SpawnInstruction {
  kind: EnemyKind;
  x: number;
  z: number;
}

/**
 * Parametric infinite wave generator (no hardcoded level arrays).
 * Difficulty D = 1 + elapsedSeconds / 60 + kills / 100.
 */
export class WaveSpawner {
  wave = 1;
  difficulty = 1;
  private spawnTimer = 0.6;
  private spawnedInWave = 0;
  private waveQuota = 8;
  private specialSpawnedForWave = false;

  reset(): void {
    this.wave = 1;
    this.difficulty = 1;
    this.spawnTimer = 0.5;
    this.spawnedInWave = 0;
    this.waveQuota = this.computeWaveQuota(1);
    this.specialSpawnedForWave = false;
  }

  private computeWaveQuota(wave: number): number {
    return Math.min(28, 7 + Math.floor(wave * 1.45));
  }

  computeDifficulty(elapsedSeconds: number, kills: number): number {
    return 1 + elapsedSeconds / 60 + kills / 100;
  }

  update(
    dt: number,
    elapsedSeconds: number,
    kills: number,
    activeEnemies: number,
    hasActiveBossLike: boolean,
  ): { spawns: SpawnInstruction[]; waveAdvanced: boolean; bossAlert: string | null } {
    this.difficulty = this.computeDifficulty(elapsedSeconds, kills);
    const spawns: SpawnInstruction[] = [];
    let waveAdvanced = false;
    let bossAlert: string | null = null;

    // Advance wave when quota reached and screen is reasonably cleared (or no boss remains)
    if (this.spawnedInWave >= this.waveQuota && !hasActiveBossLike && activeEnemies <= 2) {
      this.wave += 1;
      this.spawnedInWave = 0;
      this.waveQuota = this.computeWaveQuota(this.wave);
      this.specialSpawnedForWave = false;
      waveAdvanced = true;
    }

    // Spawn Elite every 5 waves, Boss every 10 waves
    if (!this.specialSpawnedForWave) {
      if (this.wave % 10 === 0) {
        spawns.push({ kind: 'boss', x: 0, z: PLAY_BOUNDS.spawnZ - 2 });
        this.specialSpawnedForWave = true;
        bossAlert = `警告：第 ${this.wave} 波 · 星渊无畏舰接近！`;
      } else if (this.wave % 5 === 0) {
        spawns.push({ kind: 'elite', x: 0, z: PLAY_BOUNDS.spawnZ });
        this.specialSpawnedForWave = true;
        bossAlert = `第 ${this.wave} 波 · 精英巡洋舰来袭`;
      }
    }

    // Regular spawn interval shrinks smoothly with D
    const spawnInterval = Math.max(0.32, 1.38 / (0.85 + (this.difficulty - 1) * 0.42));
    this.spawnTimer -= dt;

    if (this.spawnTimer <= 0 && this.spawnedInWave < this.waveQuota) {
      this.spawnTimer = hasActiveBossLike ? spawnInterval * 1.9 : spawnInterval;
      const burstCount =
        !hasActiveBossLike && this.difficulty > 1.7 && Math.random() < Math.min(0.45, (this.difficulty - 1.5) * 0.25)
          ? 2
          : 1;

      for (let i = 0; i < burstCount && this.spawnedInWave < this.waveQuota; i++) {
        const kind = this.pickEnemyKind();
        const margin = kind === 'tank' ? 3 : 2;
        const x =
          PLAY_BOUNDS.minX + margin + Math.random() * (PLAY_BOUNDS.maxX - PLAY_BOUNDS.minX - margin * 2);
        spawns.push({
          kind,
          x,
          z: PLAY_BOUNDS.spawnZ - i * 3.2 - Math.random() * 2,
        });
        this.spawnedInWave += 1;
      }
    }

    return { spawns, waveAdvanced, bossAlert };
  }

  private pickEnemyKind(): EnemyKind {
    const d = this.difficulty;
    const candidates: Array<{ kind: EnemyKind; weight: number }> = [
      { kind: 'scout', weight: Math.max(25, 70 - (d - 1) * 14) },
    ];
    if (d >= 1.12 || this.wave >= 2) {
      candidates.push({ kind: 'shooter', weight: 18 + Math.min(34, (d - 1) * 16) });
    }
    if (d >= 1.38 || this.wave >= 3) {
      candidates.push({ kind: 'kamikaze', weight: 12 + Math.min(28, (d - 1.2) * 15) });
    }
    if (d >= 1.75 || this.wave >= 4) {
      candidates.push({ kind: 'tank', weight: 9 + Math.min(26, (d - 1.5) * 14) });
    }

    const totalWeight = candidates.reduce((acc, c) => acc + c.weight, 0);
    let roll = Math.random() * totalWeight;
    for (const c of candidates) {
      roll -= c.weight;
      if (roll <= 0) return c.kind;
    }
    return 'scout';
  }

  /**
   * Drop table subtly tuned with difficulty D to maintain brisk upgrade pacing.
   */
  rollDrops(kind: EnemyKind): Array<{ kind: PickupKind; count: number; value: number }> {
    const drops: Array<{ kind: PickupKind; count: number; value: number }> = [];
    const dBonus = Math.min(0.14, (this.difficulty - 1) * 0.035);

    if (kind === 'boss') {
      drops.push({ kind: 'xp', count: 8, value: 36 });
      drops.push({ kind: 'weapon', count: 1, value: 1 });
      drops.push({ kind: 'shield', count: 1, value: 1 });
      drops.push({ kind: 'bomb', count: 1, value: 1 });
      drops.push({ kind: 'heal', count: 1, value: 35 });
      return drops;
    }

    if (kind === 'elite') {
      drops.push({ kind: 'xp', count: 5, value: 28 });
      drops.push({ kind: Math.random() < 0.5 ? 'weapon' : 'firerate', count: 1, value: 1 });
      drops.push({ kind: Math.random() < 0.5 ? 'shield' : 'bomb', count: 1, value: 1 });
      return drops;
    }

    // Standard enemies always drop XP crystal(s)
    const xpVal = kind === 'tank' ? 28 : kind === 'shooter' ? 20 : 14;
    drops.push({ kind: 'xp', count: kind === 'tank' ? 2 : 1, value: xpVal });

    const bonusChance = (kind === 'tank' ? 0.42 : kind === 'shooter' ? 0.24 : 0.16) + dBonus;
    if (Math.random() < bonusChance) {
      const r = Math.random();
      if (r < 0.24) drops.push({ kind: 'weapon', count: 1, value: 1 });
      else if (r < 0.46) drops.push({ kind: 'firerate', count: 1, value: 1 });
      else if (r < 0.66) drops.push({ kind: 'shield', count: 1, value: 1 });
      else if (r < 0.84) drops.push({ kind: 'heal', count: 1, value: 24 });
      else drops.push({ kind: 'bomb', count: 1, value: 1 });
    }

    return drops;
  }
}
