// The day's boss in the scene, drawn each frame from the engine's boss: Bhishma on his chariot under a white banner, Jayadratha
// in his elephant's howdah, Karna on his chariot under a gold sun-disc with Vijaya in hand. Only the day's boss is shown. Each
// falls as a unit does, on the scene's clock from the first frame that sees his hp at 0: tipped over in 0.6 s, then shrunk to
// nothing by 1.5 s. Nobody is shown hit. The animals are never touched: the horses stand, the elephant turns and walks off.
// On a slope (the pavilion mound) a chariot's frame (body, wheels, pole and yoke) lies on the plane through the ground under its
// wheels and under its team (slope.ts), so no wheel hangs off its axle and the yoke stays on the horses; the horses stand on
// their own ground.
import * as THREE from 'three';
import { groundHeight } from '../../bowobharata/stage-math';
import { horse, humanFigure, type HorseRig } from '../../bowobharata/scene/anatomy';
import { elephantGeometry } from '../../bowobharata/scene/creatures';
import { spinWheel } from '../../bowobharata/scene/gait';
import { limbMaterial } from '../../bowobharata/scene/rig';
import { disposeGroup } from '../../bowobharata-game/world/dispose';
import { WAR } from '../tuning';
import type { Boss } from '../weapons';
import { CONTACTS, slopePose, type SlopePose } from './slope';
import type { SceneGame, WarLayer } from './types';

/** Karna's left wheel sinks `depth` m over `time` s of the rule's wheelT, and the chariot body rolls onto it. */
export const WHEEL_SINK = { depth: 0.35, time: 0.8 } as const;

const KINDS: readonly Boss['kind'][] = ['bhishma', 'jayadratha', 'karna'];
/** The chariots' deck height, the wheels' hub height and radius, and each wheel's distance from the middle (m). */
const DECK = 1.3;
const HUB = 0.92;
const WHEEL_R = 0.9;
const WHEEL_Z = CONTACTS.wheelZ;
const WHEEL_X = CONTACTS.wheelX;
const TEAM_X = CONTACTS.teamX;
/** The body's roll at the full sink: the left hub, 2 × WHEEL_Z from the right one, drops by the sink's depth. */
const ROLL = -Math.asin(WHEEL_SINK.depth / (2 * WHEEL_Z));
/** A chariot rider stands here on the deck, at its back, and pivots about his feet when he falls back. */
const STAND_X = -0.8;
/** A figure's back (the back of its head, its hair included), from the line through its feet (m): laid back, it is this far under the pivot. */
const BACK = 0.12;
/** How far a rider laid back rises over the deck, so his back lies just over it (its gold rim is 0.03 high) rather than through it. */
const LAY_LIFT = BACK + 0.04;
/** Bhishma's bed of arrows: shafts under his back from `x0` to `x1` (behind the deck), their tops `clear` m under it, rising over `grow` s. */
const BED = { x0: -2.45, x1: -1.15, rows: 7, gap: 0.1, grow: 0.5, clear: 0.03 } as const;
/** Jayadratha rises this far (m) as he slumps forward over the fall, so his crossed legs stay out of the howdah's floor. */
const SLUMP_LIFT = 0.45;
/** The elephant's howdah floor, and the archer the shared elephant carries there, cut out so Jayadratha rides alone. */
const HOWDAH_Y = 3.06;
const SEAT = { x: 0.05, y: 3.05, r: 0.2 } as const;
/** Once Jayadratha falls his elephant turns round over `turn` s, then walks away at `speed` m/s for `walk` s. */
const ELEPHANT = { turn: 2, speed: 1.6, walk: 20 } as const;
/** Karna's team: legs swing this far (rad) at a stride of so many per m/s, easing to rest over `settle` s. */
const STRIDE = { swing: 0.45, perMs: 0.32, settle: 0.4 } as const;
/** The longest step of scene time one sync takes (s), so a long gap between syncs cannot jump an ease. */
const MAX_STEP = 0.1;

/** The ground under a child of a boss's root, from its place in the root (at the root's turn), less the ground under the root. */
function groundUnder(root: THREE.Group, o: THREE.Object3D): number {
  const c = Math.cos(root.rotation.y);
  const sn = Math.sin(root.rotation.y);
  const x = root.position.x + o.position.x * c + o.position.z * sn;
  const z = root.position.z - o.position.x * sn + o.position.z * c;
  return groundHeight(x, z) - root.position.y;
}

