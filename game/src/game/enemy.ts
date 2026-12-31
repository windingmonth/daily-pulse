import * as THREE from 'three';
import { ObjectPool, type Poolable } from './objectPool';
import { PLAY_BOUNDS, type EnemyKind } from './types';
import { createGlowMaterial, createHullMaterial } from './materials';
import type { BulletManager } from './bullet';

export interface EnemyEntity extends Poolable {
  kind: EnemyKind;
  mesh: THREE.Group;
  hitFlash: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  hp: number;
  maxHp: number;
  speed: number;
  bulletSpeed: number;
  radius: number;
  scoreValue: number;
  xpValue: number;
  fireCooldown: number;
  phaseTimer: number;
  age: number;
  waveIndex: number;
  baseX: number;
  patternPhase: number;
  isBossLike: boolean;
  displayName: string;
}

const KIND_STATS: Record<
  EnemyKind,
  {
    baseHp: number;
    baseSpeed: number;
    baseBulletSpeed: number;
    radius: number;
    score: number;
    xp: number;
    color: number;
    name: string;
  }
> = {
  scout: {
    baseHp: 22,
    baseSpeed: 10.5,
    baseBulletSpeed: 13,
    radius: 0.95,
    score: 100,
    xp: 14,
    color: 0xfb923c,
    name: '侦察机',
  },
  shooter: {
    baseHp: 46,
    baseSpeed: 6.2,
    baseBulletSpeed: 15,
    radius: 1.25,
    score: 190,
    xp: 26,
    color: 0xe879f9,
    name: '脉冲护卫',
  },
  kamikaze: {
    baseHp: 30,
    baseSpeed: 13.5,
    baseBulletSpeed: 14,
    radius: 0.9,
    score: 140,
    xp: 20,
    color: 0xf43f5e,
    name: '自爆突击',
  },
  tank: {
    baseHp: 120,
    baseSpeed: 4.3,
    baseBulletSpeed: 13.5,
    radius: 1.68,
    score: 360,
    xp: 48,
    color: 0xfacc15,
    name: '重装炮舰',
  },
  elite: {
    baseHp: 420,
    baseSpeed: 3.6,
    baseBulletSpeed: 15.5,
    radius: 2.35,
    score: 1100,
    xp: 140,
    color: 0xa855f7,
    name: '精英巡洋舰',
  },
  boss: {
    baseHp: 1450,
    baseSpeed: 3.1,
    baseBulletSpeed: 16.5,
    radius: 3.8,
    score: 3800,
    xp: 420,
    color: 0xef4444,
    name: '星渊无畏舰',
  },
};

export function getEnemyColor(kind: EnemyKind): number {
  return KIND_STATS[kind].color;
}

export class EnemyManager {
  private readonly pools: Record<EnemyKind, ObjectPool<EnemyEntity>>;
  private readonly allKinds: EnemyKind[] = ['scout', 'shooter', 'kamikaze', 'tank', 'elite', 'boss'];

  constructor(scene: THREE.Scene) {
    this.pools = {
      scout: new ObjectPool(24, 48, () => this.createEntity(scene, 'scout')),
      shooter: new ObjectPool(16, 32, () => this.createEntity(scene, 'shooter')),
      kamikaze: new ObjectPool(14, 28, () => this.createEntity(scene, 'kamikaze')),
      tank: new ObjectPool(10, 20, () => this.createEntity(scene, 'tank')),
      elite: new ObjectPool(3, 6, () => this.createEntity(scene, 'elite')),
      boss: new ObjectPool(1, 2, () => this.createEntity(scene, 'boss')),
    };
  }

  private createEntity(scene: THREE.Scene, kind: EnemyKind): EnemyEntity {
    const mesh = this.buildEnemyMesh(kind);
    mesh.visible = false;
    scene.add(mesh);
    const stat = KIND_STATS[kind];
    return {
      active: false,
      kind,
      mesh,
      hitFlash: 0,
      x: 0,
      z: PLAY_BOUNDS.spawnZ,
      vx: 0,
      vz: stat.baseSpeed,
      hp: stat.baseHp,
      maxHp: stat.baseHp,
      speed: stat.baseSpeed,
      bulletSpeed: stat.baseBulletSpeed,
      radius: stat.radius,
      scoreValue: stat.score,
      xpValue: stat.xp,
      fireCooldown: 1,
      phaseTimer: 0,
      age: 0,
      waveIndex: 1,
      baseX: 0,
      patternPhase: 0,
      isBossLike: kind === 'elite' || kind === 'boss',
      displayName: stat.name,
    };
  }

