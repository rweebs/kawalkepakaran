// The war's input: Krishna drives with the case game's keys, touch steer and left stick; Arjuna aims Gandiva through a
// point on the screen (the mouse's reticle, the right stick's, or a finger on the right half) and fires. All of it
// becomes one WarInput a frame. Pure: no DOM, no clock; the island keeps the held keys (with 'Mouse0' for the left mouse
// button), the reticle and the last steer, and passes the frame's real seconds. Escape pauses, in the island.
import type { ChariotInput } from '../bowobharata-game/drive';
import { clamp, yawOf } from '../bowobharata-game/geom';
import { CHASE } from '../bowobharata-game/tuning';
import { cruiseThrottle, gamepadInput, keyboardInput, mergeInputs, touchSteer, type InputPart } from '../bowobharata-game/input';
import { groundHeight, type Pose } from '../bowobharata/stage-math';
import type { WarInput } from './engine';
import { WAR } from './tuning';
import { lob, type Aim } from './weapons';

/** The war's own actions and their codes. 'Mouse0' is the island's name for the left mouse button, not a KeyboardEvent code. */
export const WAR_KEYS = { fire: ['Mouse0', 'KeyJ'], brahmastra: ['KeyQ'], chakra: ['KeyR'] } as const;

/** What the aim is cast through: the camera (as chaseView gives it), its vertical FOV and aspect, and bowPoint(car). */
export interface WarView {
  pose: Pose;
  fovDeg: number;
  aspect: number;
  bow: { x: number; y: number; z: number };
}

export type PadLike = Parameters<typeof gamepadInput>[0];

/**
 * What the fingers hold: the left half's steer finger travel (null when none); the right half's aim point in ndc (null
 * when no finger aims); fire, set on the frame the aiming finger lifts; and the Brahmastra, Chakra, Laju and Dodge buttons.
 */
export interface WarTouch {
  steerDx: number | null;
  aimNdc: { x: number; y: number } | null;
  fire: boolean;
  brahmastra: boolean;
  chakra: boolean;
  boost: boolean;
  drift: boolean;
}

const EPS = 1e-9;
const DEG = Math.PI / 180;
/** The right stick's dead zone (as the left's in the case game) and the reticle's top speed in ndc per second. */
const PAD_DEAD = 0.15;
const RETICLE_RATE = 1.25;
/** The longest step the reticle takes in one call: the scene's frame cap, so a stray long dt cannot fling it. */
const RETICLE_DT_MAX = 0.05;
/** The cast's march: at most this many steps of at least STEP m along the ray, then BISECT halvings of the crossing. */
const STEP = 0.5;
const MAX_STEPS = 400;
const BISECT = 48;
/** The FOV a cast reads, whatever the view reports. */
const FOV = { min: 1, max: 179 } as const;

const finite = (v: number) => (Number.isFinite(v) ? v : 0);
const finite3 = (p: { x: number; y: number; z: number }) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);
const LEVEL: Readonly<Aim> = Object.freeze({ yaw: 0, pitch: 0 });

/**
 * The launch from the bow that lands where `ndc` points: the camera ray through `ndc` (clamped to the screen) cast to its
 * first ground point. When it meets no ground within WAR.snap.range of the bow (across the ground), the ground at that
 * range from the bow along the ray's yaw. Finite for any input: a camera or bow that is not finite, or a camera that looks
 * nowhere, aims level along yaw 0; an ndc that is not finite reads as the centre; an aspect that is not a finite positive
 * number reads as square, and an FOV that is not finite as the chase FOV (one outside 1° to 179° is kept within).
 */