const smooth = (x: number) => {
  // NaN reads as 0, Infinity as 1.
  const t = x > 0 ? (x < 1 ? x : 1) : 0;
  return t * t * (3 - 2 * t);
};

function palette() {
  const std = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const gold = new THREE.MeshStandardMaterial({ color: '#d4a24a', roughness: 0.28, metalness: 0.9, emissive: '#3a2408', emissiveIntensity: 0.4 });
  return {
    wood: std('#5b3a1e', 0.8),
    gold,
    white: std('#efeae0', 0.45),
    bay: std('#6b4a2e', 0.5),
    mane: std('#d9d2c2', 0.75),
    darkMane: std('#241810', 0.75),
    hoof: std('#2a2018', 0.5),
    eye: std('#0a0806', 0.2),
    skin: std('#b88a66', 0.5),
    whiteCloth: std('#efe9dc', 0.7),
    silver: std('#f4f1ea', 0.6),
    karnaCloth: std('#9a3a1a', 0.6),
    jayaCloth: std('#4a2a4a', 0.65),
    banner: new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.8, side: THREE.DoubleSide }),
    sun: new THREE.MeshStandardMaterial({ color: '#f2c14e', roughness: 0.3, metalness: 0.7, emissive: '#7a5410', emissiveIntensity: 0.6 }),
    stave: std('#3a2614', 0.6, 0.2),
  };
}
type Palette = ReturnType<typeof palette>;

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function wheel(M: Palette): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.TorusGeometry(WHEEL_R, 0.07, 8, 32), M.gold));
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 12).rotateX(Math.PI / 2), M.gold));
  const spoke = new THREE.CylinderGeometry(0.028, 0.028, WHEEL_R - 0.1, 5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const s = mesh(spoke, M.wood, -Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0);
    s.rotation.z = a;
    g.add(s);
  }
  return g;
}

/** A chariot boss: the root, the frame laid on the slope (body, wheels, pole, yoke), what rolls on the wheel sink (tilt), the team, the rider. */
interface Car {
  root: THREE.Group;
  frame: THREE.Group;
  tilt: THREE.Group;
  wheels: THREE.Group[];
  horses: HorseRig[];
  rider: THREE.Group;
  figure: ReturnType<typeof humanFigure>;
}

/**
 * A chariot facing +x like the player's (deck, rails, front shield, two wheels and a team of four abreast). A `chariot-frame`
 * group, laid each frame on the slope, carries the wheels, the pole, the yoke and the body; the body sits under a
 * `chariot-body` group that rolls about the right wheel's hub on the wheel sink, with its banner on a pole at the deck's back
 * corner and a rider named `rider` standing at the deck's back. The horses stand on the root, each on its own ground.
 */
function chariot(M: Palette, coat: THREE.Material, mane: THREE.Material, cloth: THREE.Material, banner: THREE.Object3D): Car {
  const root = new THREE.Group();
  const frame = new THREE.Group();
  frame.name = 'chariot-frame';
  root.add(frame);
  const tilt = new THREE.Group();
  tilt.name = 'chariot-body';
  tilt.position.set(0, HUB, WHEEL_Z);
  frame.add(tilt);
  const body = new THREE.Group();
  body.position.set(0, -HUB, -WHEEL_Z);
  tilt.add(body);
  body.add(mesh(new THREE.BoxGeometry(2.2, 0.3, 1.6), M.wood, 0, DECK - 0.15, 0));
  body.add(mesh(new THREE.BoxGeometry(2.24, 0.06, 1.64), M.gold, 0, DECK, 0));
  const rail = new THREE.BoxGeometry(2.2, 0.06, 0.06);
  for (const z of [-0.8, 0.8]) body.add(mesh(rail, M.gold, 0, DECK + 0.55, z));
  body.add(mesh(new THREE.BoxGeometry(0.08, 0.7, 1.6), M.gold, 1.08, DECK + 0.3, 0));
  body.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8).rotateX(Math.PI / 2), M.wood, WHEEL_X, HUB, 0));
  body.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), M.gold, -1.0, DECK + 1.6, 0.62));
  banner.position.set(-1.0, DECK + 2.9, 0.62);
  body.add(banner);

  const wheels = [-WHEEL_Z, WHEEL_Z].map((z) => {
    const w = wheel(M);
    w.name = z < 0 ? 'wheel-left' : 'wheel-right';
    w.position.set(WHEEL_X, HUB, z);
    frame.add(w);
    return w;
  });
  const pole = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6), M.wood, 2.3, 1.1, 0);
  pole.name = 'pole';
  pole.rotation.z = Math.PI / 2 - 0.12;
  const yoke = mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.6, 6).rotateX(Math.PI / 2), M.gold, 3.55, 1.62, 0);
  yoke.name = 'yoke';
  frame.add(pole, yoke);
  const horses = CONTACTS.teamZ.map((z, i) => {
    const h = horse({ coat, mane, hoof: M.hoof, eye: M.eye });
    h.group.name = `horse-${i}`;
    h.group.position.set(TEAM_X, 0, z);
    root.add(h.group);
    return h;
  });

  const rider = new THREE.Group();
  rider.name = 'rider';
  rider.position.set(STAND_X, DECK, 0);
  const figure = humanFigure({ skin: M.skin, cloth, build: 1.05 });
  rider.add(figure.group);
  body.add(rider);
  return { root, frame, tilt, wheels, horses, rider, figure };
}

