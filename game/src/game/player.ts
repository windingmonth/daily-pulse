import * as THREE from 'three';
import { createGlowMaterial, createHullMaterial, createShieldTexture } from './materials';
import { PLAY_BOUNDS, type InputState, type UpgradeLevels } from './types';
import type { BulletManager } from './bullet';

export class PlayerShip {
  readonly group = new THREE.Group();
  readonly hitRadius = 0.72;
  x = 0;
  z = 9;
  invulnTimer = 0;

  private readonly thrusterLeft: THREE.Mesh;
  private readonly thrusterRight: THREE.Mesh;
  private readonly shieldMesh: THREE.Mesh;
  private readonly shieldMat: THREE.MeshBasicMaterial;
  private readonly shieldTex: THREE.CanvasTexture;
  private readonly wingmen: THREE.Mesh[] = [];
  private fireCooldown = 0;
  private wingmanCooldown = 0;
  private rollAngle = 0;
  private pitchAngle = 0;
  private animTime = 0;
  private shieldFlash = 0;

  constructor(scene: THREE.Scene) {
    const bodyMat = createHullMaterial(0xe2e8f0, 0x1e293b, 0.25, 0.68, 0.25);
    const accentMat = createHullMaterial(0x6366f1, 0x4f46e5, 0.45, 0.5, 0.28);
    const wingMat = createHullMaterial(0x38bdf8, 0x0284c7, 0.35, 0.6, 0.3);
    const canopyMat = createHullMaterial(0x0ea5e9, 0x38bdf8, 0.9, 0.2, 0.12);

    // Nose & central fuselage facing -Z
    const noseGeo = new THREE.ConeGeometry(0.45, 2.0, 5);
    noseGeo.rotateX(-Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, bodyMat);
    nose.position.set(0, 0, -0.95);

    const coreGeo = new THREE.BoxGeometry(0.95, 0.42, 1.55);
    const core = new THREE.Mesh(coreGeo, accentMat);
    core.position.set(0, 0, 0.28);

    // Cockpit canopy
    const canopyGeo = new THREE.OctahedronGeometry(0.32, 0);
    canopyGeo.scale(0.85, 0.65, 1.65);
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.set(0, 0.28, -0.18);

    // Main delta wings
    const wingGeo = new THREE.BoxGeometry(3.3, 0.12, 0.95);
    const wing = new THREE.Mesh(wingGeo, wingMat);
    wing.position.set(0, -0.05, 0.35);

    // Forward swept wingtips
    const tipGeo = new THREE.ConeGeometry(0.24, 1.0, 4);
    tipGeo.rotateX(-Math.PI / 2);
    const tipL = new THREE.Mesh(tipGeo, bodyMat);
    tipL.position.set(-1.62, 0.02, 0.25);
    const tipR = new THREE.Mesh(tipGeo, bodyMat);
    tipR.position.set(1.62, 0.02, 0.25);

    // Vertical twin tail fins
    const finGeo = new THREE.BoxGeometry(0.1, 0.62, 0.65);
    const finL = new THREE.Mesh(finGeo, accentMat);
    finL.position.set(-0.52, 0.32, 0.78);
    finL.rotation.z = 0.25;
    const finR = new THREE.Mesh(finGeo, accentMat);
    finR.position.set(0.52, 0.32, 0.78);
    finR.rotation.z = -0.25;

    // Thruster flames
    const flameGeo = new THREE.ConeGeometry(0.2, 1.05, 6);
    flameGeo.rotateX(Math.PI / 2);
    const flameMat = createGlowMaterial(0x22d3ee, 0.92);
    this.thrusterLeft = new THREE.Mesh(flameGeo, flameMat);
    this.thrusterLeft.position.set(-0.34, -0.02, 1.52);
    this.thrusterRight = new THREE.Mesh(flameGeo, flameMat);
    this.thrusterRight.position.set(0.34, -0.02, 1.52);

    this.group.add(nose, core, canopy, wing, tipL, tipR, finL, finR, this.thrusterLeft, this.thrusterRight);

    // Wingman drones (max 4, toggled by wingman upgrade)
    const droneGeo = new THREE.OctahedronGeometry(0.32, 0);
    const droneMat = createHullMaterial(0xc084fc, 0x9333ea, 0.75, 0.4, 0.25);
    for (let i = 0; i < 4; i++) {
      const drone = new THREE.Mesh(droneGeo, droneMat);
      drone.visible = false;
      this.wingmen.push(drone);
      this.group.add(drone);
    }

    // Shield energy dome
    this.shieldTex = createShieldTexture();
    this.shieldTex.repeat.set(2, 2);
    this.shieldMat = new THREE.MeshBasicMaterial({
      map: this.shieldTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shieldGeo = new THREE.SphereGeometry(2.05, 18, 12);
    this.shieldMesh = new THREE.Mesh(shieldGeo, this.shieldMat);
    this.shieldMesh.visible = false;
    this.group.add(this.shieldMesh);

    this.group.position.set(this.x, 0, this.z);
    scene.add(this.group);
  }

  reset(): void {
    this.x = 0;
    this.z = 9;
    this.invulnTimer = 0.8;
    this.fireCooldown = 0;
    this.wingmanCooldown = 0;
    this.rollAngle = 0;
    this.pitchAngle = 0;
    this.shieldFlash = 0;
    this.group.visible = true;
    this.group.position.set(this.x, 0, this.z);
  }

  flashShield(): void {
    this.shieldFlash = 1;
  }

  update(
    dt: number,
    input: InputState,
    upgrades: UpgradeLevels,
    hasShield: boolean,
    bullets: BulletManager,
    onShoot: (level: number) => void,
  ): void {
    this.animTime += dt;
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.group.visible = Math.floor(this.animTime * 20) % 2 === 0;
    } else {
      this.group.visible = true;
    }

    const moveSpeed = 16.5 * (1 + upgrades.moveSpeed * 0.14);
    let vx = 0;
    let vz = 0;

    if (input.joyActive) {
      vx = input.joyX * moveSpeed;
      vz = input.joyZ * moveSpeed;
    } else {
      let kx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      let kz = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      if (kx !== 0 || kz !== 0) {
        const len = Math.hypot(kx, kz);
        vx = (kx / len) * moveSpeed;
        vz = (kz / len) * moveSpeed;
      } else if (input.mouseActive) {
        const dx = input.mouseX - this.x;
        const dz = input.mouseZ - this.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.18) {
          const spd = Math.min(moveSpeed * 1.45, dist * 10);
          vx = (dx / dist) * spd;
          vz = (dz / dist) * spd;
        }
      }
    }

    this.x = Math.max(PLAY_BOUNDS.minX, Math.min(PLAY_BOUNDS.maxX, this.x + vx * dt));
    this.z = Math.max(PLAY_BOUNDS.minZ, Math.min(PLAY_BOUNDS.maxZ, this.z + vz * dt));
    this.group.position.set(this.x, 0, this.z);

    // Smooth banking roll & subtle pitch
    const targetRoll = -Math.max(-1, Math.min(1, vx / moveSpeed)) * 0.42;
    const targetPitch = Math.max(-1, Math.min(1, vz / moveSpeed)) * 0.12;
    this.rollAngle += (targetRoll - this.rollAngle) * Math.min(1, dt * 11);
    this.pitchAngle += (targetPitch - this.pitchAngle) * Math.min(1, dt * 9);
    this.group.rotation.z = this.rollAngle;
    this.group.rotation.x = this.pitchAngle;

    // Thruster flicker
    const flicker = 0.8 + Math.sin(this.animTime * 48) * 0.25 + Math.random() * 0.18;
    this.thrusterLeft.scale.set(1, 1, flicker);
    this.thrusterRight.scale.set(1, 1, flicker * (0.95 + Math.random() * 0.1));

    // Shield dome animation
    this.shieldMesh.visible = hasShield;
    if (hasShield) {
      this.shieldTex.offset.y += dt * 0.4;
      this.shieldMesh.rotation.y += dt * 0.8;
      if (this.shieldFlash > 0) {
        this.shieldFlash = Math.max(0, this.shieldFlash - dt * 4);
      }
      const pulse = 0.18 + Math.sin(this.animTime * 4.5) * 0.06 + this.shieldFlash * 0.55;
      this.shieldMat.opacity = Math.min(0.85, pulse);
      this.shieldMesh.scale.setScalar(1 + this.shieldFlash * 0.12);
    }

    // Wingmen orbit
    const wingCount = Math.min(4, upgrades.wingman);
    const offsets: Array<[number, number]> = [
      [-2.4, 0.2],
      [2.4, 0.2],
      [-3.5, 1.0],
      [3.5, 1.0],
    ];
    for (let i = 0; i < this.wingmen.length; i++) {
      const drone = this.wingmen[i];
      drone.visible = i < wingCount;
      if (drone.visible) {
        const [ox, oz] = offsets[i];
        drone.position.set(ox, Math.sin(this.animTime * 5 + i) * 0.25, oz + Math.cos(this.animTime * 4 + i) * 0.2);
        drone.rotation.y += dt * 3.5;
      }
    }

    // Auto-fire main weapons
    const baseInterval = 0.175;
    const rateMultiplier = Math.pow(0.84, upgrades.fireRate);
    const fireInterval = Math.max(0.055, baseInterval * rateMultiplier);
    this.fireCooldown -= dt;
    if (this.fireCooldown <= 0) {
      this.fireCooldown = fireInterval;
      this.fireMainWeapon(upgrades, bullets);
      onShoot(upgrades.mainWeapon);
    }

    // Side wingmen homing bolts
    if (wingCount > 0) {
      this.wingmanCooldown -= dt;
      if (this.wingmanCooldown <= 0) {
        this.wingmanCooldown = Math.max(0.28, 0.62 * Math.pow(0.9, upgrades.fireRate));
        const dmg = 14 * (1 + upgrades.damage * 0.25);
        for (let i = 0; i < wingCount; i++) {
          const [ox, oz] = offsets[i];
          bullets.spawnPlayerBullet(
            this.x + ox,
            this.z + oz - 0.6,
            (i % 2 === 0 ? -1 : 1) * 4.5,
            -35,
            dmg,
            0xc084fc,
            0.95,
            true,
          );
        }
      }
    }
  }

