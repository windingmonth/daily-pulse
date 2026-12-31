import * as THREE from 'three';

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeat = false,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

export function createGridTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      // Subtle horizon glow cell
      ctx.fillStyle = 'rgba(10, 14, 34, 0.35)';
      ctx.fillRect(0, 0, s, s);

      // Minor grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= s; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }

      // Major border
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.34)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, s - 2, s - 2);

      // Corner crosshair node
      ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.fillRect(0, 0, 5, 5);
      ctx.fillRect(s - 5, 0, 5, 5);
      ctx.fillRect(0, s - 5, 5, 5);
      ctx.fillRect(s - 5, s - 5, 5, 5);
    },
    true,
  );
}

export function createHullMaterial(
  color: number,
  emissive: number,
  emissiveIntensity = 0.25,
  metalness = 0.55,
  roughness = 0.32,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    metalness,
    roughness,
    flatShading: true,
  });
}

export function createGlowMaterial(color: number, opacity = 1): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

export function createHullPanelTexture(base: string, stripe: string): THREE.CanvasTexture {
  return makeCanvasTexture(128, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = stripe;
    ctx.fillRect(0, s * 0.42, s, s * 0.14);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, s - 16, s - 16);
    ctx.beginPath();
    ctx.moveTo(s / 2, 0);
    ctx.lineTo(s / 2, s);
    ctx.stroke();
  });
}

export function createShieldTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2;
      const step = 32;
      for (let y = 0; y <= s; y += step) {
        for (let x = 0; x <= s; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, 12, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
      ctx.fillRect(0, 0, s, s);
    },
    true,
  );
}
