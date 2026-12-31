export interface SphereCollider {
  x: number;
  z: number;
  radius: number;
}

export interface AabbCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * 2.5D XZ-plane circle/sphere intersection test (no physics engine).
 */
export function intersectsSphereXZ(
  ax: number,
  az: number,
  ar: number,
  bx: number,
  bz: number,
  br: number,
): boolean {
  const dx = ax - bx;
  const dz = az - bz;
  const rSum = ar + br;
  return dx * dx + dz * dz <= rSum * rSum;
}

/**
 * 2.5D XZ-plane axis-aligned bounding box intersection test.
 */
export function intersectsAabbXZ(a: AabbCollider, b: AabbCollider): boolean {
  return a.minX <= b.maxX && a.maxX >= b.minX && a.minZ <= b.maxZ && a.maxZ >= b.minZ;
}

/**
 * Sphere vs AABB intersection on XZ plane (useful for wide bosses or lasers).
 */
export function intersectsSphereAabbXZ(
  sx: number,
  sz: number,
  sr: number,
  box: AabbCollider,
): boolean {
  const cx = Math.max(box.minX, Math.min(sx, box.maxX));
  const cz = Math.max(box.minZ, Math.min(sz, box.maxZ));
  const dx = sx - cx;
  const dz = sz - cz;
  return dx * dx + dz * dz <= sr * sr;
}

export function distanceSqXZ(ax: number, az: number, bx: number, bz: number): number {
  const dx = ax - bx;
  const dz = az - bz;
  return dx * dx + dz * dz;
}
