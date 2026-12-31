import { SoundEngine } from './audio';
import { BulletManager } from './bullet';
import { intersectsSphereXZ } from './collision';
import { EnemyManager, getEnemyColor } from './enemy';
import { ParticleSystem } from './particles';
import { PickupManager } from './pickup';
import { PlayerShip } from './player';
import { GameScene } from './scene';
import {
  PICKUP_META,
  type GamePhase,
  type InputState,
  type PickupKind,
  type PlayerStats,
  type UpgradeChoice,
  type UpgradeId,
} from './types';
import { GameUI } from './ui';
import {
  applyUpgrade,
  computePickupRange,
  computeXpToNext,
  createInitialUpgrades,
  rollUpgradeChoices,
} from './upgradeSystem';
import { WaveSpawner } from './waveSpawner';

const HIGH_SCORE_KEY = 'star_viper_3d_highscore';

export class GameEngine {
  private readonly gameScene: GameScene;
  private readonly audio = new SoundEngine();
  private readonly particles: ParticleSystem;
  private readonly bullets: BulletManager;
  private readonly enemies: EnemyManager;
  private readonly pickups: PickupManager;
  private readonly player: PlayerShip;
  private readonly spawner = new WaveSpawner();
  private readonly ui: GameUI;

  private readonly input: InputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    mouseActive: false,
    mouseX: 0,
    mouseZ: 0,
    joyActive: false,
    joyX: 0,
    joyZ: 0,
  };

  private phase: GamePhase = 'title';
  private stats: PlayerStats;
  private pendingChoices: UpgradeChoice[] = [];
  private rafId = 0;
  private lastTime = 0;
  private hudTimer = 0;
  private fpsSmooth = 60;
  private lastPickupLabel = '';
  private mouseDragging = false;
  private disposed = false;

  constructor(canvasContainer: HTMLElement, hudRoot: HTMLElement) {
    this.gameScene = new GameScene(canvasContainer);
    this.particles = new ParticleSystem(this.gameScene.scene);
    this.bullets = new BulletManager(this.gameScene.scene);
    this.enemies = new EnemyManager(this.gameScene.scene);
    this.pickups = new PickupManager(this.gameScene.scene);
    this.player = new PlayerShip(this.gameScene.scene);

    this.stats = this.createFreshStats();

    this.ui = new GameUI(hudRoot, this.input, {
      onStart: () => this.startGame(),
      onRestart: () => this.startGame(),
      onTogglePause: () => this.togglePause(),
      onToggleMute: () => {
        this.audio.unlock();
        this.audio.toggleMute();
        this.pushHud();
      },
      onTriggerBomb: () => this.triggerBomb(),
      onPickUpgrade: (id) => this.selectUpgrade(id),
    });

    this.bindEvents();
    this.pushHud();
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private loadHighScore(): number {
    try {
      const val = Number(window.localStorage.getItem(HIGH_SCORE_KEY) || '0');
      return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
    } catch {
      return 0;
    }
  }

  private saveHighScore(score: number): void {
    try {
      window.localStorage.setItem(HIGH_SCORE_KEY, String(Math.floor(score)));
    } catch {
      /* ignore storage restrictions */
    }
  }

  private createFreshStats(): PlayerStats {
    return {
      hp: 100,
      maxHp: 100,
      shield: 60,
      maxShield: 60,
      shieldRegenDelay: 0,
      bombs: 2,
      maxBombs: 3,
      level: 1,
      xp: 0,
      xpToNext: computeXpToNext(1),
      score: 0,
      highScore: this.loadHighScore(),
      kills: 0,
      wave: 1,
      difficulty: 1,
      elapsedSeconds: 0,
      combo: 0,
      comboTimer: 0,
      upgrades: createInitialUpgrades(),
    };
  }

  startGame(): void {
    this.audio.unlock();
    this.bullets.clearAll();
    this.enemies.clearAll();
    this.pickups.clear();
    this.particles.clear();
    this.player.reset();
    this.spawner.reset();
    this.stats = this.createFreshStats();
    this.pendingChoices = [];
    this.phase = 'playing';
    this.ui.showToast('第 1 波 · 开始作战！', 'info');
    this.pushHud();
  }

  togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.pushHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastTime = performance.now();
      this.pushHud();
    }
  }

  triggerBomb(): void {
    if (this.phase !== 'playing' || this.stats.bombs <= 0) return;
    this.audio.unlock();
    this.stats.bombs -= 1;
    this.audio.playBomb();
    this.gameScene.addShake(1.45);

    this.particles.shockwave(this.player.x, 0.2, this.player.z, 0xf97316, 28, 0.65);
    this.particles.shockwave(this.player.x, 0.3, this.player.z, 0xfacc15, 22, 0.5);
    this.particles.burst(this.player.x, 0.3, this.player.z, 0xfb923c, 28, 22, 1.5);

    this.bullets.clearEnemyBullets((bx, bz) => {
      this.particles.burst(bx, 0, bz, 0xfacc15, 2, 5, 0.55);
    });

    const toKill: Array<() => void> = [];
    this.enemies.forEachActive((e) => {
      const dmg = e.isBossLike ? 220 + this.stats.level * 25 : 9999;
      e.hp -= dmg;
      e.hitFlash = 1;
      if (e.hp <= 0) {
        toKill.push(() => this.handleEnemyDestroyed(e.kind, e.x, e.z, e.scoreValue, e));
      } else {
        this.particles.burst(e.x, 0.2, e.z, 0xf97316, 14, 14, 1.2);
      }
    });
    for (const fn of toKill) fn();
    this.ui.showToast('超新星清屏！', 'warn');
    this.pushHud();
  }

  private selectUpgrade(id: UpgradeId): void {
    if (this.phase !== 'levelup') return;
    this.audio.unlock();
    applyUpgrade(this.stats, id);
    this.audio.playPickup(false);
    this.particles.shockwave(this.player.x, 0.25, this.player.z, 0xc084fc, 8, 0.45);
    this.pendingChoices = [];
    this.phase = 'playing';
    this.lastTime = performance.now();
    this.pushHud();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    const canvas = this.gameScene.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('blur', this.handleWindowBlur);
  }

  private readonly handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (code === 'ArrowUp' || code === 'KeyW') this.input.up = true;
    else if (code === 'ArrowDown' || code === 'KeyS') this.input.down = true;
    else if (code === 'ArrowLeft' || code === 'KeyA') this.input.left = true;
    else if (code === 'ArrowRight' || code === 'KeyD') this.input.right = true;
    else if (code === 'Space' || code === 'KeyB') {
      if (this.phase === 'playing') {
        e.preventDefault();
        this.triggerBomb();
      } else if (this.phase === 'title' || this.phase === 'gameover') {
        e.preventDefault();
        this.startGame();
      }
    } else if (code === 'KeyP' || code === 'Escape') {
      this.togglePause();
    } else if (this.phase === 'levelup') {
      if (code === 'Digit1' && this.pendingChoices[0]) this.selectUpgrade(this.pendingChoices[0].id);
      if (code === 'Digit2' && this.pendingChoices[1]) this.selectUpgrade(this.pendingChoices[1].id);
      if (code === 'Digit3' && this.pendingChoices[2]) this.selectUpgrade(this.pendingChoices[2].id);
    }
  };

  private readonly handleKeyUp = (e: KeyboardEvent): void => {
    const code = e.code;
    if (code === 'ArrowUp' || code === 'KeyW') this.input.up = false;
    else if (code === 'ArrowDown' || code === 'KeyS') this.input.down = false;
    else if (code === 'ArrowLeft' || code === 'KeyA') this.input.left = false;
    else if (code === 'ArrowRight' || code === 'KeyD') this.input.right = false;
  };

  private readonly handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    if (e.pointerType === 'touch') return; // Touch uses dedicated virtual joystick
    this.mouseDragging = true;
    const xz = this.gameScene.screenToPlayfieldXZ(e.clientX, e.clientY);
    if (xz) {
      this.input.mouseActive = true;
      this.input.mouseX = xz.x;
      this.input.mouseZ = xz.z;
    }
  };

  private readonly handlePointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'playing' || !this.mouseDragging || e.pointerType === 'touch') return;
    const xz = this.gameScene.screenToPlayfieldXZ(e.clientX, e.clientY);
    if (xz) {
      this.input.mouseActive = true;
      this.input.mouseX = xz.x;
      this.input.mouseZ = xz.z;
    }
  };

  private readonly handlePointerUp = (): void => {
    this.mouseDragging = false;
    this.input.mouseActive = false;
  };

  private readonly handleWindowBlur = (): void => {
    this.input.up = false;
    this.input.down = false;
    this.input.left = false;
    this.input.right = false;
    this.mouseDragging = false;
    this.input.mouseActive = false;
  };

  private readonly loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    this.fpsSmooth = this.fpsSmooth * 0.92 + (1 / Math.max(0.004, rawDt)) * 0.08;

    if (this.phase === 'title') {
      // Idle scenic flyby on title screen
      this.gameScene.update(dt, Math.sin(now * 0.0005) * 4, 4, 0.75);
      this.particles.update(dt);
      this.gameScene.render();
      return;
    }

    if (this.phase === 'playing') {
      this.updatePlaying(dt);
    }

    this.gameScene.render();
    this.hudTimer += dt;
    if (this.hudTimer >= 0.065) {
      this.hudTimer = 0;
      this.pushHud();
    }
  };

  private updatePlaying(dt: number): void {
    this.stats.elapsedSeconds += dt;

    // Combo decay
    if (this.stats.comboTimer > 0) {
      this.stats.comboTimer -= dt;
      if (this.stats.comboTimer <= 0) this.stats.combo = 0;
    }

    // Shield slow regeneration after avoiding damage
    if (this.stats.shieldRegenDelay > 0) {
      this.stats.shieldRegenDelay -= dt;
    } else if (this.stats.shield < this.stats.maxShield) {
      this.stats.shield = Math.min(this.stats.maxShield, this.stats.shield + dt * (4 + this.stats.upgrades.shield * 1.6));
    }

    // Player movement & auto-fire
    this.player.update(dt, this.input, this.stats.upgrades, this.stats.shield > 0.5, this.bullets, (lv) => {
      this.audio.playShot(lv);
    });

    // Wave spawner
    const bossLike = this.enemies.getActiveBossLike();
    const { spawns, waveAdvanced, bossAlert } = this.spawner.update(
      dt,
      this.stats.elapsedSeconds,
      this.stats.kills,
      this.enemies.activeCount,
      Boolean(bossLike),
    );
    this.stats.wave = this.spawner.wave;
    this.stats.difficulty = this.spawner.difficulty;

    if (waveAdvanced) {
      this.ui.showToast(`第 ${this.stats.wave} 波`, 'info');
    }
    if (bossAlert) {
      this.audio.playBossAlert();
      this.ui.showToast(bossAlert, 'warn');
    }

    for (const s of spawns) {
      this.enemies.spawn(s.kind, s.x, s.z, this.stats.difficulty, this.stats.wave);
    }

    // Update bullets, enemies, pickups, particles
    this.bullets.update(dt, (x, z) => this.enemies.findNearest(x, z));
    this.enemies.update(dt, this.player.x, this.player.z, this.stats.difficulty, this.bullets, () => {
      /* escaped bottom safely */
    });
    this.pickups.update(dt, this.player.x, this.player.z, computePickupRange(this.stats.upgrades));
    this.particles.update(dt);

    // Collisions
    this.resolveCollisions();

    // Scene parallax & camera follow
    this.gameScene.update(dt, this.player.x, this.player.z, 1 + Math.min(0.65, (this.stats.difficulty - 1) * 0.14));
  }

  private resolveCollisions(): void {
    // 1. Player bullets vs Enemies
    const killedSet = new Set<object>();
    this.bullets.forEachPlayerBullet((b) => {
      let consumed = false;
      this.enemies.forEachActive((e) => {
        if (consumed || killedSet.has(e)) return;
        if (intersectsSphereXZ(b.x, b.z, b.radius, e.x, e.z, e.radius)) {
          consumed = true;
          e.hp -= b.damage;
          e.hitFlash = 1;
          this.audio.playHit();
          this.particles.burst(b.x, 0.15, b.z, 0xe0f2fe, 3, 7, 0.52);
          if (e.hp <= 0) {
            killedSet.add(e);
            this.handleEnemyDestroyed(e.kind, e.x, e.z, e.scoreValue, e);
          }
        }
      });
      if (consumed) {
        this.bullets.releasePlayerBullet(b);
      }
    });

    // 2. Enemy bullets vs Player
    this.bullets.forEachEnemyBullet((b) => {
      if (intersectsSphereXZ(b.x, b.z, b.radius, this.player.x, this.player.z, this.player.hitRadius)) {
        this.bullets.releaseEnemyBullet(b);
        this.damagePlayer(b.damage);
      }
    });

    // 3. Enemies vs Player ramming
    this.enemies.forEachActive((e) => {
      if (killedSet.has(e)) return;
      if (intersectsSphereXZ(e.x, e.z, e.radius * 0.85, this.player.x, this.player.z, this.player.hitRadius)) {
        this.damagePlayer(e.isBossLike ? 28 : 22);
        if (!e.isBossLike) {
          killedSet.add(e);
          this.handleEnemyDestroyed(e.kind, e.x, e.z, e.scoreValue, e);
        }
      }
    });

    // 4. Pickups vs Player
    this.pickups.forEachActive((p) => {
      if (intersectsSphereXZ(p.x, p.z, p.radius + 0.55, this.player.x, this.player.z, this.player.hitRadius + 0.35)) {
        this.collectPickup(p.kind, p.value, p.x, p.z);
        this.pickups.release(p);
      }
    });
  }

  private handleEnemyDestroyed(
    kind: Parameters<typeof getEnemyColor>[0],
    x: number,
    z: number,
    scoreValue: number,
    entity: Parameters<EnemyManager['release']>[0],
  ): void {
    this.enemies.release(entity);
    this.stats.kills += 1;
    this.stats.combo += 1;
    this.stats.comboTimer = 3.2;
    const comboMult = Math.min(2.5, 1 + Math.floor(this.stats.combo / 5) * 0.15);
    this.addScore(Math.round(scoreValue * comboMult));

    const color = getEnemyColor(kind);
    const scale = kind === 'boss' ? 2.4 : kind === 'elite' ? 1.65 : kind === 'tank' ? 1.3 : 1;
    this.audio.playExplosion(scale);
    this.particles.burst(x, 0.2, z, color, kind === 'boss' ? 40 : kind === 'elite' ? 24 : 13, 12 * scale * 0.7, scale);
    this.particles.shockwave(x, 0.1, z, color, 3.8 * scale, 0.4 + scale * 0.1);
    this.gameScene.addShake(kind === 'boss' ? 1.5 : kind === 'elite' ? 0.85 : kind === 'tank' ? 0.42 : 0.18);

    const drops = this.spawner.rollDrops(kind);
    for (const d of drops) {
      for (let i = 0; i < d.count; i++) {
        const ox = (Math.random() - 0.5) * (d.count > 1 ? 3.2 : 0.6);
        const oz = (Math.random() - 0.5) * (d.count > 1 ? 2.2 : 0.6);
        this.pickups.spawn(d.kind, x + ox, z + oz, d.value);
      }
    }
  }

  private damagePlayer(amount: number): void {
    if (this.player.invulnTimer > 0 || this.phase !== 'playing') return;
    this.stats.shieldRegenDelay = 3.4;

    let remaining = amount;
    let absorbedByShield = false;
    if (this.stats.shield > 0) {
      absorbedByShield = true;
      const absorbed = Math.min(this.stats.shield, remaining);
      this.stats.shield -= absorbed;
      remaining -= absorbed;
      this.player.flashShield();
      this.particles.shockwave(this.player.x, 0.2, this.player.z, 0x38bdf8, 4.2, 0.28);
    }

    if (remaining > 0) {
      this.stats.hp = Math.max(0, this.stats.hp - remaining);
      this.stats.combo = 0;
      this.player.invulnTimer = 0.85;
      this.gameScene.addShake(0.85);
      this.particles.burst(this.player.x, 0.2, this.player.z, 0xf43f5e, 16, 12, 1.0);
    } else {
      this.player.invulnTimer = 0.22;
      this.gameScene.addShake(0.32);
    }

    this.audio.playPlayerHit(absorbedByShield && remaining <= 0);

    if (this.stats.hp <= 0) {
      this.handleGameOver();
    }
  }

  private collectPickup(kind: PickupKind, value: number, x: number, z: number): void {
    const meta = PICKUP_META[kind];
    this.addScore(meta.score);
    this.lastPickupLabel = meta.label;
    this.particles.burst(x, 0.2, z, meta.color, 8, 8, 0.72);
    this.audio.playPickup(kind === 'xp');

    if (kind === 'xp') {
      this.stats.xp += value;
      if (this.stats.xp >= this.stats.xpToNext) {
        this.stats.xp -= this.stats.xpToNext;
        this.stats.level += 1;
        this.stats.xpToNext = computeXpToNext(this.stats.level);
        this.audio.playLevelUp();
        this.particles.shockwave(this.player.x, 0.25, this.player.z, 0xc084fc, 9.5, 0.52);
        this.pendingChoices = rollUpgradeChoices(this.stats.upgrades);
        this.ui.showLevelUpChoices(this.pendingChoices);
        this.phase = 'levelup';
        this.pushHud();
      }
      return;
    }

    if (kind === 'weapon') {
      if (this.stats.upgrades.mainWeapon < 6) {
        this.stats.upgrades.mainWeapon += 1;
        this.ui.showToast(`主武器升级 → LV.${this.stats.upgrades.mainWeapon}`, 'pickup');
      } else {
        this.addScore(500);
        this.ui.showToast('主武器已满级 · +500 分', 'pickup');
      }
    } else if (kind === 'firerate') {
      if (this.stats.upgrades.fireRate < 6) {
        this.stats.upgrades.fireRate += 1;
        this.ui.showToast(`射速提升 → LV.${this.stats.upgrades.fireRate}`, 'pickup');
      } else {
        this.addScore(400);
        this.ui.showToast('射速已满级 · +400 分', 'pickup');
      }
    } else if (kind === 'shield') {
      this.stats.shield = this.stats.maxShield;
      this.player.flashShield();
      this.ui.showToast('能量护盾已充能！', 'pickup');
    } else if (kind === 'heal') {
      this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + Math.max(20, value));
      this.ui.showToast(`生命恢复 +${Math.max(20, value)}`, 'pickup');
    } else if (kind === 'bomb') {
      if (this.stats.bombs < this.stats.maxBombs) {
        this.stats.bombs += 1;
        this.ui.showToast('获得清屏核弹 +1', 'pickup');
      } else {
        this.addScore(450);
        this.ui.showToast('核弹已满 · +450 分', 'pickup');
      }
    }
    this.particles.shockwave(this.player.x, 0.2, this.player.z, meta.color, 4.8, 0.32);
  }

  private addScore(points: number): void {
    this.stats.score += points;
    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = this.stats.score;
      this.saveHighScore(this.stats.highScore);
    }
  }

  private handleGameOver(): void {
    this.phase = 'gameover';
    this.audio.playExplosion(2.2);
    this.particles.burst(this.player.x, 0.3, this.player.z, 0x38bdf8, 36, 18, 1.6);
    this.particles.shockwave(this.player.x, 0.2, this.player.z, 0xf43f5e, 14, 0.7);
    this.player.group.visible = false;
    this.saveHighScore(this.stats.highScore);
    this.pushHud();
  }

  private pushHud(): void {
    const bossEntity = this.enemies.getActiveBossLike();
    this.ui.render({
      ...this.stats,
      phase: this.phase,
      muted: this.audio.isMuted,
      fps: this.fpsSmooth,
      lastPickupLabel: this.lastPickupLabel,
      boss: bossEntity
        ? {
            active: true,
            name: bossEntity.displayName,
            hp: Math.max(0, bossEntity.hp),
            maxHp: bossEntity.maxHp,
            isElite: bossEntity.kind === 'elite',
          }
        : { active: false, name: '', hp: 0, maxHp: 1, isElite: false },
    });
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    this.gameScene.dispose();
  }
}
