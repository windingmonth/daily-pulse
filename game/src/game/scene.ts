import * as THREE from 'three';
import { createGridTexture } from './materials';

export class GameScene {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly playfieldPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private readonly container: HTMLElement;
  private readonly gridMesh: THREE.Mesh;
  private readonly gridTexture: THREE.CanvasTexture;
  private readonly starsNear: THREE.Points;
  private readonly starsFar: THREE.Points;
  private readonly propsGroup: THREE.Group;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private readonly intersectPoint = new THREE.Vector3();

  private shakeIntensity = 0;
  private readonly baseCamPos = new THREE.Vector3(0, 30, 22);
  private readonly baseLookAt = new THREE.Vector3(0, 0, -5);
  private camFollowX = 0;
  private camFollowZ = 0;

  constructor(container: HTMLElement) {
    this.container = container;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x04050e);
    this.scene.fog = new THREE.FogExp2(0x050718, 0.0155);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.5, 180);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.appendChild(this.renderer.domElement);

    // Lighting rig
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.95);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.55);
    keyLight.position.set(14, 34, 18);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc084fc, 0.9);
    rimLight.position.set(-18, 12, -24);
    this.scene.add(rimLight);

    const fillPoint = new THREE.PointLight(0x22d3ee, 1.4, 55, 1.4);
    fillPoint.position.set(0, 6, 8);
    this.scene.add(fillPoint);

    // Scrolling neon grid plane beneath combat Y=0
    this.gridTexture = createGridTexture();
    this.gridTexture.repeat.set(9, 14);
    const gridGeo = new THREE.PlaneGeometry(86, 130);
    gridGeo.rotateX(-Math.PI / 2);
    const gridMat = new THREE.MeshBasicMaterial({
      map: this.gridTexture,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    this.gridMesh = new THREE.Mesh(gridGeo, gridMat);
    this.gridMesh.position.set(0, -3.6, -16);
    this.scene.add(this.gridMesh);

    // Side lane neon boundary rails
    const railGeo = new THREE.BoxGeometry(0.18, 0.12, 76);
    const railMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    const leftRail = new THREE.Mesh(railGeo, railMat);
    leftRail.position.set(-15.8, -0.6, -14);
    const rightRail = new THREE.Mesh(railGeo, railMat);
    rightRail.position.set(15.8, -0.6, -14);
    this.scene.add(leftRail, rightRail);

    // Dual-layer parallax starfield
    this.starsNear = this.createStarfield(320, 0.42, 0xe0f2fe, 92, 120, -2, -16);
    this.starsFar = this.createStarfield(480, 0.28, 0x818cf8, 125, 150, -14, -24);
    this.scene.add(this.starsNear, this.starsFar);

    // Low-poly background structures/asteroids for rich depth parallax
    this.propsGroup = new THREE.Group();
    this.populateSpaceProps();
    this.scene.add(this.propsGroup);

    window.addEventListener('resize', this.handleResize);
  }

  private createStarfield(
    count: number,
    size: number,
    color: number,
    spreadX: number,
    spreadZ: number,
    yBase: number,
    zCenter: number,
  ): THREE.Points {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spreadX;
      positions[i * 3 + 1] = yBase - Math.random() * 14;
      positions[i * 3 + 2] = zCenter + (Math.random() - 0.5) * spreadZ;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  private populateSpaceProps(): void {
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x0f172a,
      emissiveIntensity: 0.5,
      roughness: 0.85,
      metalness: 0.2,
      flatShading: true,
    });

    const ringGeo = new THREE.TorusGeometry(6, 0.14, 6, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });

    for (let i = 0; i < 16; i++) {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      const side = i % 2 === 0 ? -1 : 1;
      const scale = 1.2 + Math.random() * 2.8;
      rock.scale.set(scale, scale * 0.85, scale * 1.15);
      rock.position.set(
        side * (19 + Math.random() * 20),
        -7 - Math.random() * 9,
        -80 + Math.random() * 110,
      );
      rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      this.propsGroup.add(rock);
    }

    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.2;
      ring.position.set((i - 1) * 18, -10 - i * 2, -30 - i * 28);
      this.propsGroup.add(ring);
    }
  }

  addShake(amount: number): void {
    this.shakeIntensity = Math.min(1.8, Math.max(this.shakeIntensity, amount));
  }

  screenToPlayfieldXZ(clientX: number, clientY: number): { x: number; z: number } | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.playfieldPlane, this.intersectPoint);
    if (!hit) return null;
    return { x: hit.x, z: hit.z };
  }

  update(dt: number, playerX: number, playerZ: number, speedMultiplier = 1): void {
    // Scroll grid toward +Z (giving sensation of flying forward toward -Z)
    this.gridTexture.offset.y += dt * 0.72 * speedMultiplier;

    // Scroll star layers
    this.scrollStars(this.starsNear, dt * 18 * speedMultiplier, -76, 44);
    this.scrollStars(this.starsFar, dt * 7.5 * speedMultiplier, -99, 51);

    // Scroll background asteroids & rings
    for (let i = 0; i < this.propsGroup.children.length; i++) {
      const child = this.propsGroup.children[i];
      child.position.z += dt * (i < 16 ? 8.5 : 5.2) * speedMultiplier;
      if (i < 16) {
        child.rotation.x += dt * 0.25;
        child.rotation.y += dt * 0.35;
      } else {
        child.rotation.z += dt * 0.18;
      }
      if (child.position.z > 30) {
        child.position.z -= 110;
      }
    }

    // Subtle camera follow + decaying shake
    const targetX = playerX * 0.22;
    const targetZ = playerZ * 0.08;
    const lerpFactor = Math.min(1, dt * 5.2);
    this.camFollowX += (targetX - this.camFollowX) * lerpFactor;
    this.camFollowZ += (targetZ - this.camFollowZ) * lerpFactor;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0.005) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity * 1.3;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity * 0.9;
      this.shakeIntensity *= Math.pow(0.015, dt);
    } else {
      this.shakeIntensity = 0;
    }

    this.camera.position.set(
      this.baseCamPos.x + this.camFollowX + shakeX,
      this.baseCamPos.y + shakeY,
      this.baseCamPos.z + this.camFollowZ,
    );
    this.camera.lookAt(
      this.baseLookAt.x + this.camFollowX * 0.55,
      this.baseLookAt.y,
      this.baseLookAt.z + this.camFollowZ * 0.4,
    );
  }

  private scrollStars(points: THREE.Points, deltaZ: number, minZ: number, maxZ: number): void {
    const attr = points.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const span = maxZ - minZ;
    for (let i = 0; i < attr.count; i++) {
      let z = arr[i * 3 + 2] + deltaZ;
      if (z > maxZ) z -= span;
      arr[i * 3 + 2] = z;
    }
    attr.needsUpdate = true;
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  private readonly handleResize = (): void => {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    // Slightly widen FOV on narrow mobile viewports so horizontal playfield remains visible
    this.camera.fov = width / height < 0.78 ? 64 : 48;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  };

  dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    this.gridTexture.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