  private fireMainWeapon(upgrades: UpgradeLevels, bullets: BulletManager): void {
    const lv = upgrades.mainWeapon;
    const dmg = 12 * (1 + upgrades.damage * 0.25) * (1 + (lv - 1) * 0.1);
    const speed = -52;

    if (lv <= 1) {
      bullets.spawnPlayerBullet(this.x, this.z - 1.5, 0, speed, dmg * 1.15, 0x38bdf8, 1.05);
    } else if (lv === 2) {
      bullets.spawnPlayerBullet(this.x - 0.55, this.z - 1.35, 0, speed, dmg * 0.85, 0x38bdf8, 1.0);
      bullets.spawnPlayerBullet(this.x + 0.55, this.z - 1.35, 0, speed, dmg * 0.85, 0x38bdf8, 1.0);
    } else if (lv === 3) {
      bullets.spawnPlayerBullet(this.x, this.z - 1.55, 0, speed, dmg * 0.95, 0x22d3ee, 1.15);
      bullets.spawnPlayerBullet(this.x - 0.85, this.z - 1.05, -6, speed * 0.96, dmg * 0.72, 0x38bdf8, 0.95);
      bullets.spawnPlayerBullet(this.x + 0.85, this.z - 1.05, 6, speed * 0.96, dmg * 0.72, 0x38bdf8, 0.95);
    } else if (lv === 4) {
      bullets.spawnPlayerBullet(this.x - 0.55, this.z - 1.45, 0, speed, dmg * 0.88, 0x22d3ee, 1.12);
      bullets.spawnPlayerBullet(this.x + 0.55, this.z - 1.45, 0, speed, dmg * 0.88, 0x22d3ee, 1.12);
      bullets.spawnPlayerBullet(this.x - 1.15, this.z - 0.9, -9.5, speed * 0.94, dmg * 0.68, 0x818cf8, 0.95);
      bullets.spawnPlayerBullet(this.x + 1.15, this.z - 0.9, 9.5, speed * 0.94, dmg * 0.68, 0x818cf8, 0.95);
    } else if (lv === 5) {
      bullets.spawnPlayerBullet(this.x, this.z - 1.65, 0, speed * 1.04, dmg * 1.05, 0x34d399, 1.25);
      bullets.spawnPlayerBullet(this.x - 0.7, this.z - 1.35, -3.5, speed, dmg * 0.78, 0x22d3ee, 1.05);
      bullets.spawnPlayerBullet(this.x + 0.7, this.z - 1.35, 3.5, speed, dmg * 0.78, 0x22d3ee, 1.05);
      bullets.spawnPlayerBullet(this.x - 1.35, this.z - 0.8, -12, speed * 0.92, dmg * 0.68, 0x818cf8, 0.92);
      bullets.spawnPlayerBullet(this.x + 1.35, this.z - 0.8, 12, speed * 0.92, dmg * 0.68, 0x818cf8, 0.92);
    } else {
      // Max level plasma storm
      bullets.spawnPlayerBullet(this.x, this.z - 1.75, 0, speed * 1.08, dmg * 1.2, 0xfacc15, 1.38);
      bullets.spawnPlayerBullet(this.x - 0.62, this.z - 1.45, -2.5, speed * 1.02, dmg * 0.85, 0x38bdf8, 1.12);
      bullets.spawnPlayerBullet(this.x + 0.62, this.z - 1.45, 2.5, speed * 1.02, dmg * 0.85, 0x38bdf8, 1.12);
      bullets.spawnPlayerBullet(this.x - 1.2, this.z - 1.0, -9, speed * 0.96, dmg * 0.72, 0xa855f7, 1.0);
      bullets.spawnPlayerBullet(this.x + 1.2, this.z - 1.0, 9, speed * 0.96, dmg * 0.72, 0xa855f7, 1.0);
      bullets.spawnPlayerBullet(this.x - 1.65, this.z - 0.6, -16, speed * 0.9, dmg * 0.65, 0xf472b6, 0.9);
      bullets.spawnPlayerBullet(this.x + 1.65, this.z - 0.6, 16, speed * 0.9, dmg * 0.65, 0xf472b6, 0.9);
    }
  }
}
