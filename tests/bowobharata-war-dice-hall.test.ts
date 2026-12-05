// The dice hall of the prologue (plan Task 10): its own renderer (a stub here: node has no WebGL), its scene read back from
// the stub's last render, and time stepped by a stubbed requestAnimationFrame whose callbacks get the test's timestamps.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { PASA_FACES, type Throw } from '../src/lib/bowobharata-war/dice';
import { WAR } from '../src/lib/bowobharata-war/tuning';
import { createDiceHall, type DiceHall } from '../src/lib/bowobharata-war/world/dice-hall';
import { bannedIn } from './bowobharata-war-banned';

const FILE = 'src/lib/bowobharata-war/world/dice-hall.ts';

/** The hall runs here against a stub renderer, copied from tests/bowobharata-game-report-map.test.tsx, that also keeps the
 * scene it last rendered. Vector3, Quaternion and Euler made through three's module are counted. */
const stub = vi.hoisted(() => {
  const count = { vector3: 0, quaternion: 0, euler: 0 };
  class StubRenderer {
    calls: string[] = [];
    pixelRatio = 0;
    renders = 0;
    camera: unknown = null;
    scene: unknown = null;
    size: [number, number] = [0, 0];
    clear: [number, number] = [-1, -1];
    constructor(public params: { canvas: unknown; antialias?: boolean }) {
      made.push(this);
    }
    setPixelRatio(r: number) { this.pixelRatio = r; }
    setClearColor(c: number, a: number) { this.clear = [c, a]; }
    setSize(w: number, h: number) { this.size = [w, h]; }
    render(scene: unknown, camera: unknown) {
      this.renders++;
      this.scene = scene;
      this.camera = camera;
    }
    dispose() { this.calls.push('dispose'); }
    forceContextLoss() { this.calls.push('forceContextLoss'); }
  }
  const made: StubRenderer[] = [];
  return { StubRenderer, made, count };
});
vi.mock('three', async (importOriginal) => {
  const T = await importOriginal<typeof import('three')>();
  class Vector3 extends T.Vector3 {
    constructor(...a: ConstructorParameters<typeof T.Vector3>) {
      super(...a);
      stub.count.vector3++;
    }
  }
  class Quaternion extends T.Quaternion {
    constructor(...a: ConstructorParameters<typeof T.Quaternion>) {
      super(...a);
      stub.count.quaternion++;
    }
  }
  class Euler extends T.Euler {
    constructor(...a: ConstructorParameters<typeof T.Euler>) {
      super(...a);
      stub.count.euler++;
    }
  }
  return { ...T, WebGLRenderer: stub.StubRenderer, Vector3, Quaternion, Euler };
});

// The test's clock: requestAnimationFrame queues, `frame(ts)` runs what is queued with that timestamp.
const raf = { queue: new Map<number, FrameRequestCallback>(), next: 0 };
function frame(ts: number): void {
  const cbs = [...raf.queue.values()];
  raf.queue.clear();
  for (const cb of cbs) cb(ts);
}
/** Lets the promise callbacks run. */
const settle = () => new Promise<void>((r) => setTimeout(r, 0));

/** A canvas the size the hall reads, and an event target: the hall listens on it for a lost and a restored context. */
const fakeCanvas = (w: number, h: number) =>
  Object.assign(new EventTarget(), { width: w, height: h, clientWidth: w, clientHeight: h }) as unknown as HTMLCanvasElement;
const canvas = fakeCanvas(800, 600);
const halls: DiceHall[] = [];
function hall(o: { mobile?: boolean; reducedMotion?: boolean } = {}) {
  const h = createDiceHall(canvas, { mobile: o.mobile ?? false, reducedMotion: o.reducedMotion ?? false });
  halls.push(h);
  const r = stub.made.at(-1)!;
  return { h, r, scene: r.scene as THREE.Scene };
}

beforeEach(() => {
  raf.queue.clear();
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    raf.queue.set(++raf.next, cb);
    return raf.next;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => raf.queue.delete(id));
  vi.stubGlobal('devicePixelRatio', 3);
});
afterEach(() => {
  for (const h of halls.splice(0)) h.dispose();
  vi.unstubAllGlobals();
});

