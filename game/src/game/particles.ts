import * as THREE from 'three';
import { ObjectPool, type Poolable } from './objectPool';

interface Particle extends Poolable {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  rotY: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  isRing: boolean;
}

export class ParticleSystem {
  private readonly debrisPool: ObjectPool<Particle>;
  private readonly ringPool: ObjectPool<Particle>;
  private readonly debrisGeo = new THREE.OctahedronGeometry(0.32, 0);
  private readonly ringGeo: THREE.RingGeometry;

  constructor(scene: THREE.Scene) {
    this.ringGeo = new THREE.RingGeometry(0.75, 1.0, 24);
    this.ringGeo.rotateX(-Math.PI / 2);

    this.debrisPool = new ObjectPool<Particle>(120, 220, () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.debrisGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      return {
        active: false,
        mesh,
        mat,
        vx: 0,
        vy: 0,
        vz: 0,
        rotX: 0,
        rotY: 0,
        life: 0,
        maxLife: 0.4,
        startScale: 1,
        endScale: 0.01,
        isRing: false,
      };
    });

    this.ringPool = new ObjectPool<Particle>(12, 24, () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.ringGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      return {
        active: false,
        mesh,
        mat,
        vx: 0,
        vy: 0,
        vz: 0,
        rotX: 0,
        rotY: 0,
        life: 0,
        maxLife: 0.5,
        startScale: 1,
        endScale: 6,
        isRing: true,
      };
    });
  }

  burst(x: number, y: number, z: number, color: number, count = 12, speed = 10, scale = 1): void {
    for (let i = 0; i < count; i++) {
      const p = this.debrisPool.acquire();
      if (!p) break;
      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.35) * 0.9;
      const spd = speed * (0.35 + Math.random() * 0.85);
      p.vx = Math.cos(angle) * spd;
      p.vz = Math.sin(angle) * spd;
      p.vy = elev * spd;
      p.rotX = (Math.random() - 0.5) * 12;
      p.rotY = (Math.random() - 0.5) * 12;
      p.life = 0;
      p.maxLife = 0.25 + Math.random() * 0.38;
      p.startScale = scale * (0.55 + Math.random() * 0.9);
      p.endScale = 0.05;
      p.mat.color.setHex(i % 3 === 0 ? 0xffffff : color);
      p.mat.opacity = 1;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(p.startScale);
      p.mesh.visible = true;
    }
  }

  shockwave(x: number, y: number, z: number, color: number, endScale = 6, maxLife = 0.45): void {
    const r = this.ringPool.acquire();
    if (!r) return;
    r.life = 0;
    r.maxLife = maxLife;
    r.startScale = 0.35;
    r.endScale = endScale;
    r.mat.color.setHex(color);
    r.mat.opacity = 0.95;
    r.mesh.position.set(x, y, z);
    r.mesh.scale.setScalar(r.startScale);
    r.mesh.visible = true;
  }

  update(dt: number): void {
    this.debrisPool.forEachActive((p) => {
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.mesh.visible = false;
        this.debrisPool.release(p);
        return;
      }
      const t = p.life / p.maxLife;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vx *= 0.94;
      p.vz *= 0.94;
      p.mesh.rotation.x += p.rotX * dt;
      p.mesh.rotation.y += p.rotY * dt;
      const s = p.startScale + (p.endScale - p.startScale) * t;
      p.mesh.scale.setScalar(Math.max(0.01, s));
      p.mat.opacity = 1 - t * t;
    });

    this.ringPool.forEachActive((r) => {
      r.life += dt;
      if (r.life >= r.maxLife) {
        r.mesh.visible = false;
        this.ringPool.release(r);
        return;
      }
      const t = r.life / r.maxLife;
      const eased = 1 - Math.pow(1 - t, 3);
      r.mesh.scale.setScalar(r.startScale + (r.endScale - r.startScale) * eased);
      r.mat.opacity = (1 - t) * 0.9;
    });
  }

  clear(): void {
    this.debrisPool.releaseAll((p) => {
      p.mesh.visible = false;
    });
    this.ringPool.releaseAll((r) => {
      r.mesh.visible = false;
    });
  }
}
