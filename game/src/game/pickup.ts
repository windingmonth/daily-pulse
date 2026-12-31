import * as THREE from 'three';
import { ObjectPool, type Poolable } from './objectPool';
import { PICKUP_META, PLAY_BOUNDS, type PickupKind } from './types';
import { createGlowMaterial } from './materials';

export interface PickupItem extends Poolable {
  mesh: THREE.Group;
  gem: THREE.Mesh;
  gemMat: THREE.MeshStandardMaterial;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  kind: PickupKind;
  x: number;
  z: number;
  vz: number;
  radius: number;
  value: number;
  age: number;
}

export class PickupManager {
  private readonly pool: ObjectPool<PickupItem>;

  constructor(scene: THREE.Scene) {
    const gemGeo = new THREE.OctahedronGeometry(0.55, 0);
    const ringGeo = new THREE.TorusGeometry(0.82, 0.08, 6, 16);
    ringGeo.rotateX(Math.PI / 2);

    this.pool = new ObjectPool<PickupItem>(40, 90, () => {
      const group = new THREE.Group();
      const gemMat = new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0xa855f7,
        emissiveIntensity: 0.9,
        flatShading: true,
        metalness: 0.35,
        roughness: 0.2,
      });
      const gem = new THREE.Mesh(gemGeo, gemMat);
      const ringMat = createGlowMaterial(0xc084fc, 0.72);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      group.add(gem, ring);
      group.visible = false;
      scene.add(group);
      return {
        active: false,
        mesh: group,
        gem,
        gemMat,
        ring,
        ringMat,
        kind: 'xp',
        x: 0,
        z: 0,
        vz: 7,
        radius: 0.95,
        value: 15,
        age: 0,
      };
    });
  }

  spawn(kind: PickupKind, x: number, z: number, value = 20): void {
    const p = this.pool.acquire();
    if (!p) return;
    const meta = PICKUP_META[kind];
    p.kind = kind;
    p.x = x;
    p.z = z;
    p.vz = kind === 'xp' ? 5.2 + Math.random() * 1.8 : 6.4;
    p.radius = kind === 'xp' ? 0.85 : 1.1;
    p.value = value;
    p.age = 0;

    p.gemMat.color.setHex(meta.color);
    p.gemMat.emissive.setHex(meta.color);
    p.ringMat.color.setHex(meta.color);
    const scale = kind === 'xp' ? 0.75 : 1.18;
    p.mesh.scale.setScalar(scale);
    p.mesh.position.set(x, 0.15, z);
    p.mesh.visible = true;
  }

  update(dt: number, playerX: number, playerZ: number, magnetRange: number): void {
    const magSq = magnetRange * magnetRange;
    this.pool.forEachActive((p) => {
      p.age += dt;
      const dx = playerX - p.x;
      const dz = playerZ - p.z;
      const dSq = dx * dx + dz * dz;

      const effectiveRange = p.kind === 'xp' ? magSq : magSq * 0.55;
      if (dSq < effectiveRange && dSq > 0.01) {
        const dist = Math.sqrt(dSq);
        const pull = p.kind === 'xp' ? 24 : 18;
        p.x += (dx / dist) * pull * dt;
        p.z += (dz / dist) * pull * dt;
      } else {
        p.z += p.vz * dt;
      }

      p.gem.rotation.y += dt * 3.8;
      p.gem.rotation.x += dt * 1.4;
      p.ring.rotation.z += dt * 2.2;
      p.mesh.position.set(p.x, 0.15 + Math.sin(p.age * 5) * 0.18, p.z);

      if (p.z > PLAY_BOUNDS.despawnZ + 2 || p.age > 16) {
        this.release(p);
      }
    });
  }

  forEachActive(fn: (p: PickupItem) => void): void {
    this.pool.forEachActive(fn);
  }

  release(p: PickupItem): void {
    p.mesh.visible = false;
    this.pool.release(p);
  }

  clear(): void {
    this.pool.releaseAll((p) => {
      p.mesh.visible = false;
    });
  }
}