const named = (scene: THREE.Object3D, name: string) => {
  const o = scene.getObjectByName(name);
  if (!o) throw new Error(`no ${name}`);
  return o;
};
const DICE = ['die-player-0', 'die-player-1', 'die-court-0', 'die-court-1'] as const;

// The test's own reading of a pasa: the long axis is the die's local x; the four long faces carry 1, 3, 4 and 6; the end
// caps carry no number. Nothing here is imported from the hall.
const FACE_OF: readonly [THREE.Vector3, number | 'end'][] = [
  [new THREE.Vector3(0, 1, 0), 1],
  [new THREE.Vector3(0, -1, 0), 6],
  [new THREE.Vector3(0, 0, 1), 3],
  [new THREE.Vector3(0, 0, -1), 4],
  [new THREE.Vector3(1, 0, 0), 'end'],
  [new THREE.Vector3(-1, 0, 0), 'end'],
];
function topFace(die: THREE.Object3D): number | 'end' | 'tilted' {
  const q = die.getWorldQuaternion(new THREE.Quaternion());
  for (const [n, v] of FACE_OF) if (n.clone().applyQuaternion(q).y > 0.9999) return v;
  return 'tilted';
}
const tops = (scene: THREE.Object3D) => DICE.map((n) => topFace(named(scene, n)));
const want = (t: Throw) => [...t.player, ...t.court];

/** Runs frames every 16 ms from `t0` until `p` settles, at most `limit` ms; returns the timestamp it settled at. */
async function runUntil(p: Promise<void>, t0: number, limit = 3000): Promise<number> {
  let done = false;
  void p.then(() => { done = true; });
  for (let ts = t0; ts <= t0 + limit; ts += 16) {
    frame(ts);
    await Promise.resolve();
    if (done) return ts;
  }
  throw new Error('never settled');
}

const PAIRS = PASA_FACES.flatMap((a) => PASA_FACES.map((b) => [a, b] as [number, number]));