export function aimFromScreen(ndc: { x: number; y: number }, view: WarView): Aim {
  const { pos, look } = view.pose;
  const bow = view.bow;
  if (!finite3(pos) || !finite3(look) || !finite3(bow)) return { ...LEVEL };
  let fx = look.x - pos.x;
  let fy = look.y - pos.y;
  let fz = look.z - pos.z;
  const fl = Math.hypot(fx, fy, fz);
  if (!(fl > EPS) || !Number.isFinite(fl)) return { ...LEVEL };
  fx /= fl;
  fy /= fl;
  fz /= fl;

  // The camera's basis, as three.js's lookAt with up +y (projectNdc's): right = f × up, up' = right × f.
  const hl = Math.hypot(fx, fz);
  const rx = hl > EPS ? -fz / hl : 0;
  const rz = hl > EPS ? fx / hl : 1;
  const ux = -rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy;

  const aspect = Number.isFinite(view.aspect) && view.aspect > 0 ? view.aspect : 1;
  const fov = Number.isFinite(view.fovDeg) ? clamp(view.fovDeg, FOV.min, FOV.max) : CHASE.fov;
  const tan = Math.tan((fov / 2) * DEG);
  const sx = clamp(finite(ndc.x), -1, 1) * tan * aspect;
  const sy = clamp(finite(ndc.y), -1, 1) * tan;
  let dx = fx + rx * sx + ux * sy;
  let dy = fy + uy * sy;
  let dz = fz + rz * sx + uz * sy;
  const dl = Math.hypot(dx, dy, dz);
  dx /= dl;
  dy /= dl;
  dz /= dl;

  const range = WAR.snap.range;
  const dxz = Math.hypot(dx, dz);
  // The ray's yaw, or the camera's when the ray runs straight up or down.
  const yaw = dxz > EPS ? yawOf({ x: dx, z: dz }) : hl > EPS ? yawOf({ x: fx, z: fz }) : 0;

  // March far enough across the ground to pass every point within `range` of the bow, then halve onto the crossing (onto
  // the camera itself when it stands under the ground).
  const reach = range + Math.hypot(bow.x - pos.x, bow.z - pos.z);
  const end = reach / Math.max(dxz, EPS);
  const step = Math.max(STEP, end / MAX_STEPS);
  const above = (s: number) => pos.y + dy * s - groundHeight(pos.x + dx * s, pos.z + dz * s);
  let hit = -1;
  for (let k = 1; hit < 0 && k <= MAX_STEPS && (k - 1) * step < end; k++) {
    if (above(k * step) > 0) continue;
    let lo = (k - 1) * step;
    let hi = k * step;
    for (let b = 0; b < BISECT; b++) {
      const mid = (lo + hi) / 2;
      if (above(mid) > 0) lo = mid;
      else hi = mid;
    }
    hit = hi;
  }

  let px: number;
  let pz: number;
  if (hit >= 0 && Math.hypot(pos.x + dx * hit - bow.x, pos.z + dz * hit - bow.z) <= range) {
    px = pos.x + dx * hit;
    pz = pos.z + dz * hit;
  } else {
    px = bow.x + Math.cos(yaw) * range;
    pz = bow.z - Math.sin(yaw) * range;
  }
  return lob(bow, { x: px, y: groundHeight(px, pz), z: pz });
}

/**
 * The pad's reticle `dt` seconds on from `prev`: the right stick (axes 2 and 3, pushed up reads negative) past a radial
 * 0.15 dead zone moves it at up to 1.25 ndc/s, scaled from the dead zone's edge to full tilt; it is kept within ±1. A
 * value that is not finite counts as 0, a step that is not a finite positive time does not move it, and a step longer
 * than 0.05 s counts as 0.05 s.
 */
export function padReticle(axes: readonly number[], prev: { x: number; y: number }, dt: number): { x: number; y: number } {
  const x = clamp(finite(prev.x), -1, 1);
  const y = clamp(finite(prev.y), -1, 1);
  const ax = clamp(finite(axes[2] ?? 0), -1, 1);
  const ay = clamp(finite(axes[3] ?? 0), -1, 1);
  const m = Math.hypot(ax, ay);
  const h = Number.isFinite(dt) && dt > 0 ? Math.min(dt, RETICLE_DT_MAX) : 0;
  if (m <= PAD_DEAD || h === 0) return { x, y };
  const k = (RETICLE_RATE * h * Math.min(1, (m - PAD_DEAD) / (1 - PAD_DEAD))) / m;
  return { x: clamp(x + ax * k, -1, 1), y: clamp(y - ay * k, -1, 1) };
}

