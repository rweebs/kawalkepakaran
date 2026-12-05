// The prologue's dice hall: a pillared hall at dusk with its own renderer and scene, a low board between two seats, eight
// stake tokens on the board's near edge and two long pasa dice per side. The player's seat is an unnamed figure in white;
// the court's seat is a faceless hooded shape with no dice in hand: its two dice lie on the board. Nobody is named and
// there is no text. The only clock is the timestamp requestAnimationFrame hands the frame, and the loop runs only while a
// throw tumbles or a token dims: an idle hall renders once at creation and once per resize, and once more when a lost
// context is restored (a phone sent to the background loses it; the browser gives it back), so the hall is drawn again
// without waiting for a throw.
import * as THREE from 'three';
import { nextRand } from '../../bowobharata-game/geom';
import type { Throw } from '../dice';
import { WAR } from '../tuning';

export interface DiceHall {
  throw(t: Throw): Promise<void>;
  setStake(i: number): void;
  resize(w: number, h: number): void;
  dispose(): void;
}

/** A pasa: long along its local x, square across; the four long faces carry the numbers, the end caps none (m). */
const DIE = { long: 0.24, side: 0.06 } as const;
/**
 * Each face's roll about the die's long axis that turns it up: 1 on local +y, 6 on -y, 3 on +z, 4 on -z. Opposite faces
 * sum to 7. The keys are the pasa's faces in order; a throw's face off the pasa settles on the nearest key (ties to the lower).
 */
const FACE_ROLL: ReadonlyMap<number, number> = new Map([
  [1, 0],
  [3, -Math.PI / 2],
  [4, Math.PI / 2],
  [6, Math.PI],
]);
/** Where the pips of each face sit, in (along the long axis, across the face) offsets from its middle (m). */
const PIPS: ReadonlyMap<number, readonly (readonly [number, number])[]> = (() => {
  const d = 0.06;
  const e = 0.015;
  return new Map([
    [1, [[0, 0]]],
    [3, [[-d, 0], [0, 0], [d, 0]]],
    [4, [[-d, -e], [-d, e], [d, -e], [d, e]]],
    [6, [[-d, -e], [0, -e], [d, -e], [-d, e], [0, e], [d, e]]],
  ] as const);
})();
const PIP_R = 0.008;

/** The board: a low table whose top is at TABLE_H, the dice resting on it at REST_Y, each side's dice at its own end. */
const TABLE_H = 0.084;
const REST_Y = TABLE_H + DIE.side / 2;
/** The dice's resting spots, player's two then court's two (x, z), and how far a throw scatters them and turns them. */
const REST = [[-0.22, -0.08], [-0.22, 0.08], [0.22, -0.08], [0.22, 0.08]] as const;
const SCATTER = { pos: 0.03, yaw: 0.25 } as const;
/**
 * How high a tumbling die rises at mid-throw (m), by its lane: each side's first die arcs low and its second high, so the
 * two never meet in the air. A die spins its whole turns (1 up to MAX_TURNS) on a smoothstep of the eased time: slowly
 * near the board, fastest at the top of its arc.
 */
const HOP = [0.2, 0.55] as const;
const MAX_TURNS = 2;
/** The dice as the hall opens. */
const START: Throw = { player: [1, 3], court: [4, 6] };

/** The eight stake tokens on the board's near edge: lit, then dimmed once staked. */
const TOKEN = { x0: -0.42, step: 0.12, z: 0.42, r: 0.025, h: 0.012, lit: 1, dim: 0.28 } as const;
const TOKENS = 8;

/** The seats, either side of the board along x, and the view of both from the hall's near side. */
const SEAT_X = 0.85;
/**
 * The camera: from the near side, a little above the seated heads. The vertical fov is `fov` (deg) at the least, widened
 * on a narrow screen so `halfWidth` m either side of the board's middle (both seats, with room) stays in frame.
 */