describe('the dice hall: throw', () => {
  it('the dice are long square prisms with their long axis on local x, pipped 1, 3, 4, 6 on the long faces and bare at the ends', () => {
    const { scene } = hall();
    for (const name of DICE) {
      const die = named(scene, name) as THREE.Mesh;
      die.geometry.computeBoundingBox();
      const size = die.geometry.boundingBox!.getSize(new THREE.Vector3());
      expect(size.x, name).toBeGreaterThan(2 * size.y);
      expect(size.y, name).toBeCloseTo(size.z, 6);
      const half = size.y / 2;
      for (const [n, v] of FACE_OF) {
        const pips = die.children.filter((c) => c.position.dot(n) > half - 1e-6 && (n.x === 0 || c.position.dot(n) > size.x / 2 - 1e-6)).length;
        expect(pips, `${name} ${String(v)}`).toBe(v === 'end' ? 0 : v);
      }
    }
  });

  it(`settles every one of the 16 pairs per side on its faces, long axis level, after ${WAR.dice.tumble} s of stepped time`, async () => {
    const { h, scene } = hall();
    let t0 = 1000;
    for (let i = 0; i < PAIRS.length; i++) {
      const t: Throw = { player: PAIRS[i], court: PAIRS[PAIRS.length - 1 - i] };
      const at = await runUntil(h.throw(t), t0);
      expect(at - t0).toBeGreaterThanOrEqual(WAR.dice.tumble * 1000);
      expect(at - t0).toBeLessThan(WAR.dice.tumble * 1000 + 32);
      expect(tops(scene), JSON.stringify(t)).toEqual(want(t));
      for (const name of DICE) {
        const axis = new THREE.Vector3(1, 0, 0).applyQuaternion(named(scene, name).getWorldQuaternion(new THREE.Quaternion()));
        expect(Math.abs(axis.y), name).toBeLessThan(1e-6);
      }
      t0 = at + 500;
    }
  });

  it('resolves no sooner than 1.4 s after the first frame, tumbling on the way without a jump', async () => {
    const { h, scene } = hall();
    const t: Throw = { player: [1, 3], court: [6, 6] };
    let done = false;
    void h.throw(t).then(() => { done = true; });
    const die = named(scene, 'die-player-0');
    const before = die.quaternion.clone();
    frame(5000);
    await settle();
    expect(die.quaternion.angleTo(before)).toBeLessThan(1e-6); // the tumble starts where the die lay
    let last = die.quaternion.clone();
    let lastPos = die.position.clone();
    let moved = false;
    for (let ts = 5016; ts < 6400; ts += 16) {
      frame(ts);
      await settle();
      expect(done, `${ts}`).toBe(false);
      expect(die.quaternion.angleTo(last), `${ts}`).toBeLessThan(0.6);
      expect(die.position.distanceTo(lastPos), `${ts}`).toBeLessThan(0.05);
      if (topFace(die) === 'tilted') moved = true;
      last = die.quaternion.clone();
      lastPos = die.position.clone();
    }
    expect(moved).toBe(true);
    frame(6400);
    await settle();
    expect(done).toBe(true);
    expect(tops(scene)).toEqual(want(t));
    expect(raf.queue.size).toBe(0); // idle again: no loop
  });

  it('under reduced motion the dice are placed at once and the throw resolves on the next frame', async () => {
    const { h, scene } = hall({ reducedMotion: true });
    const t: Throw = { player: [4, 6], court: [3, 1] };
    let done = false;
    void h.throw(t).then(() => { done = true; });
    expect(tops(scene)).toEqual(want(t));
    await settle();
    expect(done).toBe(false);
    frame(100);
    await settle();
    expect(done).toBe(true);
    expect(raf.queue.size).toBe(0);
  });

  it('a second throw settles the first at once, then tumbles to its own faces', async () => {
    const { h, scene } = hall();
    const t1: Throw = { player: [1, 1], court: [3, 4] };
    const t2: Throw = { player: [6, 4], court: [6, 3] };
    let first = false;
    void h.throw(t1).then(() => { first = true; });
    for (let ts = 0; ts < 500; ts += 16) frame(ts);
    const p2 = h.throw(t2);
    expect(tops(scene)).toEqual(want(t1));
    await settle();
    expect(first).toBe(true);
    await runUntil(p2, 600);
    expect(tops(scene)).toEqual(want(t2));
  });

  it('a face not on the pasa settles on the nearest one (ties to the lower), and nothing throws', async () => {
    const { h, scene } = hall();
    await runUntil(h.throw({ player: [2, Number.NaN], court: [5, 0] } as Throw), 0);
    expect(tops(scene)).toEqual([1, 1, 4, 1]);
    await runUntil(h.throw({ player: [7, 3.6], court: [-4, Infinity] } as Throw), 3000);
    expect(tops(scene)).toEqual([6, 4, 1, 6]);
  });

  it('an idle hall renders once at creation and asks for no frame', () => {
    const { r } = hall();
    expect(r.renders).toBe(1);
    expect(raf.queue.size).toBe(0);
  });

  it('a frame of a throw or a fade makes no Vector3, Quaternion or Euler', async () => {
    const { h } = hall();
    const p = h.throw({ player: [3, 4], court: [6, 1] });
    h.setStake(2);
    frame(0);
    stub.count.vector3 = stub.count.quaternion = stub.count.euler = 0;
    for (let ts = 16; ts < 1600; ts += 16) frame(ts);
    expect(stub.count).toEqual({ vector3: 0, quaternion: 0, euler: 0 });
    await p;
  });

  it('the lamps hold still: no light changes while the dice tumble', async () => {
    const { h, scene } = hall();
    const lights: THREE.Light[] = [];
    scene.traverse((o) => { if ((o as THREE.Light).isLight) lights.push(o as THREE.Light); });
    expect(lights.length).toBeGreaterThan(1);
    const read = () => lights.map((l) => [l.intensity, l.color.getHex(), l.position.x, l.position.y, l.position.z]);
    const before = read();
    await runUntil(h.throw({ player: [3, 3], court: [4, 4] }), 0);
    expect(read()).toEqual(before);
  });
});

