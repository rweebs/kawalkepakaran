// The war's arrows in the scene, drawn each frame from the engine's state: Arjuna's Gandiva arrows, the enemy's arrows,
// and an amber ring on the ground under each enemy arrow still telegraphing (an archer drawing, or Karna's Vijaya
// volley). A telegraphing arrow stays at its bow; it flies only once its telegraph is spent.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { groundHeight } from '../../bowobharata/stage-math';
import { fxLayer } from '../../bowobharata/scene/effects';
import { disposeGroup } from '../../bowobharata-game/world/dispose';
import type { WarState } from '../engine';
import { ENEMY_ARROW_CAP, type EnemyArrow } from '../units';
import type { SceneGame, WarLayer } from './types';

/** The most Gandiva arrows drawn at once. */
export const GANDIVA_CAP = 120;
/**
 * The archers' telegraph: an amber ring of radius `r` m (tube `tube`) lying `lift` m over the ground, at `opacity`,
 * eased in and out over `ease` s.
 */
export const TELEGRAPH = { r: 0.7, tube: 0.05, lift: 0.06, color: '#ffb84a', opacity: 0.85, ease: 0.25 } as const;
/** The longest step of scene time an ease takes in one sync (s), so a long gap between syncs cannot jump it. */
const MAX_STEP = 0.1;
const COLOR = { gandiva: '#f4dc8c', enemy: '#8a4a2e' } as const;
const UP = new THREE.Vector3(0, 1, 0);

/** An arrow along +y with its tip at the origin: a head and a shaft trailing below it. */
function arrowGeo(radial: number): THREE.BufferGeometry {
  const head = new THREE.ConeGeometry(0.05, 0.16, radial).translate(0, -0.08, 0);
  const shaft = new THREE.CylinderGeometry(0.018, 0.018, 1.1, radial).translate(0, -0.16 - 0.55, 0);
  const merged = mergeGeometries([head, shaft])!;
  head.dispose();
  shaft.dispose();
  return merged;
}

/**
 * Adds the arrows to the game's root, under a `war-arrows` group, all on FX_LAYER: `gandiva-arrows` (GANDIVA_CAP),
 * `enemy-arrows` and `archer-telegraphs` (ENEMY_ARROW_CAP each). Phones (`mobile`) get coarser shapes.
 */