/** Bhishma: white hair and beard, white cloth, a white banner, white horses; and the bed of arrows, hidden until he falls. */
function bhishma(M: Palette): Car & { bed: THREE.Group } {
  const banner = mesh(new THREE.PlaneGeometry(1.2, 0.75), M.banner);
  banner.name = 'banner';
  const car = chariot(M, M.white, M.mane, M.whiteCloth, banner);
  banner.position.x -= 0.6;
  const head = car.figure.head;
  const hair = mesh(new THREE.SphereGeometry(0.118, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), M.silver, -0.01, 0.01, 0);
  hair.name = 'hair';
  const beard = mesh(new THREE.ConeGeometry(0.07, 0.22, 8).rotateZ(Math.PI), M.silver, 0.07, -0.14, 0);
  beard.name = 'beard';
  head.add(hair, beard);

  // Shafts in rows under where his back comes to lie: from the ground (sunk a little into it) to just under his back.
  const bed = new THREE.Group();
  bed.name = 'arrow-bed';
  bed.visible = false;
  const top = DECK + LAY_LIFT - BACK - BED.clear;
  const shaft = new THREE.CylinderGeometry(0.014, 0.014, top + 0.3, 5).translate(0, (top - 0.3) / 2, 0);
  for (let i = 0; i < BED.rows; i++) {
    const x = BED.x0 + ((BED.x1 - BED.x0) * i) / (BED.rows - 1);
    for (const z of [-BED.gap, 0, BED.gap]) {
      const s = mesh(shaft, M.wood, x, 0, z);
      // A slight lean, alternating, so it reads as a bed of arrows, not a fence.
      s.rotation.x = ((i % 2) - 0.5) * 0.08;
      s.rotation.z = (z / BED.gap) * 0.04;
      bed.add(s);
    }
  }
  // On the frame, so on a slope it stays under the deck he lies back onto.
  car.frame.add(bed);
  return { ...car, bed };
}

/** Karna: crimson cloth, bay horses, a gold sun-disc banner, and Vijaya, a bow group named `vijaya`, in his left hand. */
function karna(M: Palette): Car {
  const banner = new THREE.Group();
  banner.name = 'sun-banner';
  banner.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24).rotateX(Math.PI / 2), M.sun));
  banner.add(mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 32), M.sun));
  const car = chariot(M, M.bay, M.darkMane, M.karnaCloth, banner);
  const head = car.figure.head;
  head.add(mesh(new THREE.ConeGeometry(0.11, 0.2, 8), M.sun, 0, 0.17, 0));
  const vijaya = new THREE.Group();
  vijaya.name = 'vijaya';
  const span = Math.PI * 0.4;
  const r = 0.8;
  const stave = mesh(new THREE.TorusGeometry(r, 0.022, 6, 32, span * 2), M.stave, -r, 0, 0);
  stave.rotation.z = -span;
  const string = mesh(new THREE.CylinderGeometry(0.004, 0.004, 2 * r * Math.sin(span), 4), M.silver, -r + r * Math.cos(span), 0, 0);
  vijaya.add(stave, string);
  vijaya.position.copy(car.figure.leftHand);
  car.figure.group.add(vijaya);
  return car;
}

/** The shared elephant's triangles less those wholly in the howdah's seat: its own archer, so its rider can be Jayadratha. */
function emptyHowdah(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = geo.getAttribute('position');
  const index = geo.index!;
  const inSeat = (i: number) => Math.abs(p.getX(i) - SEAT.x) < SEAT.r && p.getY(i) > SEAT.y && Math.abs(p.getZ(i)) < SEAT.r;
  const kept: number[] = [];
  for (let t = 0; t < index.count; t += 3) {
    const a = index.getX(t);
    const b = index.getX(t + 1);
    const c = index.getX(t + 2);
    if (!(inSeat(a) && inSeat(b) && inSeat(c))) kept.push(a, b, c);
  }
  geo.setIndex(kept);
  return geo;
}