describe('the dice hall: stakes', () => {
  const opacity = (scene: THREE.Object3D, i: number) => {
    const m = (named(scene, `token-${i}`) as THREE.Mesh).material as THREE.MeshStandardMaterial;
    expect(m.transparent).toBe(true);
    return m.opacity;
  };

  it(`dims one token over ${WAR.dice.stake} s, never faster, and leaves the others lit`, async () => {
    const { h, scene } = hall();
    const lit = opacity(scene, 3);
    h.setStake(3);
    expect(opacity(scene, 3)).toBe(lit);
    const seen: number[] = [];
    for (let ts = 2000; ts <= 3000; ts += 16) {
      frame(ts);
      seen.push(opacity(scene, 3));
    }
    const dim = seen.at(-1)!;
    expect(dim).toBeLessThan(lit - 0.3);
    const most = ((lit - dim) * 16) / (WAR.dice.stake * 1000) + 1e-9;
    let prev = lit;
    for (const o of seen) {
      expect(prev - o).toBeLessThanOrEqual(most);
      expect(o).toBeLessThanOrEqual(prev);
      prev = o;
    }
    // It reaches the dim end no sooner than 0.6 s after its first frame.
    expect(seen.findIndex((o) => o === dim) * 16).toBeGreaterThanOrEqual(WAR.dice.stake * 1000);
    for (let i = 0; i < 8; i++) if (i !== 3) expect(opacity(scene, i), `${i}`).toBe(lit);
    expect(raf.queue.size).toBe(0);
  });

  it('ignores anything but an integer 0..7, without throwing or waking the loop', () => {
    const { h, scene } = hall();
    const before = Array.from({ length: 8 }, (_, i) => opacity(scene, i));
    for (const i of [Number.NaN, -1, 8, 9, 2.5, Infinity, -Infinity]) expect(() => h.setStake(i)).not.toThrow();
    expect(raf.queue.size).toBe(0);
    expect(Array.from({ length: 8 }, (_, i) => opacity(scene, i))).toEqual(before);
  });

  it('a second call for the same token neither restarts nor snaps its fade', () => {
    const { h, scene } = hall();
    const lit = opacity(scene, 5);
    h.setStake(5);
    for (let ts = 0; ts <= 300; ts += 16) frame(ts);
    const mid = opacity(scene, 5);
    expect(mid).toBeLessThan(lit);
    h.setStake(5);
    frame(304);
    expect(opacity(scene, 5)).toBeLessThanOrEqual(mid);
    expect(mid - opacity(scene, 5)).toBeLessThan(0.05);
    for (let ts = 320; ts <= 1500; ts += 16) frame(ts);
    const dim = opacity(scene, 5);
    h.setStake(5);
    expect(raf.queue.size).toBe(0);
    frame(1600);
    expect(opacity(scene, 5)).toBe(dim);
  });
});

