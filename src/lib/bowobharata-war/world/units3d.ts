// The war's soldiers in the scene, drawn each frame from the engine's units: one instanced mesh per kind, Kaurava red and
// bronze, the procedural soldier until the scene's models arrive and the baked one after. A defeated unit tips over, then
// sinks and shrinks to nothing, timed by its own state's `t`; nothing of it is drawn after that, and no unit is shown hit.
import * as THREE from 'three';
import { groundHeight } from '../../bowobharata/stage-math';
import { soldierGeometry } from '../../bowobharata/scene/anatomy';
import { armyMotion } from '../../bowobharata/scene/army';
import { limbMaterial } from '../../bowobharata/scene/rig';
import type { LoadedModels } from '../../bowobharata/scene/models';
import { CLIP, getSoldierKit, soldierMesh, type SoldierKit, type SoldierSpot } from '../../bowobharata/scene/soldiers';
import { disposeGroup } from '../../bowobharata-game/world/dispose';
import { WAR } from '../tuning';
import type { Unit, UnitKind } from '../units';
import type { SceneGame, WarLayer } from './types';

const KINDS: readonly UnitKind[] = ['foot', 'archer', 'shield'];
const SLOT: Record<UnitKind, number> = { foot: 0, archer: 1, shield: 2 };
/** Each kind's tint: the Kaurava's dark red and bronze. */
const TINT: Record<UnitKind, string> = { foot: '#7b1b26', archer: '#a8743a', shield: '#5c2a1c' };
/** How far a fallen unit sinks into the ground as it shrinks (m). */
const SINK = 0.8;
/** Seconds a newly seen unit takes to grow to full size, so a forming wave never pops in (the 2 Hz comfort rule). */
const GROW = 0.5;
/** Ids from here on (or not whole and non-negative) count as already grown: the birth table never grows past this. */
const ID_CAP = 65_536;
/** The birth table's first length; it doubles only when an id reaches past it. */
const ID_START = 1024;
/** Spreads the units' gait phases by id, so neighbours walk out of step. */
const GOLDEN = 0.6180339887;
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

const smooth = (x: number) => {
  const t = x <= 0 ? 0 : x >= 1 ? 1 : x;
  return t * t * (3 - 2 * t);
};
/** How near its anchor a ring unit stands at its post (m): the engine reports it 'advance' there, but it does not move. */
const AT_POST = 0.05;
/** A ring unit in 'advance' at its anchor is standing at its post, not walking back to it. */
const atPost = (u: Unit) => u.hold !== null && (u.x - u.hold.x) ** 2 + (u.z - u.hold.z) ** 2 <= AT_POST * AT_POST;
const clipOf = (u: Unit) =>
  u.kind === 'archer' || u.state === 'fallen' ? CLIP.idle : u.state === 'engage' ? CLIP.punch : atPost(u) ? CLIP.idle : CLIP.run;

/** One kind's mesh and the per-instance attributes a frame writes. `clip` is the baked soldier's only. */
interface Rank {
  mesh: THREE.InstancedMesh;
  phase: THREE.BufferAttribute;
  clip: THREE.BufferAttribute | null;
  /** Instances drawn last frame: those past this frame's count are hidden again. */
  drawn: number;
}

/**
 * Adds the units to the game's root, under a `war-units` group: `units-foot`, `units-archer` and `units-shield`, each of
 * as many instances as the device's cap (WAR.units.cap). The baked soldier runs while advancing and punches while
 * engaging; a ring unit at its post and archers stand idle (their drawing is the amber telegraph ring of the arrows' layer).
 */
