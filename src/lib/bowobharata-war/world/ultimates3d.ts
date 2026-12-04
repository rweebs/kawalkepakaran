// The ultimates' light in the scene: the Brahmastra's fan over its arc and the Chakra's ring round the chariot, and while the
// Chakra winds up a glow of the layer's own beside Krishna's prabha. Each one's opacity is its light in the engine's state,
// which the engine eases over at least 0.6 s, so none flickers; the ring turns slowly. The prabha's own materials are never
// written: the chariot's update rewrites them after the frame listeners run.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { groundHeight } from '../../bowobharata/stage-math';
import { fxLayer, glowSprite } from '../../bowobharata/scene/effects';
import { HULL } from '../../bowobharata-game/collide';
import { disposeGroup } from '../../bowobharata-game/world/dispose';
import { WAR } from '../tuning';
import type { SceneGame, WarLayer } from './types';

/** How fast the Chakra's ring turns (rev/s): well under the 0.5 rev/s it may never pass. */
export const RING_TURN = 0.25;
/** The fan rises from `lift` m over the ground where the Brahmastra fired to `rise` m more at its far edge. */
export const FAN = { lift: 1.2, rise: 6, inner: 0.6, color: '#ffd98a' } as const;
/**
 * The ring: a tube round the chariot `lift` m over the ground, with `teeth` points `tooth` m long outward so its turn shows.
 * Its teeth pass any fixed point teeth × RING_TURN times a second: 2, the comfort rule's bound.
 */
export const RING = { tube: 0.22, lift: 1.4, teeth: 8, tooth: 0.8, color: '#9ec8ff' } as const;
const GLOW = { color: '#ffe6a0', size: 3.2 } as const;
/** The longest step of scene time one sync turns the ring by (s), so a long gap between syncs cannot jump it. */
const MAX_STEP = 0.1;

/** A fan along +x with its point at the origin: the Brahmastra's arc (WAR's arcDeg and range), sloping up as it widens. */
function fanGeo(): THREE.BufferGeometry {
  const arc = (WAR.brahmastra.arcDeg * Math.PI) / 180;
  // A cylinder's side runs from +z (theta 0) toward +x; this one is open and wedge-shaped, its middle turned onto +x.
  return new THREE.CylinderGeometry(WAR.brahmastra.range, FAN.inner, FAN.rise, 32, 1, true, -arc / 2, arc)
    .translate(0, FAN.rise / 2, 0)
    .rotateY(Math.PI / 2);
}

/** A flat ring of the Chakra's radius round the origin, with teeth pointing outward. */
function ringGeo(): THREE.BufferGeometry {
  const r = WAR.chakra.radius;
  const parts: THREE.BufferGeometry[] = [new THREE.TorusGeometry(r, RING.tube, 6, 160).rotateX(Math.PI / 2)];
  for (let i = 0; i < RING.teeth; i++) {
    parts.push(new THREE.ConeGeometry(0.3, RING.tooth, 4).rotateZ(-Math.PI / 2).translate(r + RING.tooth / 2, 0, 0).rotateY((i / RING.teeth) * Math.PI * 2));
  }
  const merged = mergeGeometries(parts)!;
  for (const p of parts) p.dispose();
  return merged;
}

/** An additive glow material: its colour times its opacity is its light; fog off so it reads from afar. */
const glowMat = (color: string) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });

/**
 * Adds `brahmastra-light` and `chakra-ring` to the game's root under a `war-ultimates` group, on FX_LAYER, and `chakra-glow`
 * beside the object named `prabha` in Krishna's group on the game's chariot (none when there is no such prabha).
 */
export function createUltimates(game: SceneGame): WarLayer {
  const group = new THREE.Group();
  group.name = 'war-ultimates';
  game.root.add(group);
  const fanMat = glowMat(FAN.color);
  const fan = fxLayer(new THREE.Mesh(fanGeo(), fanMat));
  fan.name = 'brahmastra-light';
  const ringMat = glowMat(RING.color);
  const ring = fxLayer(new THREE.Mesh(ringGeo(), ringMat));
  ring.name = 'chakra-ring';
  for (const m of [fan, ring]) {
    m.visible = false;
    m.frustumCulled = false;
    m.renderOrder = 1;
    group.add(m);
  }

  const prabha = game.chariot.root.getObjectByName('krishna')?.getObjectByName('prabha');
  const glow = prabha?.parent ? glowSprite(game.textures.glow, GLOW.color, GLOW.size, 0) : null;
  if (glow && prabha?.parent) {
    glow.name = 'chakra-glow';
    glow.visible = false;
    glow.position.copy(prabha.position);
    prabha.parent.add(glow);
  }

  let turn = 0;
  let lastTime = NaN;
  let disposed = false;

  return {
    sync(s, time) {
      const b = s.brahmastra;
      fanMat.opacity = b.light;
      fan.visible = b.light > 0;
      fan.position.set(b.x, groundHeight(b.x, b.z) + FAN.lift, b.z);
      fan.rotation.y = b.yaw;

      const c = s.chakra;
      const dt = time >= lastTime ? Math.min(time - lastTime, MAX_STEP) : 0;
      lastTime = time;
      turn = (turn + dt * RING_TURN * Math.PI * 2) % (Math.PI * 2);
      // Round the hull's middle, where the engine measures the Chakra's reach from.
      const x = s.car.x + Math.cos(s.car.yaw) * HULL.offsets[1];
      const z = s.car.z - Math.sin(s.car.yaw) * HULL.offsets[1];
      ring.position.set(x, groundHeight(x, z) + RING.lift, z);
      ring.rotation.y = turn;
      ringMat.opacity = c.light;
      ring.visible = c.light > 0;
      if (glow) {
        glow.material.opacity = c.light;
        glow.visible = c.light > 0;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeGroup(group);
      group.removeFromParent();
      if (glow) {
        glow.removeFromParent();
        glow.material.dispose();
      }
    },
  };
}