  private buildEnemyMesh(kind: EnemyKind): THREE.Group {
    const group = new THREE.Group();
    const stat = KIND_STATS[kind];

    if (kind === 'scout') {
      const mat = createHullMaterial(0xfb923c, 0xc2410c, 0.35, 0.45, 0.35);
      const wingMat = createHullMaterial(0x7c2d12, 0xea580c, 0.25);
      const bodyGeo = new THREE.ConeGeometry(0.55, 1.9, 4);
      bodyGeo.rotateX(Math.PI / 2);
      const body = new THREE.Mesh(bodyGeo, mat);
      const wings = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.65), wingMat);
      wings.position.z = -0.35;
      group.add(body, wings);
    } else if (kind === 'shooter') {
      const mat = createHullMaterial(0xe879f9, 0xa21caf, 0.45, 0.5, 0.3);
      const darkMat = createHullMaterial(0x4a044e, 0x86198f, 0.28);
      const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), mat);
      hull.scale.set(1.15, 0.5, 1.35);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 0.55), darkMat);
      const gunL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.2, 6), mat);
      gunL.rotation.x = Math.PI / 2;
      gunL.position.set(-1.15, 0, 0.45);
      const gunR = gunL.clone();
      gunR.position.x = 1.15;
      group.add(hull, bar, gunL, gunR);
    } else if (kind === 'kamikaze') {
      const mat = createHullMaterial(0xf43f5e, 0xe11d48, 0.75, 0.4, 0.25);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.35, 3), mat);
      spike.rotation.x = Math.PI / 2;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.08, 6, 12), createGlowMaterial(0xfda4af, 0.85));
      halo.position.z = -0.35;
      group.add(spike, halo);
    } else if (kind === 'tank') {
      const mat = createHullMaterial(0xfacc15, 0xca8a04, 0.35, 0.65, 0.32);
      const armorMat = createHullMaterial(0x334155, 0x0f172a, 0.2, 0.7, 0.38);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.9, 6), armorMat);
      const turret = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.8), mat);
      turret.position.y = 0.45;
      const cannonL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 1.8), armorMat);
      cannonL.position.set(-0.65, 0.35, 1.0);
      const cannonR = cannonL.clone();
      cannonR.position.x = 0.65;
      group.add(body, turret, cannonL, cannonR);
    } else if (kind === 'elite') {
      const mat = createHullMaterial(0xa855f7, 0x7e22ce, 0.55, 0.6, 0.26);
      const trimMat = createHullMaterial(0x38bdf8, 0x0284c7, 0.55);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), mat);
      core.scale.set(1.25, 0.58, 1.35);
      const wings = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.35, 1.6), trimMat);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.14, 6, 20), createGlowMaterial(0xc084fc, 0.72));
      halo.rotation.x = Math.PI / 2;
      halo.name = 'spinner';
      group.add(core, wings, halo);
    } else {
      // Dreadnought Boss
      const hullMat = createHullMaterial(0x991b1b, 0xef4444, 0.4, 0.68, 0.28);
      const goldMat = createHullMaterial(0xfbbf24, 0xd97706, 0.55, 0.75, 0.22);
      const darkMat = createHullMaterial(0x1e293b, 0x7f1d1d, 0.35, 0.65, 0.32);

      const spine = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 4.4), hullMat);
      const prow = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.6, 4), darkMat);
      prow.rotation.x = Math.PI / 2;
      prow.position.z = 2.9;

      const wingBridge = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.75, 2.2), darkMat);
      wingBridge.position.z = -0.2;

      const podL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 3.8), hullMat);
      podL.position.set(-4.1, 0, 0.6);
      const podR = podL.clone();
      podR.position.x = 4.1;

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), goldMat);
      core.position.set(0, 0.95, 0.2);
      core.name = 'spinner';

      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.16, 6, 24), createGlowMaterial(0xf87171, 0.8));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.75;
      ring.name = 'ring';

      group.add(spine, prow, wingBridge, podL, podR, core, ring);
    }

    // Tag all materials so we can safely flash emissive on hit without mutating shared resources
    group.userData.baseColor = stat.color;
    return group;
  }

  spawn(kind: EnemyKind, x: number, z: number, difficulty: number, wave: number): EnemyEntity | null {
    const e = this.pools[kind].acquire();
    if (!e) return null;
    const stat = KIND_STATS[kind];
    const hpScale = Math.pow(difficulty, 1.18);
    const speedScale = 1 + (difficulty - 1) * 0.22;
    const bulletScale = 1 + (difficulty - 1) * 0.25;

    e.x = x;
    e.z = z;
    e.baseX = x;
    e.vx = 0;
    e.vz = stat.baseSpeed * Math.min(2.1, speedScale);
    e.maxHp = Math.round(stat.baseHp * hpScale * (kind === 'boss' ? 1 + Math.floor(wave / 10) * 0.28 : 1));
    e.hp = e.maxHp;
    e.speed = e.vz;
    e.bulletSpeed = stat.baseBulletSpeed * Math.min(2.05, bulletScale);
    e.scoreValue = Math.round(stat.score * (1 + (difficulty - 1) * 0.35));
    e.xpValue = Math.round(stat.xp * (1 + (difficulty - 1) * 0.22));
    e.fireCooldown = kind === 'boss' ? 1.2 : kind === 'elite' ? 0.9 : 0.7 + Math.random() * 1.1;
    e.phaseTimer = 0;
    e.age = 0;
    e.waveIndex = wave;
    e.patternPhase = 0;
    e.hitFlash = 0;
    e.displayName =
      kind === 'boss' ? `星渊无畏舰 Mk.${Math.max(1, Math.floor(wave / 10))}` : kind === 'elite' ? `精英巡洋舰 W${wave}` : stat.name;

    e.mesh.position.set(x, 0, z);
    e.mesh.rotation.set(0, 0, 0);
    e.mesh.scale.setScalar(1);
    e.mesh.visible = true;
    return e;
  }

  update(
    dt: number,
    playerX: number,
    playerZ: number,
    difficulty: number,
    bullets: BulletManager,
    onEscape: (e: EnemyEntity) => void,
  ): void {
    for (const kind of this.allKinds) {
      this.pools[kind].forEachActive((e) => {
        e.age += dt;
        if (e.hitFlash > 0) {
          e.hitFlash = Math.max(0, e.hitFlash - dt * 8);
          const s = 1 + e.hitFlash * 0.08;
          e.mesh.scale.setScalar(s);
        } else {
          e.mesh.scale.setScalar(1);
        }

        const spinner = e.mesh.getObjectByName('spinner');
        if (spinner) spinner.rotation.y += dt * 2.8;
        const ring = e.mesh.getObjectByName('ring');
        if (ring) ring.rotation.z -= dt * 1.6;

        this.updateBehavior(e, dt, playerX, playerZ, difficulty, bullets);

        e.mesh.position.set(e.x, 0, e.z);
        if (e.z > PLAY_BOUNDS.despawnZ && !e.isBossLike) {
          this.release(e);
          onEscape(e);
        }
      });
    }
  }

  private updateBehavior(
    e: EnemyEntity,
    dt: number,
    playerX: number,
    playerZ: number,
    difficulty: number,
    bullets: BulletManager,
  ): void {
    const bulletDamage = 10 + Math.min(18, Math.floor((difficulty - 1) * 4));

    if (e.kind === 'scout') {
      e.z += e.speed * dt;
      e.x = e.baseX + Math.sin(e.age * 2.4 + e.baseX) * 2.6;
      e.x = Math.max(PLAY_BOUNDS.minX + 0.5, Math.min(PLAY_BOUNDS.maxX - 0.5, e.x));
      e.mesh.rotation.z = -Math.cos(e.age * 2.4 + e.baseX) * 0.3;
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0 && e.z > -28 && e.z < 5) {
        e.fireCooldown = Math.max(1.2, 2.5 - difficulty * 0.12);
        this.fireAimed(e, playerX, playerZ, bullets, bulletDamage, 0xfb923c, 0.9);
      }
    } else if (e.kind === 'shooter') {
      if (e.z < -10) {
        e.z += e.speed * 1.45 * dt;
      } else {
        e.z += e.speed * 0.35 * dt;
      }
      e.x = e.baseX + Math.sin(e.age * 1.4) * 4.2;
      e.x = Math.max(PLAY_BOUNDS.minX + 1, Math.min(PLAY_BOUNDS.maxX - 1, e.x));
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0 && e.z > -26) {
        e.fireCooldown = Math.max(0.95, 1.85 - difficulty * 0.1);
        this.fireAimedSpread(e, playerX, playerZ, 3, 0.22, bullets, bulletDamage, 0xe879f9, 0.95);
      }
    } else if (e.kind === 'kamikaze') {
      const dx = playerX - e.x;
      const dz = playerZ - e.z;
      const dist = Math.hypot(dx, dz) || 1;
      if (e.z < playerZ - 2) {
        e.vx += ((dx / dist) * e.speed * 0.72 - e.vx) * Math.min(1, dt * 3.8);
      }
      e.vz = e.speed;
      e.x = Math.max(PLAY_BOUNDS.minX, Math.min(PLAY_BOUNDS.maxX, e.x + e.vx * dt));
      e.z += e.vz * dt;
      e.mesh.rotation.y = Math.atan2(e.vx, e.vz);
      e.mesh.rotation.z += dt * 4.2;
    } else if (e.kind === 'tank') {
      e.z += e.speed * dt;
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0 && e.z > -28 && e.z < 6) {
        e.fireCooldown = Math.max(1.15, 2.2 - difficulty * 0.1);
        const count = 5;
        for (let i = 0; i < count; i++) {
          const angle = Math.PI * 0.5 + (i - (count - 1) / 2) * 0.26;
          bullets.spawnEnemyBullet(
            e.x,
            e.z + 1.0,
            Math.cos(angle) * e.bulletSpeed,
            Math.sin(angle) * e.bulletSpeed,
            bulletDamage + 4,
            0xfacc15,
            1.15,
          );
        }
      }
    } else if (e.kind === 'elite') {
      const targetZ = -11.5;
      if (e.z < targetZ) {
        e.z += e.speed * 2.2 * dt;
      } else {
        e.x = Math.sin(e.age * 0.85) * 9.5;
        e.z = targetZ + Math.sin(e.age * 1.6) * 2.2;
      }
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0 && e.z > -20) {
        e.patternPhase = (e.patternPhase + 1) % 2;
        if (e.patternPhase === 0) {
          e.fireCooldown = Math.max(0.85, 1.45 - difficulty * 0.08);
          const count = 10;
          const offset = e.age * 0.9;
          for (let i = 0; i < count; i++) {
            const a = offset + (i / count) * Math.PI * 2;
            bullets.spawnEnemyBullet(
              e.x,
              e.z,
              Math.cos(a) * e.bulletSpeed * 0.82,
              Math.sin(a) * e.bulletSpeed * 0.82,
              bulletDamage + 3,
              0xc084fc,
              1.05,
            );
          }
        } else {
          e.fireCooldown = Math.max(0.75, 1.25 - difficulty * 0.07);
          this.fireAimedSpread(e, playerX, playerZ, 5, 0.16, bullets, bulletDamage + 4, 0x38bdf8, 1.05);
        }
      }
    } else if (e.kind === 'boss') {
      const targetZ = -12.5;
      if (e.z < targetZ) {
        e.z += e.speed * 2.4 * dt;
      } else {
        e.x = Math.sin(e.age * 0.58) * 8.2;
        e.z = targetZ + Math.cos(e.age * 0.95) * 1.8;
      }
      e.mesh.rotation.z = -Math.cos(e.age * 0.58) * 0.1;

      e.fireCooldown -= dt;
      e.phaseTimer += dt;
      if (e.fireCooldown <= 0 && e.z > -18) {
        const mode = Math.floor(e.phaseTimer / 4.2) % 3;
        if (mode === 0) {
          // Wing cannons aimed fan
          e.fireCooldown = Math.max(0.65, 1.05 - difficulty * 0.05);
          this.fireAimedSpread(e, playerX, playerZ, 5, 0.18, bullets, bulletDamage + 4, 0xf87171, 1.15);
          bullets.spawnEnemyBullet(e.x - 4.1, e.z + 2.0, 0, e.bulletSpeed * 1.05, bulletDamage + 4, 0xfbbf24, 1.15);
          bullets.spawnEnemyBullet(e.x + 4.1, e.z + 2.0, 0, e.bulletSpeed * 1.05, bulletDamage + 4, 0xfbbf24, 1.15);
        } else if (mode === 1) {
          // Rotating radial ring
          e.fireCooldown = Math.max(0.55, 0.85 - difficulty * 0.04);
          const count = 12;
          const rot = e.age * 1.65;
          for (let i = 0; i < count; i++) {
            const a = rot + (i / count) * Math.PI * 2;
            bullets.spawnEnemyBullet(
              e.x,
              e.z + 0.5,
              Math.cos(a) * e.bulletSpeed * 0.72,
              Math.sin(a) * e.bulletSpeed * 0.72,
              bulletDamage + 2,
              0xfb923c,
              1.05,
            );
          }
        } else {
          // Rapid aimed twin stream
          e.fireCooldown = 0.34;
          this.fireAimed(e, playerX - 0.8, playerZ, bullets, bulletDamage + 3, 0xf43f5e, 1.05, -3.5);
          this.fireAimed(e, playerX + 0.8, playerZ, bullets, bulletDamage + 3, 0xf43f5e, 1.05, 3.5);
        }
      }
    }
  }

  private fireAimed(
    e: EnemyEntity,
    tx: number,
    tz: number,
    bullets: BulletManager,
    damage: number,
    color: number,
    scale: number,
    offsetX = 0,
  ): void {
    const ox = e.x + offsetX;
    const dx = tx - ox;
    const dz = tz - e.z;
    const dist = Math.hypot(dx, dz) || 1;
    bullets.spawnEnemyBullet(
      ox,
      e.z + 0.8,
      (dx / dist) * e.bulletSpeed,
      (dz / dist) * e.bulletSpeed,
      damage,
      color,
      scale,
    );
  }

  private fireAimedSpread(
    e: EnemyEntity,
    tx: number,
    tz: number,
    count: number,
    stepAngle: number,
    bullets: BulletManager,
    damage: number,
    color: number,
    scale: number,
  ): void {
    const baseAngle = Math.atan2(tz - e.z, tx - e.x);
    for (let i = 0; i < count; i++) {
      const a = baseAngle + (i - (count - 1) / 2) * stepAngle;
      bullets.spawnEnemyBullet(
        e.x,
        e.z + 0.9,
        Math.cos(a) * e.bulletSpeed,
        Math.sin(a) * e.bulletSpeed,
        damage,
        color,
        scale,
      );
    }
  }

  findNearest(x: number, z: number): { x: number; z: number } | null {
    let best: { x: number; z: number } | null = null;
    let bestSq = Infinity;
    this.forEachActive((e) => {
      if (e.z < PLAY_BOUNDS.spawnZ + 2 || e.z > PLAY_BOUNDS.maxZ + 2) return;
      const dx = e.x - x;
      const dz = e.z - z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestSq) {
        bestSq = dSq;
        best = { x: e.x, z: e.z };
      }
    });
    return best;
  }

  getActiveBossLike(): EnemyEntity | null {
    let found: EnemyEntity | null = null;
    this.pools.boss.forEachActive((b) => {
      found = b;
    });
    if (found) return found;
    this.pools.elite.forEachActive((el) => {
      if (!found) found = el;
    });
    return found;
  }

  forEachActive(fn: (e: EnemyEntity) => void): void {
    for (const kind of this.allKinds) {
      this.pools[kind].forEachActive(fn);
    }
  }

  get activeCount(): number {
    let total = 0;
    for (const kind of this.allKinds) {
      total += this.pools[kind].activeCount;
    }
    return total;
  }

  release(e: EnemyEntity): void {
    e.mesh.visible = false;
    this.pools[e.kind].release(e);
  }

  clearAll(): void {
    for (const kind of this.allKinds) {
      this.pools[kind].releaseAll((e) => {
        e.mesh.visible = false;
      });
    }
  }
}