const CAMERA = { fov: 44, halfWidth: 1.55, near: 0.05, far: 40, pos: [0, 1.05, 2.3], at: [0, 0.4, 0] } as const;
const PIXEL_CAP = { desktop: 2, mobile: 1.5 } as const;
/** The lamps: warm, steady, never flickering; the dusk sky's cool fill through the hall. */
const LAMP = { color: '#ffb36b', intensity: 2.4, distance: 7, decay: 1.6, at: [[-2.2, 1.25, -1.6], [2.2, 1.25, -1.6], [0, 1.8, 3]] } as const;
const DUSK = { sky: '#6b5a86', ground: '#2a1a10', fill: 0.55, air: '#1c1410', fogNear: 4, fogFar: 12 } as const;

const easeOut = (x: number) => 1 - (1 - x) ** 3;
/** `x` held to 0..1; NaN reads as 0. */
const clamp01 = (x: number) => (x > 0 ? (x < 1 ? x : 1) : 0);
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/** The pasa's face nearest `v` (ties to the lower; ±Infinity to the end faces); what is not a number reads as the lowest face. */
function nearestFace(v: unknown): number {
  const x = typeof v === 'number' && !Number.isNaN(v) ? Math.min(Math.max(v, 1), 6) : 1;
  let best = 1;
  let gap = Infinity;
  for (const f of FACE_ROLL.keys()) {
    const g = Math.abs(x - f);
    if (g < gap) {
      gap = g;
      best = f;
    }
  }
  return best;
}

function palette() {
  const std = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    floor: std('#3a2a1e', 0.9),
    stone: std('#a88f6e', 0.85),
    wall: std('#4a3626', 0.95),
    wood: std('#4e301a', 0.7),
    cloth: std('#7a2a1c', 0.85),
    rug: std('#5a1e1a', 0.95),
    ivory: std('#e8dcc0', 0.4),
    pip: std('#1e140c', 0.6),
    white: std('#efeae0', 0.7),
    skin: std('#b88a66', 0.55),
    hood: std('#2a2230', 0.9),
    lampGlow: new THREE.MeshBasicMaterial({ color: '#ffcf8a' }),
    lampStand: std('#6a4a24', 0.5, 0.6),
  };
}
type Palette = ReturnType<typeof palette>;

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

/** The hall: floor, back wall, a row of pillars behind and two along the sides, a rug, and three steady lamps on stands. */
function hall(M: Palette): THREE.Group {
  const g = new THREE.Group();
  const floor = mesh(new THREE.PlaneGeometry(14, 14), M.floor);
  floor.rotation.x = -Math.PI / 2;
  g.add(floor, mesh(new THREE.PlaneGeometry(14, 6), M.wall, 0, 3, -3.6));
  g.add(mesh(new THREE.BoxGeometry(1.9, 0.01, 1.3), M.rug, 0, 0.005, 0));
  const shaft = new THREE.CylinderGeometry(0.18, 0.21, 3.6, 16);
  const capital = new THREE.BoxGeometry(0.55, 0.18, 0.55);
  for (const [x, z] of [[-3.2, -2.8], [-1.1, -2.8], [1.1, -2.8], [3.2, -2.8], [-3.2, -0.6], [3.2, -0.6], [-3.2, 1.6], [3.2, 1.6]]) {
    g.add(mesh(shaft, M.stone, x, 1.8, z), mesh(capital, M.stone, x, 3.69, z));
  }
  // A stand 1 m tall from its foot, stretched to reach each lamp.
  const stand = new THREE.CylinderGeometry(0.02, 0.04, 1, 8).translate(0, 0.5, 0);
  const glow = new THREE.SphereGeometry(0.07, 12, 8);
  for (const [x, y, z] of LAMP.at) {
    const post = mesh(stand, M.lampStand, x, 0, z);
    post.scale.y = y - 0.07;
    g.add(post);
    const lamp = new THREE.PointLight(LAMP.color, LAMP.intensity, LAMP.distance, LAMP.decay);
    lamp.position.set(x, y, z);
    g.add(mesh(glow, M.lampGlow, x, y, z), lamp);
  }
  return g;
}