describe('the dice hall: who is there', () => {
  const PEOPLE = /yudh|yudis|shakun|sakun|sengkun|sangkun|duryodh|dursas|duhsas|draupad|drupad|arjun|bhim|nakul|sahadev|krishn|kresn|karn|bhishm|dron|kunti|gandhar|dhrita|vidur|kaurav|pandav/i;

  it('names no person in the source or the scene, and the court seat is a hood with no face and no dice', () => {
    const { scene } = hall();
    const src = readFileSync(FILE, 'utf8');
    const names: string[] = [];
    scene.traverse((o) => {
      if (o.name) names.push(o.name);
      const m = (o as THREE.Mesh).material;
      for (const mat of m ? (Array.isArray(m) ? m : [m]) : []) if (mat.name) names.push(mat.name);
    });
    expect(bannedIn(src)).toEqual([]);
    expect(bannedIn(names.join(' '))).toEqual([]);
    expect(src).not.toMatch(PEOPLE);
    expect(names.filter((n) => PEOPLE.test(n))).toEqual([]);
    // Every object's name is one of these, the empty name included: nothing else is named.
    const ALLOWED = ['', 'board', 'court-hood', 'seat-court', 'seat-player', ...DICE, ...Array.from({ length: 8 }, (_, i) => `token-${i}`)].sort();
    const objectNames = new Set<string>();
    scene.traverse((o) => objectNames.add(o.name));
    expect([...objectNames].sort()).toEqual(ALLOWED);

    const court = named(scene, 'seat-court');
    named(scene, 'seat-player');
    expect(court.getObjectByName('court-hood')).toBeTruthy();
    const under: string[] = [];
    court.traverse((o) => under.push(o.name));
    expect(under.filter((n) => /face|mask|die/i.test(n))).toEqual([]);
    expect(scene.getObjectByName('court-face')).toBeUndefined();
    for (const d of DICE) {
      let p: THREE.Object3D | null = named(scene, d);
      while (p) {
        expect(p.name, d).not.toMatch(/^seat-/);
        p = p.parent;
      }
    }
  });

  it('the source reads no clock but the frame timestamp and imports only tuning, dice, geom and three', () => {
    const src = readFileSync(FILE, 'utf8');
    expect(src.match(/Math\.random|Date\.now|performance\.now|setTimeout|setInterval|new Date|\bDate\(|\.getTime\(|requestIdleCallback/g) ?? []).toEqual([]);
    const specs = [...src.matchAll(/\b(?:from|import)\s*\(?\s*(['"])([^'"]+)\1/g)].map((m) => m[2]);
    expect(specs.filter((s) => !['three', '../tuning', '../dice', '../../bowobharata-game/geom'].includes(s))).toEqual([]);
    expect(src).not.toMatch(/fillText|strokeText/);
  });
});

describe('the dice hall: options, resize and dispose', () => {
  it('mobile caps the pixel ratio lower and turns antialias off', () => {
    const desk = hall().r;
    const mob = hall({ mobile: true }).r;
    expect(desk.params.antialias).toBe(true);
    expect(mob.params.antialias).toBe(false);
    expect(desk.pixelRatio).toBe(2);
    expect(mob.pixelRatio).toBe(1.5);
    expect(desk.size).toEqual([800, 600]);
  });

  it('at a device pixel ratio of 1 both keep 1', () => {
    vi.stubGlobal('devicePixelRatio', 1);
    expect(hall().r.pixelRatio).toBe(1);
    expect(hall({ mobile: true }).r.pixelRatio).toBe(1);
  });

  it('the tuning pins the tumble at 1.4 s and the stake fade at 0.6 s', () => {
    expect(WAR.dice).toEqual({ tumble: 1.4, stake: 0.6 });
  });

  it('resize sets the size and aspect and renders once; a non-finite or non-positive size is ignored', () => {
    const { h, r } = hall();
    h.resize(400, 200);
    expect(r.size).toEqual([400, 200]);
    const cam = r.camera as THREE.PerspectiveCamera;
    expect(cam.aspect).toBeCloseTo(2, 9);
    // The projection really refreshed: its x scale is 1 / (tan(fov/2) * aspect) for the camera's fov now.
    expect(cam.projectionMatrix.elements[0]).toBeCloseTo(1 / (Math.tan(((cam.fov / 2) * Math.PI) / 180) * cam.aspect), 6);
    expect(r.renders).toBe(2);
    for (const [w, hh] of [[Number.NaN, 300], [400, Infinity], [0, 300], [400, -2]]) h.resize(w, hh);
    expect(r.size).toEqual([400, 200]);
    expect((r.camera as THREE.PerspectiveCamera).aspect).toBeCloseTo(2, 9);
    expect(r.renders).toBe(2);
    expect(raf.queue.size).toBe(0);
  });

  it('dispose loses the context once, frees every geometry and material, clears the scene, and settles a pending throw', async () => {
    const { h, r, scene } = hall();
    const owned = new Set<THREE.BufferGeometry | THREE.Material>();
    scene.traverse((o) => {
      const g = (o as THREE.Mesh).geometry;
      if (g) owned.add(g);
      const m = (o as THREE.Mesh).material;
      for (const mat of m ? (Array.isArray(m) ? m : [m]) : []) owned.add(mat);
    });
    expect(owned.size).toBeGreaterThan(10);
    const freed = new Map<unknown, number>();
    for (const x of owned) x.addEventListener('dispose', () => freed.set(x, (freed.get(x) ?? 0) + 1));

    let done = false;
    void h.throw({ player: [1, 1], court: [6, 6] }).then(() => { done = true; });
    frame(0);
    h.setStake(1);
    expect(raf.queue.size).toBe(1);
    h.dispose();
    h.dispose();
    await settle();
    expect(done).toBe(true);
    expect(raf.queue.size).toBe(0);
    expect(r.calls).toEqual(['forceContextLoss', 'dispose']);
    for (const x of owned) expect(freed.get(x), x.type).toBe(1);
    expect(scene.children).toHaveLength(0);

    // Afterwards: throw resolves at once, the rest do nothing.
    const renders = r.renders;
    let after = false;
    void h.throw({ player: [3, 3], court: [4, 4] }).then(() => { after = true; });
    await settle();
    expect(after).toBe(true);
    h.setStake(0);
    h.resize(100, 100);
    expect(raf.queue.size).toBe(0);
    expect(r.renders).toBe(renders);
    expect(r.size).toEqual([800, 600]);
  });
});

// The test's own geometry of a die in the world: its middle, its three unit axes and its half-extents, read from the box.
interface Obb { c: THREE.Vector3; ax: THREE.Vector3[]; he: number[] }
function obb(die: THREE.Mesh): Obb {
  die.updateMatrixWorld(true);
  die.geometry.computeBoundingBox();
  const size = die.geometry.boundingBox!.getSize(new THREE.Vector3());
  const e = die.matrixWorld.elements;
  return {
    c: new THREE.Vector3(e[12], e[13], e[14]),
    ax: [0, 4, 8].map((k) => new THREE.Vector3(e[k], e[k + 1], e[k + 2]).normalize()),
    he: [size.x / 2, size.y / 2, size.z / 2],
  };
}
/** The world height of a die's lowest box corner. */
function lowest(b: Obb): number {
  return b.c.y - b.he.reduce((s, h, i) => s + h * Math.abs(b.ax[i].y), 0);
}
/** How deep two boxes overlap (m), by the separating-axis test: 0 when some axis separates them. */
function depth(a: Obb, b: Obb): number {
  const axes = [...a.ax, ...b.ax];
  for (const u of a.ax) for (const v of b.ax) axes.push(new THREE.Vector3().crossVectors(u, v));
  const d = new THREE.Vector3().subVectors(b.c, a.c);
  let least = Infinity;
  for (const l of axes) {
    const n = l.length();
    if (n < 1e-6) continue;
    l.divideScalar(n);
    const r = (o: Obb) => o.he.reduce((s, h, i) => s + h * Math.abs(o.ax[i].dot(l)), 0);
    const over = r(a) + r(b) - Math.abs(d.dot(l));
    if (over <= 0) return 0;
    least = Math.min(least, over);
  }
  return least;
}

describe('the dice hall: the tumble in the air', () => {
  /** All 16 x 16 throws, both sides at once, one after another, sampled every 1/60 s: the lowest box corner of any die,
   * and the deepest overlap of any two dice with the throw and frame where it happened. Run once, read by both tests. */
  let flight: { low: number; deep: number; worst: string } | null = null;
  function fly() {
    if (flight) return flight;
    const { h, scene } = hall();
    const dice = DICE.map((n) => named(scene, n) as THREE.Mesh);
    let low = Infinity;
    let deep = 0;
    let worst = '';
    let ts = 0;
    for (const player of PAIRS) {
      for (const court of PAIRS) {
        void h.throw({ player, court });
        for (let j = 0; j <= 84; j++) {
          frame(ts + (j * 1000) / 60);
          const boxes = dice.map(obb);
          for (const b of boxes) low = Math.min(low, lowest(b));
          for (let a = 0; a < 4; a++) {
            for (let b = a + 1; b < 4; b++) {
              const x = depth(boxes[a], boxes[b]);
              if (x > deep) {
                deep = x;
                worst = `${DICE[a]} ${DICE[b]} ${JSON.stringify({ player, court })} frame ${j}`;
              }
            }
          }
        }
        ts += 2000;
      }
    }
    flight = { low, deep, worst };
    return flight;
  }

  it('over all 16 x 16 throws, every 1/60 s, no die dips under the board', () => {
    expect(fly().low).toBeGreaterThanOrEqual(0.084 - 1e-3);
  });

  it('over all 16 x 16 throws, every 1/60 s, no two dice overlap by more than 1 cm', () => {
    const f = fly();
    expect(f.deep, f.worst).toBeLessThanOrEqual(0.01);
  });

  it('a timestamp that goes backwards or is not a number keeps the dice on the board and the tokens between dim and lit', async () => {
    const { h, scene } = hall();
    const dice = DICE.map((n) => named(scene, n));
    const token = (named(scene, 'token-4') as THREE.Mesh).material as THREE.MeshStandardMaterial;
    void h.throw({ player: [6, 6], court: [1, 3] });
    h.setStake(4);
    const check = (at: string) => {
      for (const d of dice) {
        expect(Math.abs(d.position.x), at).toBeLessThanOrEqual(0.55);
        expect(Math.abs(d.position.z), at).toBeLessThanOrEqual(0.5);
        expect(d.position.y, at).toBeGreaterThanOrEqual(0.08);
        expect(d.position.y, at).toBeLessThanOrEqual(1);
        expect(Number.isFinite(d.quaternion.x + d.quaternion.y + d.quaternion.z + d.quaternion.w), at).toBe(true);
      }
      expect(token.opacity, at).toBeGreaterThanOrEqual(0.28);
      expect(token.opacity, at).toBeLessThanOrEqual(1);
    };
    for (const ts of [10000, 10100, 10300, 9000, 4000, Number.NaN, 10400, 10500]) {
      frame(ts);
      check(String(ts));
    }
  });
});

describe('the dice hall: framing', () => {
  const SIZES: [number, number][] = [[800, 600], [1600, 900], [390, 844], [320, 568]];
  /** An object's world box in normalised device coordinates: its x and y extents. */
  function ndc(o: THREE.Object3D, camera: THREE.Camera) {
    const box = new THREE.Box3().setFromObject(o);
    const out = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
      out.x0 = Math.min(out.x0, p.x);
      out.x1 = Math.max(out.x1, p.x);
      out.y0 = Math.min(out.y0, p.y);
      out.y1 = Math.max(out.y1, p.y);
    }
    return out;
  }
  const inside = (p: THREE.Vector3) => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && p.z < 1;

  it.each(SIZES)('at %i x %i both seats, the hood, the 8 tokens and the 4 dice are in frame, at a readable size', (w, hh) => {
    const { h, r, scene } = hall();
    h.resize(w, hh);
    const camera = r.camera as THREE.PerspectiveCamera;
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    const sizes: Record<string, number> = {};
    for (const name of ['seat-player', 'seat-court', 'court-hood', ...DICE, ...Array.from({ length: 8 }, (_, i) => `token-${i}`)]) {
      const b = ndc(named(scene, name), camera);
      for (const v of [b.x0, b.x1, b.y0, b.y1]) {
        expect(v, name).toBeGreaterThanOrEqual(-1);
        expect(v, name).toBeLessThanOrEqual(1);
      }
      sizes[name] = b.x1 - b.x0;
    }
    for (const d of DICE) expect(sizes[d], d).toBeGreaterThanOrEqual(0.08);
    for (let i = 0; i < 8; i++) expect(sizes[`token-${i}`], `token-${i}`).toBeGreaterThanOrEqual(0.025);

    if (w > hh) {
      // Landscape: at least one lamp's glow and one pillar's shaft read in the frame too.
      const lamps: THREE.Vector3[] = [];
      const pillars: THREE.Vector3[] = [];
      scene.traverse((o) => {
        if ((o as THREE.PointLight).isPointLight) lamps.push(o.getWorldPosition(new THREE.Vector3()).project(camera));
        const g = (o as THREE.Mesh).geometry as THREE.CylinderGeometry | undefined;
        if (g?.type === 'CylinderGeometry' && g.parameters.height > 3) pillars.push(o.getWorldPosition(new THREE.Vector3()).setY(1).project(camera)); // the shaft at 1 m
      });

      expect(lamps.some(inside)).toBe(true);
      expect(pillars.some(inside)).toBe(true);
    }
  });

  it('the constructor frames from the canvas it is given, before any resize: the same camera as a resize to that size', () => {
    const portrait = fakeCanvas(390, 844);
    const built = createDiceHall(portrait, { mobile: true, reducedMotion: false });
    halls.push(built);
    const r = stub.made.at(-1)!;
    const camera = r.camera as THREE.PerspectiveCamera;
    const scene = r.scene as THREE.Scene;
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    for (const name of ['seat-player', 'court-hood', ...DICE, ...Array.from({ length: 8 }, (_, i) => `token-${i}`)]) {
      const b = ndc(named(scene, name), camera);
      for (const v of [b.x0, b.x1, b.y0, b.y1]) expect(Math.abs(v), name).toBeLessThanOrEqual(1);
    }
    // And it is exactly the camera a resize to the same size makes.
    const again = hall();
    again.h.resize(390, 844);
    const other = again.r.camera as THREE.PerspectiveCamera;
    expect(camera.fov).toBeCloseTo(other.fov, 9);
    expect(camera.aspect).toBeCloseTo(other.aspect, 9);
    expect(camera.position.toArray()).toEqual(other.position.toArray());
    expect(camera.projectionMatrix.elements.map((e, i) => Math.abs(e - other.projectionMatrix.elements[i])).every((d) => d < 1e-9)).toBe(true);
  });
});

describe('the dice hall: a lost context', () => {
  const lose = (c: HTMLCanvasElement) => c.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  const restore = (c: HTMLCanvasElement) => c.dispatchEvent(new Event('webglcontextrestored'));

  it('prevents the lost context’s default, so the browser restores it', () => {
    const c = fakeCanvas(800, 600);
    halls.push(createDiceHall(c, { mobile: false, reducedMotion: false }));
    const e = new Event('webglcontextlost', { cancelable: true });
    c.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
  });

  it('once restored, asks for exactly one frame and draws the hall in it, with no throw', () => {
    const c = fakeCanvas(800, 600);
    halls.push(createDiceHall(c, { mobile: false, reducedMotion: false }));
    const r = stub.made.at(-1)!;
    const drawn = r.renders;
    lose(c);
    expect(raf.queue.size).toBe(0);
    restore(c);
    expect(raf.queue.size).toBe(1);
    // A second restore before the frame runs asks for no other.
    restore(c);
    expect(raf.queue.size).toBe(1);
    frame(1000);
    expect(r.renders).toBe(drawn + 1);
    expect((r.scene as THREE.Scene).getObjectByName('board')).toBeDefined();
    // And then it rests: no frame after.
    expect(raf.queue.size).toBe(0);
  });

  it('dispose removes both listeners: a later loss is not prevented and a later restore asks for no frame', () => {
    const c = fakeCanvas(800, 600);
    const added: string[] = [];
    const removed: string[] = [];
    const add = c.addEventListener.bind(c);
    const remove = c.removeEventListener.bind(c);
    c.addEventListener = ((type: string, ...a: [EventListenerOrEventListenerObject, never]) => { added.push(type); add(type, ...a); }) as typeof c.addEventListener;
    c.removeEventListener = ((type: string, ...a: [EventListenerOrEventListenerObject, never]) => { removed.push(type); remove(type, ...a); }) as typeof c.removeEventListener;
    const h = createDiceHall(c, { mobile: false, reducedMotion: false });
    expect(added.sort()).toEqual(['webglcontextlost', 'webglcontextrestored']);
    h.dispose();
    expect(removed.sort()).toEqual(['webglcontextlost', 'webglcontextrestored']);
    const e = new Event('webglcontextlost', { cancelable: true });
    c.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(false);
    restore(c);
    expect(raf.queue.size).toBe(0);
  });
});
