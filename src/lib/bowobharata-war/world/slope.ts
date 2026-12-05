// A chariot's body on a slope: the height, pitch and roll that lay its floor through the ground under its two wheels and under
// its team, so on the pavilion mound no wheel hangs off its axle and the pole still meets the horses. Renderer only: the engine,
// its hit tests and the arrows' launch point still read the ground at the chariot's root and hull, as they did.
import { groundHeight } from '../../bowobharata/stage-math';

/**
 * A body's pose over its root at (x, z), turned to the root's yaw: `y` is the world height of the body's origin; `pitch` (rad)
 * turns it about its right axis (+z), nose up when positive; `roll` (rad), after the pitch, about its nose (+x), its top
 * tipping to its right (+z) when positive. In three: rotation (roll, yaw, pitch) in order 'YZX' on a root that carries the
 * yaw too, or (roll, 0, pitch) in order 'ZYX' on a child of a yawed root.
 */
export interface SlopePose {
  y: number;
  pitch: number;
  roll: number;
}

/**
 * Where both chariots (the player's, scene/chariot.ts, and the bosses', bosses3d.ts) meet the ground, in their own frame
 * (+x ahead, +z to the right, y up from the body's floor plane): the wheels' hubs stand at (wheelX, ±wheelZ), the team of four
 * at teamX, each horse at one of teamZ.
 */
export const CONTACTS = { wheelX: -0.2, wheelZ: 1.08, teamX: 3.1, teamZ: [-1.05, -0.35, 0.35, 1.05] } as const;

/** Fits refined: the wheels' contact points move a little across the ground as the body tilts, so the fit is taken again. */
const PASSES = 4;

/**
 * The pose that lays the body's floor plane (its y = 0) through the ground under both wheels' contact points, where the posed
 * body puts them, and through the mean ground under its team, where the horses stand (they stand on their own ground, not on
 * the body). On level ground it is the ground's height with no pitch and no roll. Writes into `out` and returns it; makes nothing.
 */
export function slopePose(x: number, z: number, yaw: number, out: SlopePose, ground: (x: number, z: number) => number = groundHeight): SlopePose {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  // The ground under a point of the yawed root's frame: three's turn about y takes (lx, lz) to (lx c + lz s, -lx s + lz c).
  const at = (lx: number, lz: number) => ground(x + lx * c + lz * s, z - lx * s + lz * c);
  let team = 0;
  for (const tz of CONTACTS.teamZ) team += at(CONTACTS.teamX, tz);
  team /= CONTACTS.teamZ.length;
  const wx = CONTACTS.wheelX;
  const wz = CONTACTS.wheelZ;
  const tx = CONTACTS.teamX;
  let pitch = 0;
  let roll = 0;
  let y = at(0, 0);
  for (let k = 0; k < PASSES; k++) {
    // The body's point (px, 0, pz), rolled then pitched, lands at (px cos p + pz sin r sin p, ·, pz cos r) in the root's frame.
    const sr = Math.sin(roll);
    const cr = Math.cos(roll);
    const sp = Math.sin(pitch);
    const cp = Math.cos(pitch);
    const x1 = wx * cp - wz * sr * sp;
    const z1 = -wz * cr;
    const x2 = wx * cp + wz * sr * sp;
    const z2 = wz * cr;
    const h1 = at(x1, z1);
    const h2 = at(x2, z2);
    // The plane h = a + b x + c z through the left wheel, the right wheel and the team (at z 0, the middle of the four).
    const d = (x2 - x1) * (0 - z1) - (tx - x1) * (z2 - z1);
    const b = ((h2 - h1) * (0 - z1) - (team - h1) * (z2 - z1)) / d;
    const slopeZ = ((x2 - x1) * (team - h1) - (tx - x1) * (h2 - h1)) / d;
    y = h1 - b * x1 - slopeZ * z1;
    pitch = Math.atan(b);
    // A body rolled by r after a pitch p has the floor h = x tan p - z tan r / cos p.
    roll = -Math.atan(slopeZ * Math.cos(pitch));
  }
  out.y = y;
  out.pitch = pitch;
  out.roll = roll;
  return out;
}
