// A bot that plays a day of the war, for the engine's headless tests only: it steers, aims with a set accuracy and
// uses the ultimates. Pure and seeded from the state it reads: no clock and no state of its own.
import { hullMid } from '../bowobharata-game/collide';
import { speedOf, turnRadius, type ChariotInput, type ChariotState } from '../bowobharata-game/drive';
import { angleDiff, clamp, nextRand, yawOf, type XZ } from '../bowobharata-game/geom';
import { DAY_RULES } from './days';
import type { WarInput, WarState } from './engine';
import { WAR } from './tuning';
import { bowPoint, brahmastraHitsBoss, chakraHitsBoss, snapAim, type Aim } from './weapons';
import type { Unit } from './units';

export interface BotOpts {
  /** The share of shots aimed true, 0..1; the rest are thrown off by 4° to 10°. */
  accuracy: number;
  useUltimates: boolean;
  steer: 'circle' | 'charge' | 'park';
}

const DEG = Math.PI / 180;
/** The orbit's radius round the day's centre. */
const ORBIT = 35;
/** `charge` turns away to pass this far short of the centre (starting a turn circle sooner), and turns back in this far out. */
const SHORT = 15;
const LOOP_OUT = 50;
/** The speed the bot holds, under the chariot's cruise. */
const PACE = 12;
/** The bot shoots at targets within this of its bow. */
const RANGE = 80;
/** The Chakra is worth its once when this many units stand in its reach. */
const CHAKRA_CROWD = 12;

/** Full lock toward `yaw`, eased in over the last 30°; steer +1 turns right, so yaw falls. */
function rein(car: ChariotState, yaw: number): number {
  return clamp(-angleDiff(yaw, car.yaw) * 2, -1, 1);
}

function steer(car: ChariotState, c: XZ, how: BotOpts['steer']): ChariotInput {
  const pedal = { throttle: speedOf(car) < PACE ? 1 : 0, brake: 0, drift: false, boost: false };
  if (how === 'park') return { throttle: 0, brake: 0, steer: 0, drift: false, boost: false };
  const d = Math.hypot(car.x - c.x, car.z - c.z);
  const out = yawOf({ x: car.x - c.x, z: car.z - c.z });
  if (how === 'circle') {
    // Along the circle (yaw rising), turned up to 60° in toward it, or out, by how far off it the chariot is.
    return { ...pedal, steer: rein(car, out + Math.PI / 2 + clamp((d - ORBIT) / 10, -1, 1) * (Math.PI / 3)) };
  }
  const goingOut = Math.abs(angleDiff(car.yaw, out)) < Math.PI / 2;
  if (d < SHORT + turnRadius(speedOf(car))) return { ...pedal, steer: rein(car, out) };
  if (goingOut && d < LOOP_OUT) return { ...pedal, steer: 0 };
  return { ...pedal, steer: rein(car, out + Math.PI) };
}

/** Whether Gandiva can bring the boss closer to his fall now. */
const bossOpen = (s: WarState): boolean => s.boss.hp > 0 && (s.day === 'day17' || s.rule.vulnerable);

/** The boss when he can be hurt, else the nearest standing unit of the innermost ring, else the nearest unit. */
function target(s: WarState, from: XZ): Unit | 'boss' | null {
  if (bossOpen(s) && Math.hypot(s.boss.x - from.x, s.boss.z - from.z) <= RANGE) return 'boss';
  let best: Unit | null = null;
  let rank = Infinity;
  for (const u of s.units) {
    if (u.state === 'fallen') continue;
    const d = Math.hypot(u.x - from.x, u.z - from.z);
    if (d > RANGE) continue;
    const r = (u.ring > 0 ? u.ring : 9) * 1000 + d;
    if (r < rank) {
      rank = r;
      best = u;
    }
  }
  return best;
}

/** The lob that meets the target where it will be, as the snap leads it. */
function aimAt(s: WarState, t: Unit | 'boss'): Aim {
  const from = bowPoint(s.car);
  const p = t === 'boss' ? s.boss : t;
  const toward = { yaw: yawOf({ x: p.x - from.x, z: p.z - from.z }), pitch: 0 };
  return t === 'boss' ? snapAim(from, toward, [], s.boss, 90, Infinity) : snapAim(from, toward, [t], null, 90, Infinity);
}

/** The Brahmastra once it reaches the boss, holding it on day 17 until the wheel window opens. */
function wantsBrahmastra(s: WarState, yawToBoss: number): boolean {
  const b = s.brahmastra;
  if (b.used || b.charge < WAR.brahmastra.full || s.boss.hp <= 1) return false;
  if (s.day === 'day17' && !s.rule.vulnerable) return false;
  return brahmastraHitsBoss(s.car, yawToBoss, s.boss);
}

function wantsChakra(s: WarState): boolean {
  const c = s.chakra;
  if (!c.available || c.used || c.windup !== null) return false;
  if (s.boss.hp > 1 && chakraHitsBoss(s.car, s.boss)) return true;
  const m = hullMid(s.car);
  let n = 0;
  for (const u of s.units) if (u.state !== 'fallen' && Math.hypot(u.x - m.x, u.z - m.z) <= WAR.chakra.radius) n++;
  return n >= CHAKRA_CROWD;
}

export function botInput(s: WarState, o: BotOpts): WarInput {
  const drive = steer(s.car, DAY_RULES[s.day].centre, o.steer);
  const from = bowPoint(s.car);
  const t = target(s, from);
  const yawToBoss = yawOf({ x: s.boss.x - s.car.x, z: s.boss.z - s.car.z });
  const brahmastra = o.useUltimates && wantsBrahmastra(s, yawToBoss);
  const chakra = o.useUltimates && wantsChakra(s);
  if (brahmastra) return { drive, aim: aimAt(s, 'boss'), fire: true, brahmastra, chakra, snap: false };
  if (!t) return { drive, aim: null, fire: false, brahmastra, chakra, snap: false };

  // A draw per substep from the state's seed and the battle clock, the same on every run.
  const r1 = nextRand((s.rng ^ Math.imul(Math.round(s.t * 60), 0x9e3779b1)) >>> 0);
  const r2 = nextRand(r1.a);
  const aim = aimAt(s, t);
  if (r1.v >= o.accuracy) aim.yaw += (r2.v < 0.5 ? -1 : 1) * (4 + 6 * ((r2.v * 2) % 1)) * DEG;
  return { drive, aim, fire: true, brahmastra, chakra, snap: false };
}