/** The pad's weapons: RT (7) fires Gandiva, LB (4) the Brahmastra, RB (5) the Chakra. Missing buttons read as released. */
export function padWar(buttons: readonly { pressed: boolean }[]): { fire: boolean; brahmastra: boolean; chakra: boolean } {
  const on = (i: number) => buttons[i]?.pressed === true;
  return { fire: on(7), brahmastra: on(4), chakra: on(5) };
}

/**
 * The pad's drive in war: A (0) throttles by its value, LT (6) brakes, X (2) takes Laju, Y (3) dodges (the drift), and
 * the left stick steers as gamepadInput's. RT, gamepadInput's throttle, fires instead, so the rest of it is not used.
 */
function padDrive(p: PadLike): ChariotInput {
  const val = (i: number) => {
    const b = p.buttons[i];
    return b ? clamp(finite(b.value) || (b.pressed ? 1 : 0), 0, 1) : 0;
  };
  const on = (i: number) => p.buttons[i]?.pressed === true;
  return { throttle: val(0), brake: val(6), steer: gamepadInput(p).drive.steer, drift: on(3), boost: on(2) };
}

/** The left thumb on touch: touchSteer's steer, easy control's cruise throttle, and the Laju and Dodge buttons. */
function touchDrive(t: WarTouch, speed: number): ChariotInput {
  return {
    throttle: cruiseThrottle(speed),
    brake: 0,
    steer: t.steerDx === null ? 0 : touchSteer(t.steerDx),
    drift: t.drift,
    boost: t.boost,
  };
}

const heldAny = (keys: ReadonlySet<string>, codes: readonly string[]) => codes.some((c) => keys.has(c));

/**
 * One frame of every input as the engine's WarInput. Each part is optional, and a missing one is no input. The drive
 * merges as the case game's (mergeInputs: the largest throttle, brake and steer, any switch, a brake cutting the
 * throttle); the keyboard drives by hand, from `prev.steer`. A weapon fires when any part fires it. The aim is cast
 * through the touch's aimNdc, else the reticle (the mouse's or padReticle's), else null (the engine's heading). Touch
 * snaps the aim: the island passes `touch` only while touch is the way the player plays.
 */
export function warInput(
  parts: { keys?: ReadonlySet<string>; pad?: PadLike; touch?: WarTouch; reticle?: { x: number; y: number } | null },
  view: WarView,
  prev: { steer: number },
  dt: number,
  speed: number,
): WarInput {
  const { keys, pad, touch, reticle } = parts;
  const drives: InputPart[] = [];
  let fire = false;
  let brahmastra = false;
  let chakra = false;
  if (keys) {
    drives.push(keyboardInput(keys, prev.steer, dt, { on: false, speed }));
    fire = heldAny(keys, WAR_KEYS.fire);
    brahmastra = heldAny(keys, WAR_KEYS.brahmastra);
    chakra = heldAny(keys, WAR_KEYS.chakra);
  }
  if (pad) {
    drives.push({ drive: padDrive(pad), sight: false });
    const w = padWar(pad.buttons);
    fire ||= w.fire;
    brahmastra ||= w.brahmastra;
    chakra ||= w.chakra;
  }
  if (touch) {
    drives.push({ drive: touchDrive(touch, speed), sight: false });
    fire ||= touch.fire;
    brahmastra ||= touch.brahmastra;
    chakra ||= touch.chakra;
  }
  const through = touch?.aimNdc ?? reticle ?? null;
  return {
    drive: mergeInputs(...drives).drive,
    aim: through ? aimFromScreen(through, view) : null,
    fire,
    brahmastra,
    chakra,
    snap: touch !== undefined,
  };
}