/** Jayadratha seated in the howdah of a Kaurava elephant: the elephant stands still, or walks with its legs swinging. */
function jayadratha(M: Palette, uTime: { value: number }) {
  const root = new THREE.Group();
  const stand = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.05 });
  const walk = limbMaterial(uTime, { swing: 0.28, speed: 1.7, phases: [0, 0, Math.PI, Math.PI, 0, 1.0], vertexColors: true, roughness: 0.85, metalness: 0.05 });
  const elephant = new THREE.Mesh(emptyHowdah(elephantGeometry('#7b1b26', '#c9a24a')), stand);
  elephant.name = 'elephant';
  root.add(elephant);
  const rider = new THREE.Group();
  rider.name = 'rider';
  rider.position.set(0, HOWDAH_Y, 0);
  const figure = humanFigure({ skin: M.skin, cloth: M.jayaCloth, seated: true });
  figure.head.add(mesh(new THREE.ConeGeometry(0.11, 0.2, 8), M.gold, 0, 0.17, 0));
  rider.add(figure.group);
  root.add(rider);
  return { root, elephant, rider, stand, walk };
}

/**
 * Adds the bosses to the game's root under a `war-bosses` group: `boss-bhishma`, `boss-jayadratha` and `boss-karna`, each
 * hidden until a frame's state names it. Their horses are named `horse-0` to `horse-3` and the elephant `elephant`.
 */
