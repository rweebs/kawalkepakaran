// A uniform grid over the standing units, built once a frame, so a radius query visits only nearby cells.
import type { XZ } from '../bowobharata-game/geom';
import type { Unit } from './units';

export interface Grid {
  cell: number;
  /** Clears `out`, fills it with the index of every indexed unit within `r` of `p` (inclusive) and returns it. */
  query(p: XZ, r: number, out: number[]): number[];
}

/** Cell coordinates fold into one key; exact for |cell index| < 2^20 (over 4,000 km at 4 m cells). */
const SPAN = 1 << 21;
const key = (ix: number, iz: number) => (ix + SPAN / 2) * SPAN + (iz + SPAN / 2);

/** Indexes the units that have not fallen and stand at finite coordinates. `cell` is the cell's side in metres. */
export function buildGrid(units: readonly Unit[], cell = 4): Grid {
  const cells = new Map<number, number[]>();
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  units.forEach((u, i) => {
    if (u.state === 'fallen' || !Number.isFinite(u.x) || !Number.isFinite(u.z)) return;
    const ix = Math.floor(u.x / cell);
    const iz = Math.floor(u.z / cell);
    minX = Math.min(minX, ix);
    maxX = Math.max(maxX, ix);
    minZ = Math.min(minZ, iz);
    maxZ = Math.max(maxZ, iz);
    const k = key(ix, iz);
    const list = cells.get(k);
    if (list) list.push(i);
    else cells.set(k, [i]);
  });
  return {
    cell,
    query(p, r, out) {
      out.length = 0;
      const x0 = Math.max(minX, Math.floor((p.x - r) / cell));
      const x1 = Math.min(maxX, Math.floor((p.x + r) / cell));
      const z0 = Math.max(minZ, Math.floor((p.z - r) / cell));
      const z1 = Math.min(maxZ, Math.floor((p.z + r) / cell));
      for (let ix = x0; ix <= x1; ix++) {
        for (let iz = z0; iz <= z1; iz++) {
          const list = cells.get(key(ix, iz));
          if (!list) continue;
          for (const i of list) {
            const u = units[i];
            if (Math.hypot(u.x - p.x, u.z - p.z) <= r) out.push(i);
          }
        }
      }
      return out;
    },
  };
}

/** Buckets of a NeighbourHash: a power of two, so a cell's bucket is a mask. */
const BUCKETS = 1 << 10;

/**
 * A spatial hash over the standing units that is refilled in place every substep and allocates nothing once its
 * buffers have grown to the field's unit count. Cells of `cell` m hash to BUCKETS chained lists of unit indices
 * (`head` per bucket, `next` per unit, -1 ends a chain), in index order within a bucket; two cells may share a bucket,
 * so a reader checks the distance of every index it walks.
 */
export class NeighbourHash {
  readonly head = new Int32Array(BUCKETS);
  next = new Int32Array(64);
  constructor(readonly cell: number) {}

  /** The bucket of the cell (ix, iz). */
  bucket(ix: number, iz: number): number {
    return (Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663)) & (BUCKETS - 1);
  }

  /** Indexes every unit that has not fallen and stands at finite coordinates. */
  fill(units: readonly Unit[]): void {
    if (this.next.length < units.length) this.next = new Int32Array(Math.max(units.length, this.next.length * 2));
    this.head.fill(-1);
    // Walked back to front, so each chain reads in ascending index order.
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i];
      this.next[i] = -1;
      if (u.state === 'fallen' || !Number.isFinite(u.x) || !Number.isFinite(u.z)) continue;
      const b = this.bucket(Math.floor(u.x / this.cell), Math.floor(u.z / this.cell));
      this.next[i] = this.head[b];
      this.head[b] = i;
    }
  }
}
