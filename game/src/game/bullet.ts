import * as THREE from 'three';
import { ObjectPool, type Poolable } from './objectPool';
import { PLAY_BOUNDS } from './types';

export interface Bullet extends Poolable {
  mesh: THREE.Group;
  coreMat: THREE.MeshBasicMaterial;
  trailMat: THREE.MeshBasicMaterial;
  x: number;
  z: number;
  vx: number;
  vz: number;
  damage: number;
  radius: number;
  fromPlayer: boolean;
  life: number;
  homing: boolean;
}

export class BulletManager {
  private readonly playerPool: ObjectPool<Bullet>;
  private readonly enemyPool: ObjectPool<Bullet>;

  constructor(scene: THREE.Scene) {
    const pCoreGeo = new THREE.BoxGeometry(0.2, 0.16, 1.05);
    const pTrailGeo = new THREE.BoxGeometry(0.11, 0.08, 1.9);
    const eCoreGeo = new THREE.OctahedronGeometry(0.32, 0);
    const eTrailGeo = new THREE.ConeGeometry(0.22, 1.25, 5);
    eTrailGeo.rotateX(Math.PI / 2);

    this.playerPool = new ObjectPool<Bullet>(90, 220, () => {
      const group = new THREE.Group();
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      const trailMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const core = new THREE.Mesh(pCoreGeo, coreMat);
      const trail = new THREE.Mesh(pTrailGeo, trailMat);
      trail.position.z = 1.1;
      group.add(core, trail);
      group.visible = false;
      scene.add(group);
      return {
        active: false,
        mesh: group,
        coreMat,
        trailMat,
        x: 0,
        z: 0,
        vx: 0,
        vz: -48,
        damage: 10,
        radius: 0.42,
        fromPlayer: true,
        life: 0,
        homing: false,
      };
    });

    this.enemyPool = new ObjectPool<Bullet>(120, 260, () => {
      const group = new THREE.Group();
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xffedd5 });
      const trailMat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const core = new THREE.Mesh(eCoreGeo, coreMat);
      const trail = new THREE.Mesh(eTrailGeo, trailMat);
      trail.position.z = -0.65;
      group.add(core, trail);
      group.visible = false;
      scene.add(group);
      return {
        active: false,
        mesh: group,
        coreMat,
        trailMat,
        x: 0,
        z: 0,
        vx: 0,
        vz: 14,
        damage: 12,
        radius: 0.36,
        fromPlayer: false,
        life: 0,
        homing: false,
      };
    });
  }

  spawnPlayerBullet(
    x: number,
    z: number,
    vx: number,
    vz: number,
    damage: number,
    color = 0x38bdf8,
    scale = 1,
    homing = false,
  ): void {
    const b = this.playerPool.acquire();
    if (!b) return;
    b.x = x;
    b.z = z;
    b.vx = vx;
    b.vz = vz;
    b.damage = damage;
    b.radius = 0.42 * scale;
    b.life = 0;
    b.homing = homing;
    b.coreMat.color.setHex(0xf8fafc);
    b.trailMat.color.setHex(color);
    b.mesh.scale.set(scale, scale, scale);
    b.mesh.position.set(x, 0, z);
    b.mesh.rotation.y = Math.atan2(vx, vz) + Math.PI;
    b.mesh.visible = true;
  }

  spawnEnemyBullet(
    x: number,
    z: number,
    vx: number,
    vz: number,
    damage: number,
    color = 0xf43f5e,
    scale = 1,
  ): void {
    const b = this.enemyPool.acquire();
    if (!b) return;
    b.x = x;
    b.z = z;
    b.vx = vx;
    b.vz = vz;
    b.damage = damage;
    b.radius = 0.34 * scale;
    b.life = 0;
    b.homing = false;
    b.coreMat.color.setHex(0xfff1f2);
    b.trailMat.color.setHex(color);
    b.mesh.scale.setScalar(scale);
    b.mesh.position.set(x, 0, z);
    b.mesh.rotation.y = Math.atan2(vx, vz);
    b.mesh.visible = true;
  }

  update(
    dt: number,
    findNearestEnemy?: (x: number, z: number) => { x: number; z: number } | null,
  ): void {
    this.playerPool.forEachActive((b) => {
      b.life += dt;
      if (b.homing && findNearestEnemy && b.life < 2.2) {
        const target = findNearestEnemy(b.x, b.z);
        if (target) {
          const dx = target.x - b.x;
          const dz = target.z - b.z;
          const dist = Math.hypot(dx, dz) || 1;
          const speed = Math.hypot(b.vx, b.vz) || 34;
          const desiredVx = (dx / dist) * speed;
          const desiredVz = (dz / dist) * speed;
          const steer = Math.min(1, dt * 6.5);
          b.vx += (desiredVx - b.vx) * steer;
          b.vz += (desiredVz - b.vz) * steer;
          const norm = Math.hypot(b.vx, b.vz) || 1;
          b.vx = (b.vx / norm) * speed;
          b.vz = (b.vz / norm) * speed;
          b.mesh.rotation.y = Math.atan2(b.vx, b.vz) + Math.PI;
        }
      }
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.mesh.position.set(b.x, 0, b.z);
      if (
        b.z < PLAY_BOUNDS.spawnZ - 6 ||
        b.z > PLAY_BOUNDS.despawnZ + 2 ||
        b.x < PLAY_BOUNDS.minX - 6 ||
        b.x > PLAY_BOUNDS.maxX + 6 ||
        b.life > 3.5
      ) {
        this.releasePlayerBullet(b);
      }
    });

    this.enemyPool.forEachActive((b) => {
      b.life += dt;
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.mesh.position.set(b.x, 0, b.z);
      b.mesh.rotation.z += dt * 7;
      if (
        b.z < PLAY_BOUNDS.spawnZ - 4 ||
        b.z > PLAY_BOUNDS.despawnZ + 2 ||
        b.x < PLAY_BOUNDS.minX - 6 ||
        b.x > PLAY_BOUNDS.maxX + 6 ||
        b.life > 6
      ) {
        this.releaseEnemyBullet(b);
      }
    });
  }

  forEachPlayerBullet(fn: (b: Bullet) => void): void {
    this.playerPool.forEachActive(fn);
  }

  forEachEnemyBullet(fn: (b: Bullet) => void): void {
    this.enemyPool.forEachActive(fn);
  }

  releasePlayerBullet(b: Bullet): void {
    b.mesh.visible = false;
    this.playerPool.release(b);
  }

  releaseEnemyBullet(b: Bullet): void {
    b.mesh.visible = false;
    this.enemyPool.release(b);
  }

  clearEnemyBullets(onClear?: (x: number, z: number) => void): void {
    this.enemyPool.releaseAll((b) => {
      b.mesh.visible = false;
      if (onClear) onClear(b.x, b.z);
    });
  }

  clearAll(): void {
    this.playerPool.releaseAll((b) => {
      b.mesh.visible = false;
    });
    this.enemyPool.releaseAll((b) => {
      b.mesh.visible = false;
    });
  }
}
