// The war's soldiers in the scene, drawn each frame from the engine's units: one instanced mesh per kind, Kaurava red and
// bronze, the procedural soldier until the scene's models arrive and the baked one after. A defeated unit tips over, then
// sinks and shrinks to nothing, timed by its own state's `t`; nothing of it is drawn after that, and no unit is shown hit.
import * as THREE from 'three';
import { groundHeight } from '../../bowobharata/stage-math';
import { soldierGeometry } from '../../bowobharata/scene/anatomy';
import { armyMotion } from '../../bowobharata/scene/army';
import { limbMaterial } from '../../bowobharata/scene/rig';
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
/** Spreads the units' gait phases by id, so neighbours walk out of step. */
const GOLDEN = 0.6180339887;
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0);

const smooth = (x: number) => {
  const t = x <= 0 ? 0 : x >= 1 ? 1 : x;
  return t * t * (3 - 2 * t);
};
const clipOf = (u: Unit) => (u.kind === 'archer' || u.state === 'fallen' ? CLIP.idle : u.state === 'engage' ? CLIP.punch : CLIP.run);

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
 * engaging; archers stand idle (their drawing is the amber telegraph ring of the arrows' layer).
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

  let kit: SoldierKit | null = null;
  let disposed = false;
  void game.models?.then((models) => {
    if (disposed || !models) return;
    kit = getSoldierKit(models, game.uTime!);
    if (!kit) return;
    const spots: SoldierSpot[] = Array.from({ length: cap }, () => ({ x: 0, z: 0, rotY: 0, phase: 0, clip: CLIP.idle, color: tint }));
    KINDS.forEach((kind, k) => {
      const old = ranks[k].mesh;
      const mesh = soldierMesh(kit!, spots, groundHeight);
      hideAll(mesh, kind);
      group.remove(old);
      old.geometry.dispose();
      old.dispose();
      group.add(mesh);
      ranks[k] = { mesh, phase: mesh.geometry.getAttribute('aPhase') as THREE.BufferAttribute, clip: mesh.geometry.getAttribute('aClip') as THREE.BufferAttribute, drawn: 0 };
    });
    material.dispose();
  });

  return {
    sync(s) {
      const fall = WAR.units.fall;
      const fade = WAR.units.fade;
      count.fill(0);
      for (const u of s.units) {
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
        size.setScalar(1 - gone);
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