/** A die: the long box and its pips, each face's pips laid on that face. */
function die(M: Palette, box: THREE.BufferGeometry, pip: THREE.BufferGeometry, name: string): THREE.Mesh {
  const d = mesh(box, M.ivory);
  d.name = name;
  const half = DIE.side / 2;
  // Each face's outward normal (y, z) and the across-face direction its pips spread on.
  const normals: [number, readonly [number, number], readonly [number, number]][] = [
    [1, [1, 0], [0, 1]],
    [6, [-1, 0], [0, 1]],
    [3, [0, 1], [1, 0]],
    [4, [0, -1], [1, 0]],
  ];
  for (const [value, [ny, nz], [cy, cz]] of normals) {
    for (const [u, v] of PIPS.get(value)!) {
      const p = mesh(pip, M.pip, u, ny * half + cy * v, nz * half + cz * v);
      // A pip is flattened along y; on a ±z face it is turned to lie flat on that face.
      if (nz !== 0) p.rotation.x = Math.PI / 2;
      d.add(p);
    }
  }
  return d;
}

/** The player's seat: a figure in white sitting on a cushion, facing the board along +x. */
function seatPlayer(M: Palette, cushion: THREE.BufferGeometry): THREE.Group {
  const g = new THREE.Group();
  g.name = 'seat-player';
  g.position.x = -SEAT_X;
  g.add(mesh(cushion, M.cloth, 0, 0.04, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.12, 16), M.white, 0.04, 0.14, 0));
  g.add(mesh(new THREE.ConeGeometry(0.2, 0.55, 16), M.white, 0, 0.47, 0));
  g.add(mesh(new THREE.SphereGeometry(0.085, 16, 12), M.skin, 0, 0.8, 0));
  return g;
}

/** The court's seat: a hooded shape on a cushion, facing the board along -x. No face, no mask, nothing in hand. */
function seatCourt(M: Palette, cushion: THREE.BufferGeometry): THREE.Group {
  const g = new THREE.Group();
  g.name = 'seat-court';
  g.position.x = SEAT_X;
  g.add(mesh(cushion, M.cloth, 0, 0.04, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.12, 16), M.hood, -0.04, 0.14, 0));
  g.add(mesh(new THREE.ConeGeometry(0.22, 0.6, 16), M.hood, 0, 0.48, 0));
  const hood = new THREE.Group();
  hood.name = 'court-hood';
  hood.position.y = 0.8;
  hood.add(mesh(new THREE.SphereGeometry(0.11, 16, 12), M.hood), mesh(new THREE.ConeGeometry(0.1, 0.2, 16), M.hood, 0.02, 0.12, 0));
  g.add(hood);
  return g;
}

interface Pasa {
  mesh: THREE.Mesh;
  from: THREE.Quaternion;
  to: THREE.Quaternion;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  axis: THREE.Vector3;
  turns: number;
}