export function createUnits(game: SceneGame, mobile: boolean): WarLayer {
  const cap = mobile ? WAR.units.cap.mobile : WAR.units.cap.desktop;
  const group = new THREE.Group();
  group.name = 'war-units';
  game.root.add(group);
  const clock = game.uTime ?? { value: 0 };

  // Scratch, reused every frame.
  const m4 = new THREE.Matrix4();
  const at = new THREE.Vector3();
  const size = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const tint = new THREE.Color();
  /** Instances of each kind drawn so far this frame. */
  const count = new Int32Array(KINDS.length);
  // By unit id: the scene time it was first seen (NaN: not yet; -Infinity: there from the battle's first frame), and the
  // grown share it had when it fell (NaN: standing), so a unit felled while still growing never grows after.
  let born = new Float64Array(ID_START).fill(NaN);
  let held = new Float64Array(ID_START).fill(NaN);
  let lastTime = NaN;
  let lastBattle = NaN;

  /** Makes room in the birth table for `id` (< ID_CAP), doubling it; never in a steady battle. */
  function room(id: number): void {
    if (id < born.length) return;
    let len = born.length * 2;
    while (len <= id) len *= 2;
    len = Math.min(len, ID_CAP);
    const b = new Float64Array(len).fill(NaN);
    const h = new Float64Array(len).fill(NaN);
    b.set(born);
    h.set(held);
    born = b;
    held = h;
  }

  /** How grown a unit is (0 to 1) at `time`, its birth noted on the first frame it is seen. */
  function grown(u: Unit, time: number, fresh: boolean): number {
    const id = u.id;
    if (!(Number.isInteger(id) && id >= 0 && id < ID_CAP)) return 1;
    room(id);
    if (fresh) born[id] = -Infinity;
    else if (Number.isNaN(born[id])) born[id] = time;
    const g = smooth((time - born[id]) / GROW);
    if (u.state !== 'fallen') {
      held[id] = NaN;
      return g;
    }
    // Held at what it had grown to when it fell, `t` s ago, so the frame that first sees it fallen adds no growth.
    if (Number.isNaN(held[id])) held[id] = Math.min(g, smooth((time - u.t - born[id]) / GROW));
    return held[id];
  }

  /** A rank's mesh set up to draw nothing: every slot at scale 0, the kind's colour in place. */
  function hideAll(mesh: THREE.InstancedMesh, kind: UnitKind): void {
    tint.set(TINT[kind]);
    for (let i = 0; i < cap; i++) {
      mesh.setMatrixAt(i, HIDDEN);
      mesh.setColorAt(i, tint);
    }
    mesh.name = `units-${kind}`;
    mesh.count = 0;
    mesh.visible = false;
    mesh.frustumCulled = false;
  }

  // The procedural soldier, its legs swinging in the shader; each kind its own geometry, for its own phases.
  const material = limbMaterial(clock, { ...armyMotion(false), lean: 0, phases: [0, 0, Math.PI], roughness: 0.65, metalness: 0.3 });
  const ranks: Rank[] = KINDS.map((kind) => {
    const geometry = soldierGeometry();
    const phase = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
    geometry.setAttribute('aPhase', phase);
    const mesh = new THREE.InstancedMesh(geometry, material, cap);
    hideAll(mesh, kind);
    group.add(mesh);
    return { mesh, phase, clip: null, drawn: 0 };
  });

  // The baked soldier, once the scene's models arrive. The layer owns its kit and frees it on dispose: each battle's scene
  // loads its own models. All three meshes are built before any is swapped in; if anything throws, the procedural ranks
  // keep drawing and what was built is freed.
  let kit: SoldierKit | null = null;
  let disposed = false;
  function dress(models: LoadedModels | null): void {
    if (disposed || !models) return;
    const built: THREE.InstancedMesh[] = [];
    try {
      const made = getSoldierKit(models, game.uTime!);
      if (!made) return;
      // Owned from here, freed by dispose() even if a mesh below fails; the catch must not free it, the cache shares it.
      kit = made;
      const spots: SoldierSpot[] = Array.from({ length: cap }, () => ({ x: 0, z: 0, rotY: 0, phase: 0, clip: CLIP.idle, color: tint }));
      for (const kind of KINDS) {
        const mesh = soldierMesh(made, spots, groundHeight);
        built.push(mesh);
        hideAll(mesh, kind);
      }
    } catch {
      for (const mesh of built) {
        mesh.geometry.dispose();
        mesh.dispose();
      }
      return;
    }
    KINDS.forEach((_, k) => {
      const old = ranks[k].mesh;
      const mesh = built[k];
      group.remove(old);
      old.geometry.dispose();
      old.dispose();
      group.add(mesh);
      ranks[k] = { mesh, phase: mesh.geometry.getAttribute('aPhase') as THREE.BufferAttribute, clip: mesh.geometry.getAttribute('aClip') as THREE.BufferAttribute, drawn: 0 };
    });
    material.dispose();
  }
  void game.models?.then(dress, () => {});

  return {
    sync(s, time) {
      const fall = WAR.units.fall;
      const fade = WAR.units.fade;
      // A new battle (the first frame, scene time run back, or the battle's own clock restarted by a retry, whose units
      // reuse the last battle's ids): what stands now is there from the start, and every other id is unseen.
      const fresh = !(time >= lastTime) || s.t < lastBattle;
      if (fresh) {
        born.fill(NaN);
        held.fill(NaN);
      }
      lastTime = time;
      lastBattle = s.t;
      count.fill(0);
      for (let i = 0; i < s.units.length; i++) {
        const u = s.units[i];
        const k = SLOT[u.kind];
        const n = count[k];
        if (n >= cap) continue;
        let tilt = 0;
        let gone = 0;
        if (u.state === 'fallen') {
          if (u.t >= fall + fade) continue;
          tilt = (Math.PI / 2) * smooth(u.t / fall);
          gone = smooth((u.t - fall) / fade);
        }
        const r = ranks[k];
        at.set(u.x, groundHeight(u.x, u.z) - SINK * gone, u.z);
        // Turned to its yaw, then tipped forward (toward its own +x) about its own z.
        turn.setFromEuler(euler.set(0, u.yaw, -tilt, 'YXZ'));
        // The smaller of its grown share (held from its fall) and what the fade leaves: never above 1, never rising as it fades.
        size.setScalar(Math.min(grown(u, time, fresh), 1 - gone));
        r.mesh.setMatrixAt(n, m4.compose(at, turn, size));
        r.phase.setX(n, (u.id * GOLDEN) % 1);
        r.clip?.setX(n, clipOf(u));
        count[k] = n + 1;
      }
      for (let k = 0; k < ranks.length; k++) {
        const r = ranks[k];
        const n = count[k];
        for (let i = n; i < r.drawn; i++) r.mesh.setMatrixAt(i, HIDDEN);
        r.drawn = n;
        r.mesh.count = n;
        r.mesh.visible = n > 0;
        r.mesh.instanceMatrix.needsUpdate = true;
        r.phase.needsUpdate = true;
        if (r.clip) r.clip.needsUpdate = true;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeGroup(group);
      group.removeFromParent();
      kit?.dispose();
    },
  };
}