export function createArrows(game: SceneGame, mobile: boolean): WarLayer {
  const radial = mobile ? 4 : 6;
  const group = new THREE.Group();
  group.name = 'war-arrows';
  game.root.add(group);

  function instanced(name: string, geo: THREE.BufferGeometry, mat: THREE.MeshBasicMaterial, cap: number): THREE.InstancedMesh {
    const mesh = fxLayer(new THREE.InstancedMesh(geo, mat, cap));
    mesh.name = name;
    mesh.count = 0;
    mesh.visible = false;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  }
  const ours = instanced('gandiva-arrows', arrowGeo(radial), new THREE.MeshBasicMaterial({ color: COLOR.gandiva, toneMapped: false }), GANDIVA_CAP);
  const theirs = instanced('enemy-arrows', arrowGeo(radial), new THREE.MeshBasicMaterial({ color: COLOR.enemy }), ENEMY_ARROW_CAP);
  // The ring glows: additive, so an instance's colour (its level times the amber) is its opacity; fog off so it reads afar.
  const ringMat = new THREE.MeshBasicMaterial({
    color: TELEGRAPH.color, transparent: true, opacity: TELEGRAPH.opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  });
  const ringGeo = new THREE.TorusGeometry(TELEGRAPH.r, TELEGRAPH.tube, 6, mobile ? 24 : 40).rotateX(Math.PI / 2);
  const rings = instanced('archer-telegraphs', ringGeo, ringMat, ENEMY_ARROW_CAP);
  rings.renderOrder = 1;

  // Scratch, reused every frame.
  const m4 = new THREE.Matrix4();
  const at = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const ONE = new THREE.Vector3(1, 1, 1);
  const grey = new THREE.Color();
  for (let k = 0; k < ENEMY_ARROW_CAP; k++) rings.setColorAt(k, grey); // the colour buffer now, never in a frame

  // Each ring keeps a slot from its arrow's first telegraphing frame until it has eased out where it was: the arrow
  // (null once it flies or goes), the ring's place, its level (0 to 1) and whether this frame saw it telegraphing.
  const slotOf = new Map<EnemyArrow, number>();
  const slotArrow: (EnemyArrow | null)[] = new Array(ENEMY_ARROW_CAP).fill(null);
  const slotX = new Float64Array(ENEMY_ARROW_CAP);
  const slotZ = new Float64Array(ENEMY_ARROW_CAP);
  const slotLevel = new Float64Array(ENEMY_ARROW_CAP);
  const seen = new Uint8Array(ENEMY_ARROW_CAP);
  let last = NaN;
  let disposed = false;

  /** Draws an arrow as instance `i` of `mesh`: its tip where it is, pointing along its flight. */
  function place(mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, vx: number, vy: number, vz: number): void {
    const len = Math.sqrt(vx * vx + vy * vy + vz * vz);
    if (len > 0) turn.setFromUnitVectors(UP, dir.set(vx / len, vy / len, vz / len));
    else turn.identity();
    mesh.setMatrixAt(i, m4.compose(at.set(x, y, z), turn, ONE));
  }

  /**
   * A slot no ring holds, or -1 when every one is taken. Only with all ENEMY_ARROW_CAP slots held, some by rings still
   * easing out, does a new telegraph wait (up to TELEGRAPH.ease s) for its ring; the engine's arrow cap makes that rare.
   */
  function freeSlot(): number {
    for (let k = 0; k < ENEMY_ARROW_CAP; k++) if (slotArrow[k] === null && slotLevel[k] === 0) return k;
    return -1;
  }

  /** Shows `n` instances of `mesh`. */
  function show(mesh: THREE.InstancedMesh, n: number): void {
    mesh.count = n;
    mesh.visible = n > 0;
    mesh.instanceMatrix.needsUpdate = true;
  }

  function sync(s: Pick<WarState, 'arrows' | 'enemyArrows'>, time: number): void {
    const dt = Number.isFinite(last) ? Math.min(Math.max(time - last, 0), MAX_STEP) : 0;
    last = time;

    const nOurs = Math.min(s.arrows.length, GANDIVA_CAP);
    for (let i = 0; i < nOurs; i++) {
      const a = s.arrows[i];
      place(ours, i, a.x, a.y, a.z, a.vx, a.vy, a.vz);
    }
    show(ours, nOurs);
    const nTheirs = Math.min(s.enemyArrows.length, ENEMY_ARROW_CAP);
    for (let i = 0; i < nTheirs; i++) {
      const a = s.enemyArrows[i];
      place(theirs, i, a.x, a.y, a.z, a.vx, a.vy, a.vz);
    }
    show(theirs, nTheirs);

    seen.fill(0);
    for (let i = 0; i < nTheirs; i++) {
      const a = s.enemyArrows[i];
      if (!(a.tele > 0)) continue;
      let k = slotOf.get(a) ?? -1;
      if (k < 0) {
        k = freeSlot();
        if (k < 0) continue;
        slotOf.set(a, k);
        slotArrow[k] = a;
      }
      seen[k] = 1;
      slotX[k] = a.x;
      slotZ[k] = a.z;
    }
    const step = dt / TELEGRAPH.ease;
    let n = 0;
    for (let k = 0; k < ENEMY_ARROW_CAP; k++) {
      const held = slotArrow[k];
      if (held === null && slotLevel[k] === 0) continue;
      if (seen[k]) slotLevel[k] = Math.min(1, slotLevel[k] + step);
      else {
        slotLevel[k] = Math.max(0, slotLevel[k] - step);
        if (held !== null) {
          slotOf.delete(held);
          slotArrow[k] = null;
        }
      }
      if (slotLevel[k] === 0) continue;
      const x = slotX[k];
      const z = slotZ[k];
      rings.setMatrixAt(n, m4.makeTranslation(x, groundHeight(x, z) + TELEGRAPH.lift, z));
      rings.setColorAt(n, grey.setScalar(slotLevel[k]));
      n++;
    }
    show(rings, n);
    rings.instanceColor!.needsUpdate = true;
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    disposeGroup(group);
    group.removeFromParent();
    slotOf.clear();
  }

  return { sync, dispose };
}