export function createDiceHall(canvas: HTMLCanvasElement, o: { mobile: boolean; reducedMotion: boolean }): DiceHall {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !o.mobile });
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, o.mobile ? PIXEL_CAP.mobile : PIXEL_CAP.desktop));
  const w0 = canvas.clientWidth || canvas.width || 1;
  const h0 = canvas.clientHeight || canvas.height || 1;
  renderer.setSize(w0, h0, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DUSK.air);
  scene.fog = new THREE.Fog(DUSK.air, DUSK.fogNear, DUSK.fogFar);
  const camera = new THREE.PerspectiveCamera(CAMERA.fov, w0 / h0, CAMERA.near, CAMERA.far);
  camera.position.set(...CAMERA.pos);
  camera.lookAt(...CAMERA.at);
  const reach = Math.hypot(CAMERA.pos[0] - CAMERA.at[0], CAMERA.pos[1] - CAMERA.at[1], CAMERA.pos[2] - CAMERA.at[2]);
  /** Fits the view to an aspect: the floor fov, or wider when the screen is too narrow to hold both seats. */
  function fit(aspect: number): void {
    camera.aspect = aspect;
    camera.fov = Math.max(CAMERA.fov, ((2 * Math.atan(CAMERA.halfWidth / reach / aspect)) * 180) / Math.PI);
    camera.updateProjectionMatrix();
  }
  fit(w0 / h0);

  const M = palette();
  scene.add(new THREE.HemisphereLight(DUSK.sky, DUSK.ground, DUSK.fill), hall(M));

  const board = new THREE.Group();
  board.name = 'board';
  board.add(mesh(new THREE.BoxGeometry(1.1, TABLE_H - 0.004, 1.0), M.wood, 0, (TABLE_H - 0.004) / 2, 0));
  board.add(mesh(new THREE.BoxGeometry(0.98, 0.004, 0.26), M.cloth, 0, TABLE_H - 0.002, 0));
  board.add(mesh(new THREE.BoxGeometry(0.26, 0.004, 0.86), M.cloth, 0, TABLE_H - 0.002, 0));
  scene.add(board);
  const cushion = new THREE.BoxGeometry(0.6, 0.08, 0.6);
  scene.add(seatPlayer(M, cushion), seatCourt(M, cushion));

  const tokenGeo = new THREE.CylinderGeometry(TOKEN.r, TOKEN.r, TOKEN.h, 16);
  const tokens: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < TOKENS; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.35, metalness: 0.8, emissive: '#4a2a08', transparent: true, opacity: TOKEN.lit });
    const t = mesh(tokenGeo, mat, TOKEN.x0 + i * TOKEN.step, TABLE_H + TOKEN.h / 2, TOKEN.z);
    t.name = `token-${i}`;
    board.add(t);
    tokens.push(mat);
  }

  const box = new THREE.BoxGeometry(DIE.long, DIE.side, DIE.side);
  const pip = new THREE.SphereGeometry(PIP_R, 8, 6).scale(1, 0.35, 1);
  const NAMES = ['die-player-0', 'die-player-1', 'die-court-0', 'die-court-1'];
  const dice: Pasa[] = NAMES.map((name) => {
    const m = die(M, box, pip, name);
    board.add(m);
    return { mesh: m, from: new THREE.Quaternion(), to: new THREE.Quaternion(), fromPos: new THREE.Vector3(), toPos: new THREE.Vector3(), axis: new THREE.Vector3(), turns: 1 };
  });
  // Made once, reused by every frame.
  const X = new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, 1, 0);
  const spin = new THREE.Quaternion();
  const yaw = new THREE.Quaternion();

  /** Aims each die at its face for `t`: from where it lies now, to a resting spot and turn drawn from the faces thrown. */
  function aim(t: Throw): void {
    const faces = [t?.player?.[0], t?.player?.[1], t?.court?.[0], t?.court?.[1]].map(nearestFace);
    let a = faces.reduce((s, f) => (Math.imul(s, 31) + f) >>> 0, 0x2545f491);
    for (let i = 0; i < dice.length; i++) {
      const d = dice[i];
      const r = [0, 0, 0, 0, 0, 0].map(() => {
        const n = nextRand(a);
        a = n.a;
        return n.v - 0.5;
      });
      d.from.copy(d.mesh.quaternion);
      d.fromPos.copy(d.mesh.position);
      yaw.setFromAxisAngle(Y, r[0] * 2 * SCATTER.yaw);
      d.to.setFromAxisAngle(X, FACE_ROLL.get(faces[i])!).premultiply(yaw);
      d.toPos.set(REST[i][0] + r[1] * 2 * SCATTER.pos, REST_Y, REST[i][1] + r[2] * 2 * SCATTER.pos);
      d.axis.set(r[3], 0.5, r[4]).normalize();
      d.turns = 1 + Math.floor((r[5] + 0.5) * MAX_TURNS);
    }
  }
  /** Each die on its aimed face and spot. */
  function place(): void {
    for (const d of dice) {
      d.mesh.quaternion.copy(d.to);
      d.mesh.position.copy(d.toPos);
    }
  }
  /**
   * Each die `e` (eased, 0..1) of the way: a slerp to its face, spun whole turns on its axis (slowly at either end), on
   * its lane's arc. The tests fly all 256 throws: no die dips under the board's top and no two dice meet.
   */
  function pose(e: number): void {
    for (let i = 0; i < dice.length; i++) {
      const d = dice[i];
      spin.setFromAxisAngle(d.axis, d.turns * Math.PI * 2 * smooth(e));
      d.mesh.quaternion.slerpQuaternions(d.from, d.to, e).premultiply(spin);
      d.mesh.position.lerpVectors(d.fromPos, d.toPos, e);
      d.mesh.position.y += HOP[i % 2] * Math.sin(Math.PI * e);
    }
  }
  aim(START);
  place();

  let disposed = false;
  let raf = 0;
  /** The throw under way: its promise's resolve and its first frame's timestamp (NaN until then). */
  let pending: { resolve: () => void; start: number } | null = null;
  /** Each token: staked (asked to dim), the first frame of its fade (NaN until then), and dimmed through. */
  const staked = new Array<boolean>(TOKENS).fill(false);
  const fadeStart = new Array<number>(TOKENS).fill(Number.NaN);
  const dimmed = new Array<boolean>(TOKENS).fill(false);

  const schedule = () => {
    if (!disposed && raf === 0) raf = requestAnimationFrame(frame);
  };
  /** Settles the throw under way at once: its dice on their faces, its promise resolved. */
  function finish(): void {
    if (!pending) return;
    place();
    const { resolve } = pending;
    pending = null;
    resolve();
  }

  function frame(ts: number): void {
    raf = 0;
    let moving = false;
    let landed = false;
    if (pending) {
      if (Number.isNaN(pending.start)) pending.start = ts;
      const k = o.reducedMotion ? 1 : clamp01((ts - pending.start) / (WAR.dice.tumble * 1000));
      if (k >= 1) {
        place();
        landed = true;
      } else {
        pose(easeOut(k));
        moving = true;
      }
    }
    for (let i = 0; i < TOKENS; i++) {
      if (!staked[i] || dimmed[i]) continue;
      if (Number.isNaN(fadeStart[i])) fadeStart[i] = ts;
      const k = clamp01((ts - fadeStart[i]) / (WAR.dice.stake * 1000));
      if (k >= 1) {
        tokens[i].opacity = TOKEN.dim;
        dimmed[i] = true;
      } else {
        tokens[i].opacity = TOKEN.lit - (TOKEN.lit - TOKEN.dim) * k;
        moving = true;
      }
    }
    renderer.render(scene, camera);
    if (landed) finish();
    if (moving) schedule();
  }

  renderer.render(scene, camera);

  // A lost context: its default prevented, so the browser restores it (three asks too). Once restored, three has rebuilt its
  // state in its own listener, added first; one frame then draws the hall again as it stands.
  const onLost = (e: Event) => e.preventDefault();
  const onRestored = () => schedule();
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return {
    throw(t) {
      if (disposed) return Promise.resolve();
      finish();
      aim(t);
      return new Promise<void>((resolve) => {
        pending = { resolve, start: Number.NaN };
        if (o.reducedMotion) place();
        schedule();
      });
    },
    setStake(i) {
      if (disposed || !Number.isInteger(i) || i < 0 || i >= TOKENS || staked[i]) return;
      staked[i] = true;
      schedule();
    },
    resize(w, h) {
      if (disposed || !(Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0)) return;
      renderer.setSize(w, h, false);
      fit(w / h);
      renderer.render(scene, camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (raf !== 0) cancelAnimationFrame(raf);
      raf = 0;
      finish();
      renderer.forceContextLoss();
      renderer.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((x) => {
        const m = x as THREE.Mesh;
        if (m.geometry) geometries.add(m.geometry);
        if (m.material) for (const mat of Array.isArray(m.material) ? m.material : [m.material]) materials.add(mat);
      });
      for (const g of geometries) g.dispose();
      for (const mat of materials) mat.dispose();
      scene.clear();
    },
  };
}