export function createBosses(game: SceneGame): WarLayer {
  const group = new THREE.Group();
  group.name = 'war-bosses';
  game.root.add(group);
  const M = palette();
  const b = bhishma(M);
  const k = karna(M);
  const j = jayadratha(M, game.uTime ?? { value: 0 });
  const roots: Record<Boss['kind'], THREE.Group> = { bhishma: b.root, jayadratha: j.root, karna: k.root };
  for (const kind of KINDS) {
    roots[kind].name = `boss-${kind}`;
    roots[kind].visible = false;
    group.add(roots[kind]);
  }

  let disposed = false;
  let shown: Boss['kind'] | null = null;
  let lastTime = NaN;
  let lastBattle = NaN;
  /** The scene time of the first frame that saw the boss's hp at 0 (NaN while he stands). */
  let fellAt = NaN;
  /** How deep Karna's left wheel is (m), how far his wheels have rolled, and how far his team's legs swing (rad). */
  let sunk = 0;
  let rolled = 0;
  let stride = 0;
  let swing = 0;
  /** The chariot frame's pose on the slope, filled in each frame. */
  const pose: SlopePose = { y: 0, pitch: 0, roll: 0 };

  /** A rider standing: upright, full size, at his post. */
  function upright(rider: THREE.Group, y: number): void {
    rider.rotation.z = 0;
    rider.position.y = y;
    rider.scale.setScalar(1);
    rider.visible = true;
  }
  /** A rider `e` s into his fall, tipped by `dir` (+1 back, -1 forward) over WAR.units.fall, then shrinking to 0 over `fade`. */
  function fall(rider: THREE.Group, e: number, dir: number, y: number, lift: number): void {
    const tip = smooth(e / WAR.units.fall);
    rider.rotation.z = dir * (Math.PI / 2) * tip;
    rider.position.y = y + lift * tip;
    const size = 1 - smooth((e - WAR.units.fall) / WAR.units.fade);
    rider.scale.setScalar(size);
    rider.visible = size > 0;
  }

  return {
    sync(s, time) {
      const boss = s.boss;
      // A new battle (the first frame, a day switched, scene time run back, or the battle clock restarted by a retry): the boss
      // stands at full size at once and every timer starts over.
      const fresh = boss.kind !== shown || !(time >= lastTime) || s.t < lastBattle;
      const dt = fresh ? 0 : Math.min(time - lastTime, MAX_STEP);
      lastTime = time;
      lastBattle = s.t;
      if (fresh) {
        shown = boss.kind;
        fellAt = NaN;
        sunk = 0;
        swing = 0;
        for (let i = 0; i < KINDS.length; i++) roots[KINDS[i]].visible = KINDS[i] === boss.kind;
      }
      if (boss.hp > 0) fellAt = NaN;
      else if (Number.isNaN(fellAt)) fellAt = time;
      const down = !Number.isNaN(fellAt);
      const e = down ? time - fellAt : 0;

      const root = roots[boss.kind];
      root.position.set(boss.x, groundHeight(boss.x, boss.z), boss.z);
      root.rotation.y = boss.yaw;
      // A chariot's team stands on the ground under each horse (position only); its frame (body, wheels, pole and yoke) lies on
      // the plane through the ground under its wheels and its team, so its wheels stay on their axle and its yoke on the horses.
      const car = boss.kind === 'bhishma' ? b : boss.kind === 'karna' ? k : null;
      if (car) {
        for (let h = 0; h < car.horses.length; h++) car.horses[h].group.position.y = groundUnder(root, car.horses[h].group);
        slopePose(boss.x, boss.z, boss.yaw, pose);
        car.frame.position.y = pose.y - root.position.y;
        car.frame.rotation.set(pose.roll, 0, pose.pitch, 'ZYX');
        for (let w = 0; w < car.wheels.length; w++) car.wheels[w].position.y = HUB;
      }

      if (boss.kind === 'bhishma') {
        if (!down) {
          upright(b.rider, DECK);
          b.bed.visible = false;
        } else {
          // Laid back over the fall onto the bed rising under him; then he and the bed shrink together.
          fall(b.rider, e, 1, DECK, LAY_LIFT);
          const size = b.rider.scale.x;
          b.bed.scale.set(size, size * smooth(e / BED.grow), size);
          // Shrunk about his pivot (where he lies from the fall on), as he is, so it stays under him.
          b.bed.position.set(STAND_X * (1 - size), (DECK + LAY_LIFT) * (1 - size), 0);
          b.bed.visible = b.bed.scale.y > 0;
        }
      } else if (boss.kind === 'karna') {
        if (!down) upright(k.rider, DECK);
        else fall(k.rider, e, 1, DECK, LAY_LIFT);
        // The wheel: sunk by the rule's wheelT while it holds, else rising back at the rate it sank.
        if (s.rule.vulnerable) sunk = WHEEL_SINK.depth * smooth(s.rule.wheelT / WHEEL_SINK.time);
        else sunk = Math.max(0, sunk - (dt * WHEEL_SINK.depth) / WHEEL_SINK.time);
        k.wheels[0].position.y -= sunk;
        k.tilt.rotation.x = (ROLL * sunk) / WHEEL_SINK.depth;
        // Rolling on his circle: the wheels turn and the team's legs swing; stopped, the legs ease to rest.
        const speed = boss.speed > 0 ? boss.speed : 0;
        rolled = spinWheel(rolled, speed, dt) % (Math.PI * 2);
        for (let i = 0; i < k.wheels.length; i++) k.wheels[i].rotation.z = -rolled;
        stride = (stride + dt * speed * STRIDE.perMs * Math.PI * 2) % (Math.PI * 2);
        const target = speed > 0 ? STRIDE.swing : 0;
        swing += Math.sign(target - swing) * Math.min(Math.abs(target - swing), (dt * STRIDE.swing) / STRIDE.settle);
        for (let h = 0; h < k.horses.length; h++) {
          const legs = k.horses[h].legs;
          for (let l = 0; l < legs.length; l++) legs[l].rotation.z = swing * Math.sin(stride + h * 0.7 + (l === 0 || l === 3 ? 0 : Math.PI));
        }
      } else {
        if (!down) {
          upright(j.rider, HOWDAH_Y);
          j.elephant.material = j.stand;
        } else {
          // He slumps forward and shrinks; the elephant turns round and walks away, its legs swinging while it moves.
          fall(j.rider, e, -1, HOWDAH_Y, SLUMP_LIFT);
          const turn = smooth(e / ELEPHANT.turn);
          const walked = ELEPHANT.speed * Math.min(Math.max(e - ELEPHANT.turn, 0), ELEPHANT.walk);
          const x = boss.x - Math.cos(boss.yaw) * walked;
          const z = boss.z + Math.sin(boss.yaw) * walked;
          root.position.set(x, groundHeight(x, z), z);
          root.rotation.y = boss.yaw + Math.PI * turn;
          j.elephant.material = e < ELEPHANT.turn + ELEPHANT.walk ? j.walk : j.stand;
        }
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeGroup(group);
      // The elephant wears one of its two materials at a time; the other is freed here.
      (j.elephant.material === j.walk ? j.stand : j.walk).dispose();
      group.removeFromParent();
    },
  };
}
